import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment.development';

// Respuesta de OCR.space (solo los campos que se usan)
interface OcrResultado {
  ParsedText: string;
}

interface OcrRespuesta {
  ParsedResults?: OcrResultado[];
  IsErroredOnProcessing: boolean;
  ErrorMessage?: string[] | string;
}

// Datos que se intentan adivinar a partir del texto leído
export interface DatosDocumento {
  titulo: string;
  tipo: string;
  fecha: Date | null;
  profesional: string;
}

@Injectable({
  providedIn: 'root',
})
export class Ocrservice_cr {
  private readonly apiURL = 'https://api.ocr.space/parse/image';
  private readonly maxBytes = 1000000; // límite de 1 MB del plan gratuito

  constructor(private http: HttpClient) {}

  // Envía la imagen o el PDF a OCR.space y devuelve el texto leído
  extraerTexto(archivo: File): Observable<string> {
    const esPdf = archivo.type === 'application/pdf';
    const esImagen = archivo.type.startsWith('image/');

    if (!esPdf && !esImagen) {
      return throwError(() => new Error('Sube una imagen (JPG o PNG) o un PDF.'));
    }
    if (esPdf && archivo.size > this.maxBytes) {
      return throwError(() => new Error('El PDF supera 1 MB, que es el límite del plan gratuito.'));
    }

    const preparado: Promise<Blob> = esPdf ? Promise.resolve(archivo) : this.comprimirImagen(archivo);

    return from(preparado).pipe(
      switchMap((blob) => {
        const formData = new FormData();
        // La clave va como campo del formulario: así la petición no necesita cabeceras especiales
        formData.append('apikey', environment.ocrApiKey);
        formData.append('language', 'spa');
        formData.append('isOverlayRequired', 'false');
        formData.append('scale', 'true');
        formData.append('file', blob, esPdf ? 'documento.pdf' : 'documento.jpg');
        return this.http.post<OcrRespuesta>(this.apiURL, formData);
      }),
      map((respuesta) => {
        if (respuesta.IsErroredOnProcessing) {
          const detalle = Array.isArray(respuesta.ErrorMessage)
            ? respuesta.ErrorMessage.join(' ')
            : respuesta.ErrorMessage;
          throw new Error(detalle || 'El servicio de OCR no pudo procesar el documento.');
        }

        const resultados = respuesta.ParsedResults || [];
        const texto = resultados
          .map((r) => r.ParsedText)
          .join('\n')
          .trim();

        if (texto === '') {
          throw new Error('No se encontró texto en el documento.');
        }
        return texto;
      }),
    );
  }

  // Intenta reconocer título, tipo, fecha y profesional dentro del texto (son suposiciones)
  interpretar(texto: string): DatosDocumento {
    const sinAcentos = texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    // Título: la primera línea con algo de contenido
    const lineas = texto.split('\n').map((l) => l.trim());
    const primera = lineas.find((l) => l.length >= 4);
    const titulo = primera === undefined ? '' : primera.slice(0, 100);

    // Tipo: por palabras clave
    let tipo = '';
    if (/laboratorio|hemograma|examen|resultado/.test(sinAcentos)) {
      tipo = 'Laboratorio';
    } else if (/control/.test(sinAcentos)) {
      tipo = 'Control';
    } else if (/consulta|receta|diagnostico|indicaciones/.test(sinAcentos)) {
      tipo = 'Consulta';
    }

    // Profesional: lo que sigue a "Dr.", "Dra.", "Doctor" o "Doctora" (solo en la misma línea)
    const coincidencia = texto.match(
      /\b(?:Dr\.?|Dra\.?|Doctor|Doctora)[ \t]+\p{Lu}\p{L}+(?:[ \t]+\p{Lu}\p{L}+){0,3}/u,
    );
    const profesional = coincidencia === null ? '' : coincidencia[0].trim();

    return { titulo, tipo, fecha: this.buscarFecha(texto), profesional };
  }

  // Primera fecha válida con formato dd/mm/aaaa (también con - o .) que no sea futura
  private buscarFecha(texto: string): Date | null {
    const patron = /\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})\b/g;
    const hoy = new Date();

    for (const m of texto.matchAll(patron)) {
      const dia = Number(m[1]);
      const mes = Number(m[2]);
      let anio = Number(m[3]);
      if (anio < 100) {
        anio += 2000;
      }

      const fecha = new Date(anio, mes - 1, dia);
      const valida = fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
      if (valida && fecha <= hoy) {
        return fecha;
      }
    }
    return null;
  }

  // Reduce la foto (tamaño y calidad) hasta que quepa en 1 MB
  private comprimirImagen(archivo: File): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(archivo);
      const imagen = new Image();

      imagen.onload = () => {
        URL.revokeObjectURL(url);

        const escala = Math.min(1, 2000 / Math.max(imagen.width, imagen.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(imagen.width * escala);
        canvas.height = Math.round(imagen.height * escala);

        const contexto = canvas.getContext('2d');
        if (contexto === null) {
          reject(new Error('No se pudo preparar la imagen.'));
          return;
        }
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

        const intentar = (calidad: number): void => {
          canvas.toBlob(
            (blob) => {
              if (blob === null) {
                reject(new Error('No se pudo comprimir la imagen.'));
                return;
              }
              if (blob.size <= this.maxBytes || calidad <= 0.3) {
                resolve(blob);
                return;
              }
              intentar(calidad - 0.1);
            },
            'image/jpeg',
            calidad,
          );
        };
        intentar(0.8);
      };

      imagen.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('No se pudo abrir la imagen.'));
      };
      imagen.src = url;
    });
  }
}
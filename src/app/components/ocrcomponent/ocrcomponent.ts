import { ChangeDetectorRef, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Ocrservice } from '../../services/ocrservice';
import { OcrDTO } from '../../model/OcrDTO';
import { Menucomponent } from '../menucomponent/menucomponent';

@Component({
  imports: [Menucomponent, MatIconModule, MatButtonModule],
  selector: 'app-ocrcomponent',
  styleUrl: './ocrcomponent.css',
  templateUrl: './ocrcomponent.html',
})
export class Ocrcomponent {
  archivo: File | null = null;
  resultado: OcrDTO | null = null;
  cargando: boolean = false;
  mensaje: string = '';

  constructor(
    private oS: Ocrservice,
    private cdr: ChangeDetectorRef,
  ) {}

  elegirArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.archivo = input.files && input.files.length > 0 ? input.files[0] : null;
    this.resultado = null;
    this.mensaje = '';
  }

  // La API gratuita de OCR acepta hasta 1 MB: las fotos más pesadas se achican aquí antes de enviarlas
  private readonly LIMITE = 1024 * 1024;

  async leer(): Promise<void> {
    if (!this.archivo) {
      this.mensaje = 'Selecciona una imagen o un PDF primero';
      return;
    }
    this.cargando = true;
    this.mensaje = '';

    let enviar: File = this.archivo;
    if (enviar.size > this.LIMITE) {
      if (enviar.type.startsWith('image/')) {
        try {
          enviar = await this.comprimir(enviar);
        } catch {
          enviar = this.archivo;
        }
      }
      if (enviar.size > this.LIMITE) {
        this.mensaje = enviar.type === 'application/pdf'
          ? 'El PDF pesa más de 1 MB. Sube una foto del documento o un PDF más liviano'
          : 'No se pudo reducir la imagen a menos de 1 MB. Prueba con otra foto';
        this.cargando = false;
        this.cdr.detectChanges();
        return;
      }
    }

    this.oS.leerTexto(enviar).subscribe({
      next: (data: OcrDTO) => {
        this.resultado = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Ocurrió un error al leer el documento', err);
        this.mensaje = err.error?.message ?? 'Error al leer el documento!!';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Redibuja la foto más pequeña en un canvas y la guarda como JPEG hasta que pese menos de 1 MB
  private async comprimir(archivo: File): Promise<File> {
    const imagen = await createImageBitmap(archivo);
    let ancho = imagen.width;
    let alto = imagen.height;
    const maximo = 2000;
    if (Math.max(ancho, alto) > maximo) {
      const escala = maximo / Math.max(ancho, alto);
      ancho = Math.round(ancho * escala);
      alto = Math.round(alto * escala);
    }

    for (let intento = 0; intento < 6; intento++) {
      const canvas = document.createElement('canvas');
      canvas.width = ancho;
      canvas.height = alto;
      canvas.getContext('2d')?.drawImage(imagen, 0, 0, ancho, alto);
      const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', 0.8));
      // Se deja un margen bajo 1 MB para que el servicio externo no lo rechace
      if (blob && blob.size <= this.LIMITE * 0.9) {
        const nombre = archivo.name.replace(/\.[^.]+$/, '') + '.jpg';
        return new File([blob], nombre, { type: 'image/jpeg' });
      }
      ancho = Math.round(ancho * 0.8);
      alto = Math.round(alto * 0.8);
    }
    return archivo;
  }

  copiar(): void {
    if (this.resultado) {
      navigator.clipboard?.writeText(this.resultado.text);
    }
  }
}

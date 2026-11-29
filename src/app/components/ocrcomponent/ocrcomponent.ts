import { ChangeDetectorRef, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { OcrDTO } from '../../model/OcrDTO';
import { Ocrservice } from '../../services/ocrservice';



@Component({
  imports: [MatIconModule, MatButtonModule],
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

  leer(): void {
    if (!this.archivo) {
      this.mensaje = 'Selecciona una imagen o un PDF primero';
      return;
    }
    this.cargando = true;
    this.mensaje = '';
    this.oS.leerTexto(this.archivo).subscribe({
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

  copiar(): void {
    if (this.resultado) {
      navigator.clipboard?.writeText(this.resultado.text);
    }
  }
}

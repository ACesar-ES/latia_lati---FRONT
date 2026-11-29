import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { OcrDTO } from '../model/OcrDTO';

@Injectable({
  providedIn: 'root',
})
export class Ocrservice {
  private apiURL = `${environment.base}/api/ocr`;

  constructor(private http: HttpClient) {}

  // POST /api/ocr: el back manda la imagen a la API externa de OCR y devuelve el texto leído
  leerTexto(archivo: File): Observable<OcrDTO> {
    const formData = new FormData();
    formData.append('file', archivo);
    return this.http.post<OcrDTO>(this.apiURL, formData);
  }
}

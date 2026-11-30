import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ExamresultDTO } from '../model/ExamresultDTO';
import { environment } from '../../environments/environment.development';

// Para crear un resultado no se envía idExamResult: lo genera el servidor
export type NuevoExamresult = Omit<ExamresultDTO, 'idExamResult'>;

import { CountexamresultsbyparameterDTO } from '../model/CountexamresultsbyparameterDTO';

@Injectable({
  providedIn: 'root',
})
export class Examresultservice {
  private apiURL = `${environment.base}/api/examresults`;

  constructor(private http: HttpClient) {}

  getExamResult(): Observable<ExamresultDTO[]> {
    return this.http.get<ExamresultDTO[]>(this.apiURL);
  }

  insertExamResult(resultado: NuevoExamresult): Observable<ExamresultDTO> {
    return this.http.post<ExamresultDTO>(this.apiURL, resultado);
  }

  updateExamResult(id: number, resultado: NuevoExamresult): Observable<ExamresultDTO> {
    return this.http.put<ExamresultDTO>(`${this.apiURL}/${id}`, resultado);
  }

  deleteExamResult(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiURL}/${id}`);
  }

  getCountByParameter(): Observable<CountexamresultsbyparameterDTO[]> {
    return this.http.get<CountexamresultsbyparameterDTO[]>(`${this.apiURL}/reporte/parametros`);
  }
}

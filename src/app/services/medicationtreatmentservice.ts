import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import { MedicationtreatmentDTO } from '../model/MedicationtreatmentDTO';

import { CounttreatmentsbyrouteDTO } from '../model/CounttreatmentsbyrouteDTO';

@Injectable({ providedIn: 'root' })
export class Medicationtreatmentservice {
  private readonly apiURL = `${environment.base}/api/medicationtreatments`;

  constructor(private readonly http: HttpClient) {}

  getMedicationTreatments(): Observable<MedicationtreatmentDTO[]> {
    return this.http.get<MedicationtreatmentDTO[]>(this.apiURL);
  }

  insertMedicationTreatment(item: MedicationtreatmentDTO): Observable<MedicationtreatmentDTO> {
    return this.http.post<MedicationtreatmentDTO>(this.apiURL, item);
  }

  updateMedicationTreatment(id: number, item: MedicationtreatmentDTO): Observable<MedicationtreatmentDTO> {
    return this.http.put<MedicationtreatmentDTO>(`${this.apiURL}/${id}`, item);
  }

  deleteMedicationTreatment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiURL}/${id}`);
  }

  getCountByRoute(): Observable<CounttreatmentsbyrouteDTO[]> {
    return this.http.get<CounttreatmentsbyrouteDTO[]>(`${this.apiURL}/reporte/vias`);
  }
}

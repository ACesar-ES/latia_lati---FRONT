import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment.development';
import {
  AgendaMedicationDTO,
  CreateMedicalAppointmentDTO,
  MedicalAppointmentDTO,
} from '../model/AgendaDTO';

@Injectable({
  providedIn: 'root',
})
export class Agendaservice {
  private readonly apiURL = `${environment.base}/api`;

  constructor(private readonly http: HttpClient) {}

  getAppointments(profileId: number): Observable<MedicalAppointmentDTO[]> {
    return this.http.get<MedicalAppointmentDTO[]>(
      `${this.apiURL}/appointments/profile/${profileId}`,
    );
  }

  getAppointment(id: number): Observable<MedicalAppointmentDTO> {
    return this.http.get<MedicalAppointmentDTO>(`${this.apiURL}/appointments/${id}`);
  }

  createAppointment(appointment: CreateMedicalAppointmentDTO): Observable<MedicalAppointmentDTO> {
    return this.http.post<MedicalAppointmentDTO>(`${this.apiURL}/appointments`, appointment);
  }

  getMedicationReminders(profileId: number): Observable<AgendaMedicationDTO[]> {
    return this.http.get<AgendaMedicationDTO[]>(
      `${this.apiURL}/agenda/profile/${profileId}/medications`,
    );
  }
}

import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Agendaservice } from '../../../services/agendaservice';
import { Familycontextservice } from '../../../services/familycontextservice';
import { MedicalAppointmentDTO } from '../../../model/AgendaDTO';

@Component({
  selector: 'app-appointmentdetailcomponent',
  imports: [DatePipe, RouterLink, MatIconModule],
  templateUrl: './appointmentdetailcomponent.html',
  styleUrl: './appointmentdetailcomponent.css',
})
export class Appointmentdetailcomponent implements OnInit {
  appointment: MedicalAppointmentDTO | null = null;
  loading = true;
  error = '';

  readonly suggestedQuestions = [
    '¿Qué significa el cambio entre mis exámenes?',
    '¿Qué antecedentes debería mencionar?',
    '¿Cuándo conviene volver a controlar estos valores?',
  ];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly agenda: Agendaservice,
    public readonly family: Familycontextservice,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  get profileName(): string {
    const profileId = this.appointment?.profileId;
    return profileId === undefined ? '' : this.family.nombre(profileId);
  }

  ngOnInit(): void {
    this.family.cargar().subscribe({
      next: () => this.loadAppointment(),
      error: () => {
        this.error = 'No se pudo cargar el perfil de la cita.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadAppointment(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      this.error = 'La cita solicitada no es válida.';
      this.loading = false;
      return;
    }

    this.agenda.getAppointment(id).subscribe({
      next: (appointment) => {
        this.appointment = appointment;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudo cargar esta cita o no tienes acceso a ella.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}

import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { AgendaMedicationDTO, MedicalAppointmentDTO } from '../../../model/AgendaDTO';
import { Agendaservice } from '../../../services/agendaservice';
import { Familycontextservice } from '../../../services/familycontextservice';

interface CalendarDay {
  date: Date;
  label: string;
  number: string;
  isToday: boolean;
}

interface CalendarMedicationEvent {
  id: string;
  time: string;
  label: string;
}

@Component({
  selector: 'app-agendalistcomponent',
  imports: [DatePipe, RouterLink, MatIconModule],
  templateUrl: './agendalistcomponent.html',
  styleUrl: './agendalistcomponent.css',
})
export class Agendalistcomponent implements OnInit {
  readonly weekDays: CalendarDay[] = this.createWeekDays();
  appointments: MedicalAppointmentDTO[] = [];
  medicationSchedules: AgendaMedicationDTO[] = [];
  loading = true;
  error = '';

  constructor(
    public readonly family: Familycontextservice,
    private readonly agenda: Agendaservice,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  get activeProfileName(): string {
    const profileId = this.family.idActivo();
    return profileId === null ? 'Perfil no seleccionado' : this.family.nombre(profileId);
  }

  get monthLabel(): string {
    return new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' })
      .format(this.weekDays[0].date)
      .replace(/^./, (letter) => letter.toLocaleUpperCase('es'));
  }

  ngOnInit(): void {
    this.family.cargar().subscribe({
      next: () => this.loadAgenda(),
      error: () => {
        this.error = 'No se pudo cargar el perfil activo.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  medicationEvents(day: CalendarDay): CalendarMedicationEvent[] {
    const startOfDay = new Date(day.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(day.date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.medicationSchedules.flatMap((schedule) => {
      const interval = schedule.intervalHours * 60 * 60 * 1000;
      if (!Number.isFinite(interval) || interval <= 0) return [];

      const treatmentStart = this.localDate(schedule.startDate);
      const treatmentEnd = schedule.endDate ? this.localDate(schedule.endDate) : null;
      const occurrence = new Date(schedule.reminderTime);
      if (!Number.isFinite(occurrence.getTime())) return [];

      while (occurrence < startOfDay) occurrence.setTime(occurrence.getTime() + interval);
      const events: CalendarMedicationEvent[] = [];
      while (occurrence <= endOfDay && events.length < 24) {
        const dateOnly = this.dateKey(occurrence);
        if (
          dateOnly >= treatmentStart &&
          (!treatmentEnd || dateOnly <= treatmentEnd)
        ) {
          events.push({
            id: `${schedule.id}-${occurrence.getTime()}`,
            time: new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(
              occurrence,
            ),
            label: this.medicationLabel(schedule),
          });
        }
        occurrence.setTime(occurrence.getTime() + interval);
      }
      return events;
    });
  }

  appointmentsOn(day: CalendarDay): MedicalAppointmentDTO[] {
    const key = this.dateKey(day.date);
    return this.appointments.filter((appointment) =>
      appointment.appointmentAt.startsWith(key),
    );
  }

  upcomingAppointments(): MedicalAppointmentDTO[] {
    const now = new Date();
    return this.appointments
      .filter((appointment) => new Date(appointment.appointmentAt) >= now)
      .sort(
        (a, b) =>
          new Date(a.appointmentAt).getTime() - new Date(b.appointmentAt).getTime(),
      );
  }

  trackAppointment(_: number, appointment: MedicalAppointmentDTO): number {
    return appointment.id;
  }

  profileName(profileId: number): string {
    return this.family.nombre(profileId);
  }

  private loadAgenda(): void {
    const profileId = this.family.idActivo();
    if (profileId === null) {
      this.error = 'Selecciona un perfil para ver su agenda.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    forkJoin({
      appointments: this.agenda.getAppointments(profileId),
      medicationSchedules: this.agenda.getMedicationReminders(profileId),
    }).subscribe({
      next: ({ appointments, medicationSchedules }) => {
        this.appointments = appointments;
        this.medicationSchedules = medicationSchedules;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'No se pudo cargar la agenda. Inténtalo nuevamente.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private createWeekDays(): CalendarDay[] {
    const today = new Date();
    const monday = new Date(today);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const formatter = new Intl.DateTimeFormat('es', { weekday: 'short' });

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return {
        date,
        label: formatter.format(date).replace('.', '').toLocaleUpperCase('es'),
        number: new Intl.DateTimeFormat('es', { day: '2-digit' }).format(date),
        isToday: this.dateKey(date) === this.dateKey(today),
      };
    });
  }

  private localDate(value: string): string {
    return value.slice(0, 10);
  }

  /**
   * The schedule interval is the source of truth for both the generated times
   * and the frequency shown to the user. Older treatments may contain a stale
   * frequency inside `dose` (for example, "1 dosis cada 16 horas").
   */
  private medicationLabel(schedule: AgendaMedicationDTO): string {
    const dose = (schedule.dose ?? '')
      .replace(/\s*(?:cada|c\/?)[\s\d.,]+(?:horas?|h)\s*$/i, '')
      .trim();
    const interval = Number(schedule.intervalHours);
    const intervalText = Number.isInteger(interval) ? String(interval) : String(interval).replace('.', ',');
    const doseText = dose || 'Dosis';

    return `${schedule.medicationName} · ${doseText} cada ${intervalText} ${interval === 1 ? 'hora' : 'horas'}`;
  }

  private dateKey(value: Date): string {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

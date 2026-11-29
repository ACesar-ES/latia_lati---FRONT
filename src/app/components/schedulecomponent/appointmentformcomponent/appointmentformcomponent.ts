import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { Familycontextservice } from '../../../services/familycontextservice';
import { Agendaservice } from '../../../services/agendaservice';

@Component({
  selector: 'app-appointmentformcomponent',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  templateUrl: './appointmentformcomponent.html',
  styleUrl: './appointmentformcomponent.css',
})
export class Appointmentformcomponent implements OnInit {
  saving = false;
  error = '';
  readonly today = this.localDate(new Date());

  readonly form: FormGroup;

  constructor(
    public readonly family: Familycontextservice,
    private readonly agenda: Agendaservice,
    private readonly formBuilder: FormBuilder,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.form = this.formBuilder.group({
      specialty: ['', [Validators.required, Validators.maxLength(120)]],
      date: [this.today, Validators.required],
      time: ['09:30', Validators.required],
      location: ['', [Validators.required, Validators.maxLength(180)]],
      reminder: ['Un día antes y una hora antes', Validators.maxLength(120)],
    });
  }

  get profileId(): number | null {
    return this.family.idActivo();
  }

  get profileName(): string {
    return this.profileId === null ? 'Perfil no seleccionado' : this.family.nombre(this.profileId);
  }

  ngOnInit(): void {
    this.family.cargar().subscribe({
      error: () => {
        this.error = 'No se pudo cargar el perfil. Inténtalo nuevamente.';
        this.cdr.detectChanges();
      },
    });
  }

  save(): void {
    const profileId = this.profileId;
    if (profileId === null) {
      this.error = 'Selecciona un perfil antes de guardar la cita.';
      return;
    }
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving = true;
    this.error = '';
    this.agenda.createAppointment({
      profileId,
      specialty: value.specialty!.trim(),
      appointmentAt: `${value.date}T${value.time}:00`,
      location: value.location!.trim(),
      reminder: value.reminder?.trim() ?? '',
    }).subscribe({
      next: (appointment) => {
        void this.router.navigate(['/agenda/cita', appointment.id]);
      },
      error: () => {
        this.saving = false;
        this.error = 'No se pudo guardar la cita. Inténtalo nuevamente.';
        this.cdr.detectChanges();
      },
    });
  }

  private localDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

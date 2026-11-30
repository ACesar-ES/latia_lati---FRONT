import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Menucomponent } from '../menucomponent/menucomponent';
import { EvolutionPanelComponent } from '../evolutioncomponent/evolution-panel/evolution-panel';
import { Clinicalrecordservice } from '../../services/clinicalrecordservice';
import { ClinicalrecordDTO } from '../../model/ClinicalrecordDTO';
import { Healthprofileservice } from '../../services/healthprofileservice';
import { Familycontextservice } from '../../services/familycontextservice';
import { Loginservice } from '../../services/loginservice';
import { Agendaservice } from '../../services/agendaservice';
import { AgendaMedicationDTO, MedicalAppointmentDTO } from '../../model/AgendaDTO';

// Una cita de "Lo que viene"
interface ProximoEvento {
  id: number;
  titulo: string;
  detalle: string;
  fecha: Date;
}

@Component({
  selector: 'app-homecomponent',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    Menucomponent,
    EvolutionPanelComponent,
  ],
  styleUrl: './homecomponent.css',
  templateUrl: './homecomponent.html',
})
export class Homecomponent implements OnInit {
  cargando: boolean = true;
  aviso: string = '';

  totalDocumentos: number = 0;
  ultimoRegistro: Date | null = null;
  ultimosDocumentos: ClinicalrecordDTO[] = [];
  totalPerfiles: number = 0;

  // Agenda del perfil elegido
  citas: ProximoEvento[] = [];
  recordatoriosHoy: number = 0; // tomas de hoy que todavía no pasan
  proximaToma: string = ''; // hora de la próxima toma, por ejemplo "20:00"
  tomasHoyTotal: number = 0;
  avisoAgenda: string = '';

  constructor(
    private crS: Clinicalrecordservice,
    private hpS: Healthprofileservice,
    public fcS: Familycontextservice,
    private loginService: Loginservice,
    private agenda: Agendaservice,
    private cdr: ChangeDetectorRef,
  ) {}

  // Igual que en la lista de riegos: el rol se consulta en el servicio de login
  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMIN']);
  }

  get saludo(): string {
    const id = this.fcS.idActivo();
    const primero = id ? this.primerNombre(this.fcS.nombre(id)) : '';
    return primero !== '' ? 'Qué bueno verte, ' + primero : 'Qué bueno verte';
  }

  get fechaHoy(): string {
    const texto = new Date().toLocaleDateString('es-PE', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  get textoDocumentos(): string {
    if (this.cargando) {
      return '…';
    }
    return this.totalDocumentos + (this.totalDocumentos === 1 ? ' documento' : ' documentos');
  }

  get textoUltimoRegistro(): string {
    if (this.ultimoRegistro === null) {
      return 'Aún no hay registros';
    }
    return 'Último registro · ' + this.fechaCorta(this.ultimoRegistro);
  }

  get textoPerfiles(): string {
    if (this.cargando) {
      return '…';
    }
    return this.totalPerfiles + (this.totalPerfiles === 1 ? ' perfil' : ' perfiles');
  }

  // Tarjeta "Próxima cita": la fecha como valor y la hora con la especialidad como detalle
  get textoProximaCita(): string {
    return this.citas.length > 0 ? this.fechaCorta(this.citas[0].fecha) : '—';
  }

  get detalleProximaCita(): string {
    if (this.citas.length === 0) {
      return 'Sin citas programadas';
    }
    return this.hora(this.citas[0].fecha) + ' · ' + this.citas[0].titulo;
  }

  get textoRecordatorios(): string {
    return this.recordatoriosHoy + (this.recordatoriosHoy === 1 ? ' recordatorio' : ' recordatorios');
  }

  get detalleRecordatorios(): string {
    if (this.proximaToma !== '') {
      return 'Tu próxima toma es a las ' + this.proximaToma;
    }
    return this.tomasHoyTotal > 0 ? 'Ya pasaron las tomas de hoy' : 'Nada pendiente por hoy';
  }

  get mensajeAgendaVacia(): string {
    if (this.avisoAgenda !== '') {
      return this.avisoAgenda;
    }
    return this.fcS.idActivo() === null
      ? 'Elige un perfil para ver su agenda.'
      : 'Todavía no tienes citas próximas.';
  }

  ngOnInit(): void {
    // Primero se cargan los perfiles para saber cuál está elegido (también da el nombre del saludo)
    this.fcS.cargar().subscribe({
      next: () => this.cargarTodo(),
      error: (err) => {
        console.log('Ocurrió un error al cargar los perfiles', err);
        this.cargarTodo();
      },
    });
  }

  nombrePerfil(idPerfil: number): string {
    const nombre = this.fcS.nombre(idPerfil);
    return nombre ? this.primerNombre(nombre) : 'Perfil #' + idPerfil;
  }

  private cargarTodo(): void {
    this.cargarDatos();
    this.cargarAgenda();
  }

  private cargarDatos(): void {
    forkJoin({ registros: this.crS.getClinicalRecord(), perfiles: this.hpS.list() }).subscribe({
      next: ({ registros, perfiles }) => {
        // Administrador: todos los historiales. Usuario: solo los del perfil elegido
        const idPerfil = this.fcS.idActivo();
        const propios = this.esAdmin
          ? registros
          : registros.filter((r) => r.idHealthProfile === idPerfil);

        this.totalDocumentos = propios.length;
        this.ultimoRegistro = null;
        for (const r of propios) {
          if (!r.eventDate) {
            continue;
          }
          const fecha = this.aFecha(r.eventDate);
          if (isNaN(fecha.getTime())) {
            continue;
          }
          if (this.ultimoRegistro === null || fecha > this.ultimoRegistro) {
            this.ultimoRegistro = fecha;
          }
        }

        this.ultimosDocumentos = [...propios]
          .sort((a, b) => this.aFecha(b.eventDate).getTime() - this.aFecha(a.eventDate).getTime())
          .slice(0, 3);

        this.totalPerfiles = perfiles.filter((p) => p.active).length;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Ocurrió un error al cargar el resumen', err);
        this.aviso = 'No se pudo cargar el resumen.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Citas y tomas de medicamentos del perfil elegido (la misma fuente que la pantalla de agenda)
  private cargarAgenda(): void {
    const idPerfil = this.fcS.idActivo();
    if (idPerfil === null) {
      this.cdr.detectChanges();
      return;
    }

    forkJoin({
      citas: this.agenda.getAppointments(idPerfil),
      tomas: this.agenda.getMedicationReminders(idPerfil),
    }).subscribe({
      next: ({ citas, tomas }) => {
        this.citas = this.armarProximasCitas(citas);

        const horarios = this.tomasDeHoy(tomas);
        const ahora = new Date();
        const pendientes = horarios.filter((h) => h >= ahora);
        this.tomasHoyTotal = horarios.length;
        this.recordatoriosHoy = pendientes.length;
        this.proximaToma = pendientes.length > 0 ? this.hora(pendientes[0]) : '';

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Ocurrió un error al cargar la agenda', err);
        this.avisoAgenda = 'No se pudo cargar la agenda.';
        this.cdr.detectChanges();
      },
    });
  }

  // Las 3 citas más cercanas desde ahora
  private armarProximasCitas(citas: MedicalAppointmentDTO[]): ProximoEvento[] {
    const ahora = new Date();
    return citas
      .map((c) => ({ cita: c, fecha: new Date(c.appointmentAt) }))
      .filter((x) => !isNaN(x.fecha.getTime()) && x.fecha >= ahora)
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())
      .slice(0, 3)
      .map((x) => ({
        id: x.cita.id,
        titulo: x.cita.specialty,
        fecha: x.fecha,
        detalle:
          this.diaRelativo(x.fecha) +
          ' · ' +
          this.hora(x.fecha) +
          ' · ' +
          this.primerNombre(this.fcS.nombre(x.cita.profileId)),
      }));
  }

  // Horas de todas las tomas de hoy, calculadas con el intervalo de cada medicamento
  private tomasDeHoy(tomas: AgendaMedicationDTO[]): Date[] {
    const inicio = new Date();
    inicio.setHours(0, 0, 0, 0);
    const fin = new Date();
    fin.setHours(23, 59, 59, 999);
    const hoy = this.claveFecha(new Date());

    const horarios: Date[] = [];
    for (const t of tomas) {
      const intervalo = t.intervalHours * 60 * 60 * 1000;
      if (!Number.isFinite(intervalo) || intervalo <= 0) {
        continue;
      }

      // Solo si hoy está dentro del tratamiento
      const desde = t.startDate.slice(0, 10);
      const hasta = t.endDate ? t.endDate.slice(0, 10) : null;
      if (hoy < desde || (hasta !== null && hoy > hasta)) {
        continue;
      }

      const toma = new Date(t.reminderTime);
      if (!Number.isFinite(toma.getTime())) {
        continue;
      }

      // Se avanza hasta la primera toma de hoy y luego de intervalo en intervalo
      if (toma < inicio) {
        const pasos = Math.ceil((inicio.getTime() - toma.getTime()) / intervalo);
        toma.setTime(toma.getTime() + pasos * intervalo);
      }
      let seguridad = 0;
      while (toma <= fin && seguridad < 24) {
        horarios.push(new Date(toma));
        toma.setTime(toma.getTime() + intervalo);
        seguridad++;
      }
    }
    return horarios.sort((a, b) => a.getTime() - b.getTime());
  }

  // "Hoy", "Mañana" o, por ejemplo, "Vie 06 nov"
  private diaRelativo(fecha: Date): string {
    const hoy = new Date();
    const manana = new Date();
    manana.setDate(hoy.getDate() + 1);

    const clave = this.claveFecha(fecha);
    if (clave === this.claveFecha(hoy)) {
      return 'Hoy';
    }
    if (clave === this.claveFecha(manana)) {
      return 'Mañana';
    }

    const texto = new Intl.DateTimeFormat('es', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    })
      .format(fecha)
      .replace(/[.,]/g, '');
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  private hora(fecha: Date): string {
    return new Intl.DateTimeFormat('es', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(fecha);
  }

  // Por ejemplo "02 nov"
  private fechaCorta(fecha: Date): string {
    return fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).replace('.', '');
  }

  private primerNombre(nombre: string): string {
    return nombre.trim().split(' ')[0];
  }

  private claveFecha(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return anio + '-' + mes + '-' + dia;
  }

  // "2026-11-02" se interpreta como fecha local, no como medianoche UTC (que mostraría el día anterior)
  private aFecha(valor: Date | string): Date {
    if (typeof valor === 'string') {
      const m = valor.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m !== null) {
        return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      }
    }
    return new Date(valor);
  }
}
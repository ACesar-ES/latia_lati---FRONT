import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Familycontextservice } from '../../services/familycontextservice';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { UsersService } from '../../services/usuarioservice';
import { Themeservice } from '../../services/themeservice';
import { Loginservice } from '../../services/loginservice';
import { Agendaservice } from '../../services/agendaservice';
import { Emergencycontactservice } from '../../services/emergencycontactservice';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

interface NotificacionMenu { id: string; titulo: string; detalle: string; icono: string; ruta: string; }

@Component({
  selector: 'app-menucomponent',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './menucomponent.html',
  styleUrl: './menucomponent.css',
})
export class Menucomponent implements OnInit, OnDestroy {
  @ViewChild('drawer') private drawer?: MatSidenav;
  pantallaChica: boolean = false;
  nombre: string = 'Mi cuenta';
  primerNombre: string = 'Mi cuenta';
  iniciales: string = '';
  rolUsuario = 'Rol no disponible';
  modoOscuro = false;
  seccionActual = 'Inicio';
  private sub = new Subscription();
  notificaciones: NotificacionMenu[] = [];

  constructor(
    private uS: UsersService,
    private lS: Loginservice,
    private cdr: ChangeDetectorRef,
    private tema: Themeservice,
    private agenda: Agendaservice,
    private contactos: Emergencycontactservice,
    private router: Router,
    private breakpoint: BreakpointObserver,
    public fcS: Familycontextservice,
    @Inject(PLATFORM_ID) private platformId: Object,
  ) {}

  ngOnInit(): void {
    this.tema.inicializar();
    this.modoOscuro = this.tema.modoOscuro;
    this.rolUsuario = this.etiquetaRoles(this.lS.getRoles());
    this.actualizarSeccion(this.router.url);

    this.sub.add(
      this.router.events
        .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
        .subscribe((event) => {
          this.actualizarSeccion(event.urlAfterRedirects);
          if (this.pantallaChica) this.drawer?.close();
        }),
    );

    // Cada vez que cambie el usuario de la sesión, el menú muestra su nombre
    this.sub.add(
      this.uS.usuario$.subscribe((u) => {
        if (u) {
          this.nombre = `${u.firstName} ${u.lastName}`.trim();
          this.primerNombre = u.firstName.trim();
          this.iniciales = (
            (u.firstName?.charAt(0) ?? '') + (u.lastName?.charAt(0) ?? '')
          ).toUpperCase();
        } else {
          this.nombre = this.primerNombre = 'Mi cuenta';
          this.iniciales = '';
          this.rolUsuario = 'Rol no disponible';
        }
        this.cdr.detectChanges();
      }),
    );

    if (isPlatformBrowser(this.platformId)) {
      this.sub.add(
        this.breakpoint.observe('(max-width: 720px)').subscribe((estado) => {
          this.pantallaChica = estado.matches;
          this.cdr.detectChanges();
        }),
      );
    }

    // Perfiles de la cuenta: el botón de arriba muestra el perfil elegido
    this.sub.add(
      this.fcS.cargar().subscribe({
        next: () => { this.cargarNotificaciones(); this.cdr.detectChanges(); },
        error: (err) => console.log('Ocurrió un error al cargar los perfiles', err),
      }),
    );
  }

  private cargarNotificaciones(): void {
    const perfilId = this.fcS.idActivo();
    if (perfilId === null) { this.notificaciones = []; return; }
    forkJoin({
      citas: this.agenda.getAppointments(perfilId).pipe(catchError(() => of([]))),
      tomas: this.agenda.getMedicationReminders(perfilId).pipe(catchError(() => of([]))),
      contactos: this.contactos.list().pipe(catchError(() => of([]))),
    }).subscribe(({ citas, tomas, contactos }) => {
      const ahora = new Date();
      const manana = new Date(ahora); manana.setDate(ahora.getDate() + 1);
      const mismoDia = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
      const avisos: NotificacionMenu[] = [];
      if (this.preferencia('citas')) {
        const cita = citas.find((c) => { const fecha = new Date(c.appointmentAt); return mismoDia(fecha, ahora) || mismoDia(fecha, manana); });
        if (cita) avisos.push({ id: `cita-${cita.id}`, titulo: mismoDia(new Date(cita.appointmentAt), ahora) ? 'Tienes una consulta hoy' : 'Tu consulta es mañana', detalle: `${cita.specialty} · ${new Date(cita.appointmentAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}`, icono: 'event', ruta: '/agenda' });
      }
      if (this.preferencia('medicamentos') && tomas.length > 0) avisos.push({ id: 'medicamentos', titulo: 'Tienes tomas programadas', detalle: 'Revisa tus recordatorios de medicación.', icono: 'medication', ruta: '/agenda' });
      const propios = contactos.filter((c) => c.idHealthProfile === perfilId);
      if (propios.length === 0) avisos.push({ id: 'contactos', titulo: 'Agrega un contacto de emergencia', detalle: 'Completa esta información de seguridad.', icono: 'contact_phone', ruta: '/contactos/insertar' });
      if (this.fcS.vinculos.filter((v) => v.idOriginProfile === perfilId || v.idRelativeProfile === perfilId).length === 0) avisos.push({ id: 'familia', titulo: 'Completa tu árbol familiar', detalle: 'Puedes agregar familiares desde Familia.', icono: 'account_tree', ruta: '/familia' });
      this.notificaciones = avisos;
      this.cdr.detectChanges();
    });
  }

  private preferencia(tipo: 'citas' | 'medicamentos'): boolean {
    try { const valores = JSON.parse(localStorage.getItem('latia-notification-preferences') || '{}'); return valores[tipo] !== false; } catch { return true; }
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  toggleTheme(): void {
    this.modoOscuro = this.tema.alternar();
  }

  get esAdmin(): boolean {
    return this.lS.hasAnyRole(['ADMIN']);
  }

  get esProfesional(): boolean {
    return this.lS.hasAnyRole(['ADMIN', 'DOCTOR']);
  }

  cerrarSesion(): void {
    this.lS.logout();
    this.uS.limpiar();
    this.fcS.cargar(true).subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }

  private actualizarSeccion(url: string): void {
    const ruta = url.split('?')[0].split('#')[0].split('/').filter(Boolean)[0] ?? '';
    const secciones: Record<string, string> = {
      inicio: 'Inicio',
      historial: 'Historial',
      'resultados-examen': 'Resultados de examen',
      condicion_medica: 'Condición médica',
      familia: 'Familia',
      contactos: 'Contactos',
      'cambiar-perfil': 'Cambiar perfil',
      agenda: 'Agenda',
      tratamientos: 'Tratamientos médicos',
      medicamentos: 'Medicamentos',
      evolucion: 'Evolución',
      ocr: 'Leer documento',
      lati: 'Lati',
      ajustes: 'Ajustes',
      dashboard: 'Reportes',
      perfil: 'Perfil',
    };

    this.seccionActual = secciones[ruta] ?? 'Inicio';
  }

  private etiquetaRoles(roles: string[]): string {
    const normalizados = roles.map((role) => role.replace(/^ROLE_/i, '').toUpperCase());
    if (normalizados.includes('ADMIN')) return 'Administrador';
    if (normalizados.includes('PACIENTE')) return 'Paciente';
    if (normalizados.includes('DOCTOR')) return 'Doctor';
    if (normalizados.includes('USER')) return 'Usuario';
    return normalizados.length ? normalizados.join(', ') : 'Rol no disponible';
  }
}

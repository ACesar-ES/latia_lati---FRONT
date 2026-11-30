import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Clinicalrecordservice } from '../../../services/clinicalrecordservice';
import { ClinicalrecordDTO } from '../../../model/ClinicalrecordDTO';
import { Familycontextservice } from '../../../services/familycontextservice';
import { Loginservice } from '../../../services/loginservice';
import { Healthprofileservice } from '../../../services/healthprofileservice';
import { UsersService } from '../../../services/usuarioservice';

@Component({
  selector: 'app-clinicalrecordlistcomponent',
  imports: [
    DatePipe,
    RouterLink,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatPaginatorModule,
  ],
  templateUrl: './clinicalrecordlistcomponent.html',
  styleUrl: './clinicalrecordlistcomponent.css',
})
export class Clinicalrecordlistcomponent implements OnInit {
  private columnasPaciente: string[] = ['C1', 'C2', 'C3', 'C4', 'C6'];
  private columnasAdmin: string[] = ['C1', 'C7', 'C2', 'C3', 'C4', 'C5', 'C6'];
  private columnasDoctor: string[] = ['C1', 'C7', 'C2', 'C3', 'C4', 'C5', 'C6'];

  // Igual que en la lista de riegos: el rol se consulta en el servicio de login
  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMIN']);
  }

  get esDoctor(): boolean {
    return this.loginService.hasAnyRole(['DOCTOR']);
  }

  get veTodos(): boolean {
    return this.esAdmin || this.esDoctor;
  }

  get displayedColumns(): string[] {
    if (this.esAdmin) {
      return this.columnasAdmin;
    }
    if (this.esDoctor) {
      return this.columnasDoctor;
    }
    return this.columnasPaciente;
  }

  // Filas de la página actual (la tabla necesita un arreglo estable, no un getter)
  dataSource: ClinicalrecordDTO[] = [];

  private registros: ClinicalrecordDTO[] = [];

  // Admin y doctor: nombre de cada perfil (idHealthProfile -> nombre) para la columna Perfil
  private nombresPerfil = new Map<number, string>();
  filtroActivo: string = 'todos';
  busqueda: string = '';
  pageIndex: number = 0;
  pageSize: number = 5;
  aviso: string = '';
  cargando: boolean = false;

  constructor(
    private crS: Clinicalrecordservice,
    private cdr: ChangeDetectorRef,
    public fcS: Familycontextservice,
    private loginService: Loginservice,
    private hpS: Healthprofileservice,
    private uS: UsersService,
  ) {}

  ngOnInit(): void {
    if (this.veTodos) {
      // Admin y doctor ven todos los historiales, con una columna extra de perfil
      this.listarHistoriales();
      this.cargarNombresPerfiles();
      // Los perfiles se cargan solo para poder usar "Crear historial"
      this.fcS.cargar().subscribe({
        next: () => this.cdr.detectChanges(),
        error: (err) => console.log('Ocurrió un error al cargar los perfiles', err),
      });
      return;
    }

    this.cargarPerfiles();
  }

  // El perfil no guarda nombres: se toma el del titular o, si no tiene cuenta, el de su dueño
  private cargarNombresPerfiles(): void {
    forkJoin({ perfiles: this.hpS.list(), usuarios: this.uS.getUsers() }).subscribe({
      next: ({ perfiles, usuarios }) => {
        const nombresUsuario = new Map<number, string>();
        for (const u of usuarios) {
          nombresUsuario.set(u.idUser, u.firstName + ' ' + u.lastName);
        }

        const nombreDe = (idUser: number): string => {
          const nombre = nombresUsuario.get(idUser);
          return nombre === undefined ? 'Usuario #' + idUser : nombre;
        };

        this.nombresPerfil = new Map();
        for (const p of perfiles) {
          const etiqueta =
            p.idHolderUser !== null
              ? nombreDe(p.idHolderUser)
              : 'Perfil de ' + nombreDe(p.idOwnerUser);
          this.nombresPerfil.set(p.idHealthProfile, etiqueta);
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Ocurrió un error al cargar los nombres de los perfiles', err);
      },
    });
  }

  // Nombre que se muestra en la columna Perfil (si aún no cargó, se ve el número)
  nombrePerfil(idPerfil: number): string {
    const nombre = this.nombresPerfil.get(idPerfil);
    return nombre === undefined ? 'Perfil #' + idPerfil : nombre;
  }

  // Primero se cargan los perfiles para saber cuál está elegido
  cargarPerfiles(forzar: boolean = false): void {
    this.fcS.cargar(forzar).subscribe({
      next: () => {
        this.cdr.detectChanges();
        this.listarHistoriales();
      },
      error: (err) => {
        console.log('Ocurrió un error al cargar los perfiles', err);
        this.cdr.detectChanges();
      },
    });
  }

  recargar(): void {
    this.cargarPerfiles(true);
  }

  // Nombre del perfil elegido, para el título
  get primerNombre(): string {
    const id = this.fcS.idActivo();
    return id ? this.fcS.nombre(id) : '';
  }

  get titulo(): string {
    if (this.veTodos) {
      return 'Todos los historiales';
    }
    return this.primerNombre
      ? 'La historia de ' + this.primerNombre + ', en un lugar'
      : 'Historial clínico';
  }

  // Admin y doctor: todos los registros. Paciente: solo los del perfil elegido
  listarHistoriales(): void {
    const idPerfil = this.fcS.idActivo();
    this.registros = [];
    this.dataSource = [];
    this.aviso = '';

    if (!this.veTodos && !idPerfil) {
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;
    this.crS.getClinicalRecord().subscribe({
      next: (data) => {
        this.registros = this.veTodos ? data : data.filter((r) => r.idHealthProfile === idPerfil);
        this.cargando = false;
        this.ajustarPagina();
        this.actualizarTabla();
      },
      error: (err) => {
        console.log('Ocurrió un error al obtener los registros', err);
        this.aviso = 'Error al obtener los registros.';
        this.cargando = false;
        this.actualizarTabla();
      },
    });
  }

  cambiarFiltro(filtro: string): void {
    this.filtroActivo = filtro;
    this.pageIndex = 0;
    this.actualizarTabla();
  }

  actualizarBusqueda(valor: string): void {
    this.busqueda = valor;
    this.pageIndex = 0;
    this.actualizarTabla();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.actualizarTabla();
  }

  // Filtro por pestaña + buscador, más recientes primero
  get historialesFiltrados(): ClinicalrecordDTO[] {
    const q = this.busqueda.trim().toLowerCase();
    return this.registros
      .filter(
        (r) =>
          this.filtroActivo === 'todos' ||
          (r.recordType || '').toLowerCase().includes(this.filtroActivo),
      )
      .filter(
        (r) =>
          !q ||
          (r.title || '').toLowerCase().includes(q) ||
          (r.recordType || '').toLowerCase().includes(q) ||
          (r.professionalName || '').toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q) ||
          (this.veTodos && this.nombrePerfil(r.idHealthProfile).toLowerCase().includes(q)),
      )
      .sort((a, b) => String(b.eventDate).localeCompare(String(a.eventDate)));
  }

  // Solo las filas de la página actual
  private actualizarTabla(): void {
    const inicio = this.pageIndex * this.pageSize;
    this.dataSource = this.historialesFiltrados.slice(inicio, inicio + this.pageSize);
    this.cdr.detectChanges();
  }

  // Si al eliminar la última fila de una página no quedan registros en ella, retrocede una página
  private ajustarPagina(): void {
    const total = this.historialesFiltrados.length;
    while (this.pageIndex > 0 && this.pageIndex * this.pageSize >= total) {
      this.pageIndex--;
    }
  }

  eliminarHistorial(id?: number): void {
    if (id === undefined) return;
    if (!confirm('¿Eliminar este historial?')) return;
    this.crS.deleteClinicalRecord(id).subscribe({
      next: () => {
        this.listarHistoriales();
      },
      error: (err) => {
        console.log('Ocurrió un error al eliminar el registro', err);
        this.aviso = 'Error al eliminar.';
        this.cdr.detectChanges();
      },
    });
  }
}
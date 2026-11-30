import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Menucomponent } from '../menucomponent/menucomponent';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MedicaldocumentsDTO } from '../../model/MedicaldocumentsDTO';
import { Medicaldocumentsservice } from '../../services/medicaldocumentsservice';
import { Loginservice } from '../../services/loginservice';
import { UsersService } from '../../services/usuarioservice';
import { Familycontextservice } from '../../services/familycontextservice';
import { switchMap } from 'rxjs';

@Component({
  imports: [Menucomponent, RouterOutlet, RouterLink, MatIconModule, DatePipe],
  selector: 'app-homecomponent',
  styleUrl: './homecomponent.css',
  templateUrl: './homecomponent.html',
})
export class Homecomponent implements OnInit {
  nombre = 'tu';
  documentos: MedicaldocumentsDTO[] = [];
  totalDocumentos = 0;
  cargandoDocumentos = true;
  perfilesFamilia = 0;
  fechaActual = new Date();

  constructor(
    private readonly login: Loginservice,
    private readonly usuarios: UsersService,
    private readonly documentosService: Medicaldocumentsservice,
    private readonly familia: Familycontextservice,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.usuarios.cargarUsuarioActual().subscribe({
      next: (usuario) => {
        this.nombre = usuario.firstName?.trim() || 'tu';
        this.cdr.detectChanges();
      },
    });

    this.familia.cargar().subscribe({
      next: () => {
        this.perfilesFamilia = this.familia.perfiles.length;
        this.cdr.detectChanges();
      },
      error: () => undefined,
    });

    const documentos$ = this.login.hasAnyRole(['ADMIN'])
      ? this.documentosService.getMedicalDocument()
      : this.usuarios.cargarUsuarioActual().pipe(
          switchMap((usuario) => this.documentosService.searchByUser(usuario.idUser)),
        );

    documentos$.subscribe({
      next: (documentos) => {
        this.totalDocumentos = documentos.length;
        this.documentos = [...documentos]
          .sort((a, b) => String(b.documentDate).localeCompare(String(a.documentDate)))
          .slice(0, 2);
        this.cargandoDocumentos = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.documentos = [];
        this.cargandoDocumentos = false;
        this.cdr.detectChanges();
      },
    });
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return 'Sin fecha';
    return new Intl.DateTimeFormat('es-PE', {
      day: '2-digit', month: 'short', year: 'numeric',
    }).format(new Date(`${fecha}T00:00:00`));
  }
}

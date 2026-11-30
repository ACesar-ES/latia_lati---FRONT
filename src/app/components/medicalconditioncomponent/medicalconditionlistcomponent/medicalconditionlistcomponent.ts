import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { Medicalconditionservice } from '../../../services/medicalconditionservice';
import { MedicalconditionDTO } from '../../../model/MedicalconditionDTO';
import { Loginservice } from '../../../services/loginservice';

@Component({
  selector: 'app-medicalconditionlistcomponent',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatPaginatorModule,
  ],
  styleUrl: './medicalconditionlistcomponent.css',
  templateUrl: './medicalconditionlistcomponent.html',
})
export class Medicalconditionlistcomponent implements OnInit {
  // Tarjetas de la página actual
  dataSource: MedicalconditionDTO[] = [];
  private condiciones: MedicalconditionDTO[] = [];

  busqueda: string = '';
  pageIndex: number = 0;
  pageSize: number = 6;
  aviso: string = '';
  cargando: boolean = false;

  get puedeGestionar(): boolean {
    return this.loginService.hasAnyRole(['ADMIN', 'DOCTOR']);
  }

  constructor(
    private mcS: Medicalconditionservice,
    private loginService: Loginservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.listarCondiciones();
  }

  listarCondiciones(): void {
    this.aviso = '';
    this.cargando = true;
    this.mcS.getMedicalCondition().subscribe({
      next: (data) => {
        this.condiciones = data;
        this.cargando = false;
        this.ajustarPagina();
        this.actualizarPagina();
      },
      error: (err) => {
        console.log('Ocurrió un error al obtener las condiciones médicas', err);
        this.condiciones = [];
        this.dataSource = [];
        this.aviso = 'Error al obtener las condiciones médicas.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  actualizarBusqueda(valor: string): void {
    this.busqueda = valor;
    this.pageIndex = 0;
    this.actualizarPagina();
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.actualizarPagina();
  }

  // Buscador por nombre y descripción, en orden alfabético
  get condicionesFiltradas(): MedicalconditionDTO[] {
    const q = this.busqueda.trim().toLowerCase();
    return this.condiciones
      .filter(
        (c) =>
          !q ||
          (c.nameMedicalCondition || '').toLowerCase().includes(q) ||
          (c.descriptionMedicalCondition || '').toLowerCase().includes(q),
      )
      .sort((a, b) => a.nameMedicalCondition.localeCompare(b.nameMedicalCondition));
  }

  // Solo las tarjetas de la página actual
  private actualizarPagina(): void {
    const inicio = this.pageIndex * this.pageSize;
    this.dataSource = this.condicionesFiltradas.slice(inicio, inicio + this.pageSize);
    this.cdr.detectChanges();
  }

  // Si al eliminar la última tarjeta de una página no quedan registros en ella, retrocede una página
  private ajustarPagina(): void {
    const total = this.condicionesFiltradas.length;
    while (this.pageIndex > 0 && this.pageIndex * this.pageSize >= total) {
      this.pageIndex--;
    }
  }

  eliminarCondicion(id?: number): void {
    if (id === undefined) return;
    if (!confirm('¿Eliminar esta condición médica?')) return;
    this.mcS.deleteMedicalCondition(id).subscribe({
      next: () => {
        this.listarCondiciones();
      },
      error: (err) => {
        console.log('Ocurrió un error al eliminar la condición', err);
        this.aviso = 'Error al eliminar.';
        this.cdr.detectChanges();
      },
    });
  }
}
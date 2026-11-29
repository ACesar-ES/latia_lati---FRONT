import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MedicaldocumentsDTO } from '../../../model/MedicaldocumentsDTO';
import { Medicaldocumentsservice } from '../../../services/medicaldocumentsservice';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
@Component({
  imports: [ DatePipe, RouterLink, MatIconModule, MatButtonModule, MatPaginatorModule],
  selector: 'app-medicaldocumentslistcomponent',
  styleUrl: './medicaldocumentslistcomponent.css',
  templateUrl: './medicaldocumentslistcomponent.html',
})
export class Medicaldocumentslistcomponent implements OnInit {
  dataSource: MedicaldocumentsDTO[] = [];
  busqueda: string = '';
  mensaje: string = '';

  pageSize: number = 10;
  pageIndex: number = 0;

  constructor(
    private mdS: Medicaldocumentsservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.listarDocumentos();
  }

  listarDocumentos(): void {
    this.mdS.getMedicalDocument().subscribe({
      next: (data) => {
        this.dataSource = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log('Ocurrió un error al obtener los documentos', err);
        this.mensaje = 'Error al obtener los documentos!!';
        this.cdr.detectChanges();
      },
    });
  }

  actualizarBusqueda(valor: string): void {
    this.busqueda = valor;
    this.pageIndex = 0;
  }

  cambiarPagina(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  // Filtro por buscador, más recientes primero
  get documentosFiltrados(): MedicaldocumentsDTO[] {
    const q = this.busqueda.trim().toLowerCase();
    return this.dataSource
      .filter(
        (d) =>
          !q ||
          (d.title ?? '').toLowerCase().includes(q) ||
          (d.documentType ?? '').toLowerCase().includes(q),
      )
      .sort((a, b) => String(b.documentDate).localeCompare(String(a.documentDate)));
  }

  // 10 elementos por página
  get documentosPaginados(): MedicaldocumentsDTO[] {
    const inicio = this.pageIndex * this.pageSize;
    return this.documentosFiltrados.slice(inicio, inicio + this.pageSize);
  }

  iconoDe(tipo: string): string {
    const t = (tipo ?? '').toLowerCase();
    if (t.includes('receta')) return 'medication';
    if (t.includes('examen')) return 'biotech';
    if (t.includes('informe')) return 'description';
    return 'folder';
  }

  eliminarDocumento(id: number): void {
    if (!confirm('¿Eliminar este documento?')) return;

    this.mdS.deleteMedicalDocument(id).subscribe({
      next: () => this.listarDocumentos(),
      error: (err) => {
        console.log('Ocurrió un error al eliminar el documento', err);
        this.mensaje = 'Error al eliminar!!';
        this.cdr.detectChanges();
      },
    });
  }
}

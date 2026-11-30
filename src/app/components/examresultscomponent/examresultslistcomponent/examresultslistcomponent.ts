import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { FormsModule } from '@angular/forms';
import { ClinicalrecordDTO } from '../../../model/ClinicalrecordDTO';
import { ExamresultDTO } from '../../../model/ExamresultDTO';
import { Clinicalrecordservice } from '../../../services/clinicalrecordservice';
import { Examresultservice, NuevoExamresult } from '../../../services/examresultservice';
import { Familycontextservice } from '../../../services/familycontextservice';
import { Loginservice } from '../../../services/loginservice';
import { finalize, map, switchMap } from 'rxjs';

@Component({
  selector: 'app-examresultslistcomponent',
  imports: [MatIconModule, FormsModule, MatPaginatorModule],
  templateUrl: './examresultslistcomponent.html',
  styleUrl: './examresultslistcomponent.css',
})
export class Examresultslistcomponent implements OnInit {
  resultados: ExamresultDTO[] = [];
  registros = new Map<number, ClinicalrecordDTO>();
  busqueda = '';
  cargando = true;
  mensaje = '';
  formularioAbierto = false;
  editando: ExamresultDTO | null = null;
  detalle: ExamresultDTO | null = null;
  guardando = false;
  pageIndex = 0;
  pageSize = 10;
  formulario: NuevoExamresult = { idClinicalRecord: 0, parameterName: '', resultValue: '', unit: '' };

  constructor(
    private readonly crS: Clinicalrecordservice,
    private readonly erS: Examresultservice,
    private readonly fcS: Familycontextservice,
    private readonly login: Loginservice,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  get puedeGestionar(): boolean { return this.login.hasAnyRole(['ADMIN', 'DOCTOR']); }

  private cargarDatos(): void {
    this.cargando = true;
    const registros$ = this.puedeGestionar
      ? this.crS.getClinicalRecord()
      : this.fcS.cargar().pipe(
          switchMap(() => this.crS.getClinicalRecord()),
          map((records) => records.filter((r) => this.fcS.esPropio(r.idHealthProfile))),
        );

    registros$.pipe(
      switchMap((records) => {
        this.registros = new Map(records.map((record) => [record.idClinicalRecord ?? 0, record]));
        return this.erS.getExamResult().pipe(
          map((results) => results.filter((result) => this.registros.has(result.idClinicalRecord))),
        );
      }),
    ).subscribe({
      next: (results) => { this.resultados = results; this.cargando = false; this.cdr.detectChanges(); },
      error: () => { this.mensaje = 'No se pudieron cargar los resultados de examen.'; this.cargando = false; this.cdr.detectChanges(); },
    });
  }

  nuevo(): void {
    this.editando = null;
    this.formulario = { idClinicalRecord: this.registros.keys().next().value ?? 0, parameterName: '', resultValue: '', unit: '' };
    this.formularioAbierto = true;
  }

  editar(resultado: ExamresultDTO): void {
    this.editando = resultado;
    this.formulario = { idClinicalRecord: resultado.idClinicalRecord, parameterName: resultado.parameterName, resultValue: resultado.resultValue, unit: resultado.unit ?? '' };
    this.formularioAbierto = true;
  }

  cancelar(): void { this.formularioAbierto = false; this.editando = null; this.guardando = false; }

  guardar(): void {
    if (this.guardando || !this.formulario.idClinicalRecord || !this.formulario.parameterName.trim() || !this.formulario.resultValue.trim()) return;
    this.guardando = true;
    const request = this.editando
      ? this.erS.updateExamResult(this.editando.idExamResult, this.formulario)
      : this.erS.insertExamResult(this.formulario);
    request.pipe(finalize(() => this.guardando = false)).subscribe({ next: () => { this.cancelar(); this.cargarDatos(); }, error: () => this.mensaje = 'No se pudo guardar el resultado de examen.' });
  }

  abrir(resultado: ExamresultDTO): void { this.detalle = resultado; }
  cerrarDetalle(): void { this.detalle = null; }

  eliminar(resultado: ExamresultDTO): void {
    if (!confirm(`¿Eliminar el resultado "${resultado.parameterName}"?`)) return;
    this.erS.deleteExamResult(resultado.idExamResult).subscribe({ next: () => this.cargarDatos(), error: () => this.mensaje = 'No se pudo eliminar el resultado de examen.' });
  }

  get resultadosFiltrados(): ExamresultDTO[] {
    const q = this.busqueda.trim().toLowerCase();
    return this.resultados.filter((r) => {
      const record = this.registros.get(r.idClinicalRecord);
      return !q || `${r.parameterName} ${r.resultValue} ${r.unit ?? ''} ${record?.title ?? ''}`.toLowerCase().includes(q);
    });
  }
  get resultadosPagina(): ExamresultDTO[] { const inicio = this.pageIndex * this.pageSize; return this.resultadosFiltrados.slice(inicio, inicio + this.pageSize); }
  onPageChange(event: PageEvent): void { this.pageIndex = event.pageIndex; this.pageSize = event.pageSize; }

  get registrosLista(): ClinicalrecordDTO[] { return Array.from(this.registros.values()); }
  registro(id: number): ClinicalrecordDTO | undefined { return this.registros.get(id); }
  valor(r: ExamresultDTO): string { return r.unit ? `${r.resultValue} ${r.unit}` : r.resultValue; }
}

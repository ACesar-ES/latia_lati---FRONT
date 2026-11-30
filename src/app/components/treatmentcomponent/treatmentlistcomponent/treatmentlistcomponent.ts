import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { finalize, map, switchMap } from 'rxjs';
import { ClinicalrecordDTO } from '../../../model/ClinicalrecordDTO';
import { MedicationtreatmentDTO } from '../../../model/MedicationtreatmentDTO';
import { MedicationsDTO } from '../../../model/MedicationsDTO';
import { Clinicalrecordservice } from '../../../services/clinicalrecordservice';
import { Familycontextservice } from '../../../services/familycontextservice';
import { Loginservice } from '../../../services/loginservice';
import { Medicationtreatmentservice } from '../../../services/medicationtreatmentservice';
import { Medicationsservice } from '../../../services/medicationsservice';

@Component({ selector: 'app-treatmentlistcomponent', imports: [MatIconModule, FormsModule, MatPaginatorModule], templateUrl: './treatmentlistcomponent.html', styleUrl: './treatmentlistcomponent.css' })
export class Treatmentlistcomponent implements OnInit {
  tratamientos: MedicationtreatmentDTO[] = [];
  registros = new Map<number, ClinicalrecordDTO>();
  medicamentos: MedicationsDTO[] = [];
  busqueda = '';
  cargando = true;
  mensaje = '';
  formularioAbierto = false;
  editando: MedicationtreatmentDTO | null = null;
  detalle: MedicationtreatmentDTO | null = null;
  guardando = false;
  pageIndex = 0;
  pageSize = 10;
  formulario: MedicationtreatmentDTO = this.nuevoFormulario();

  constructor(private readonly crS: Clinicalrecordservice, private readonly mtS: Medicationtreatmentservice, private readonly medS: Medicationsservice, private readonly fcS: Familycontextservice, private readonly login: Loginservice, private readonly cdr: ChangeDetectorRef) {}
  ngOnInit(): void { this.cargarDatos(); }
  get puedeGestionar(): boolean { return this.login.hasAnyRole(['ADMIN', 'DOCTOR']); }
  get registrosLista(): ClinicalrecordDTO[] { return Array.from(this.registros.values()); }
  get tratamientosFiltrados(): MedicationtreatmentDTO[] { const q = this.busqueda.trim().toLowerCase(); return this.tratamientos.filter((t) => `${t.dose} ${t.administrationRoute} ${t.startDate} ${this.registros.get(t.idClinicalRecord)?.title ?? ''} ${this.medicamento(t.idMedication)?.nameMedications ?? ''}`.toLowerCase().includes(q)); }
  get tratamientosPagina(): MedicationtreatmentDTO[] { const inicio = this.pageIndex * this.pageSize; return this.tratamientosFiltrados.slice(inicio, inicio + this.pageSize); }
  onPageChange(event: PageEvent): void { this.pageIndex = event.pageIndex; this.pageSize = event.pageSize; }
  private nuevoFormulario(): MedicationtreatmentDTO { return { idMedicationTreatment: 0, idClinicalRecord: 0, idMedication: 0, dose: '', administrationRoute: '', startDate: '', endDate: null }; }
  private cargarDatos(): void {
    this.cargando = true;
    const registros$ = this.puedeGestionar ? this.crS.getClinicalRecord() : this.fcS.cargar().pipe(switchMap(() => this.crS.getClinicalRecord()), map((records) => records.filter((r) => this.fcS.esPropio(r.idHealthProfile))));
    registros$.pipe(switchMap((records) => { this.registros = new Map(records.map((record) => [record.idClinicalRecord ?? 0, record])); return this.mtS.getMedicationTreatments().pipe(map((items) => items.filter((item) => this.registros.has(item.idClinicalRecord)))); })).subscribe({ next: (items) => { this.tratamientos = items; this.cargando = false; this.cdr.detectChanges(); }, error: () => { this.mensaje = 'No se pudieron cargar los tratamientos médicos.'; this.cargando = false; this.cdr.detectChanges(); } });
    if (this.puedeGestionar) this.medS.getMedication().subscribe({ next: (items) => this.medicamentos = items, error: () => this.medicamentos = [] });
  }
  registro(id: number): ClinicalrecordDTO | undefined { return this.registros.get(id); }
  medicamento(id: number): MedicationsDTO | undefined { return this.medicamentos.find((item) => item.idMedications === id); }
  nuevo(): void { this.editando = null; this.formulario = this.nuevoFormulario(); this.formulario.idClinicalRecord = this.registrosLista[0]?.idClinicalRecord ?? 0; this.formulario.idMedication = this.medicamentos[0]?.idMedications ?? 0; this.formularioAbierto = true; }
  editar(item: MedicationtreatmentDTO): void { this.editando = item; this.formulario = { ...item }; this.formularioAbierto = true; }
  cancelar(): void { this.formularioAbierto = false; this.editando = null; this.guardando = false; }
  guardar(): void { if (this.guardando || !this.formulario.idClinicalRecord || !this.formulario.idMedication || !this.formulario.dose.trim() || !this.formulario.administrationRoute.trim() || !this.formulario.startDate) return; this.guardando = true; const request = this.editando ? this.mtS.updateMedicationTreatment(this.editando.idMedicationTreatment, this.formulario) : this.mtS.insertMedicationTreatment(this.formulario); request.pipe(finalize(() => this.guardando = false)).subscribe({ next: () => { this.cancelar(); this.cargarDatos(); }, error: () => this.mensaje = 'No se pudo guardar el tratamiento médico.' }); }
  abrir(item: MedicationtreatmentDTO): void { this.detalle = item; }
  cerrarDetalle(): void { this.detalle = null; }
  eliminar(item: MedicationtreatmentDTO): void { if (!confirm('¿Eliminar este tratamiento médico?')) return; this.mtS.deleteMedicationTreatment(item.idMedicationTreatment).subscribe({ next: () => this.cargarDatos(), error: () => this.mensaje = 'No se pudo eliminar el tratamiento médico.' }); }
}

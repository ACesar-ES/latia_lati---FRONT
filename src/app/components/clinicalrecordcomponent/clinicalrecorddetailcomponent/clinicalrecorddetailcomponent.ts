import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Clinicalrecordservice } from '../../../services/clinicalrecordservice';
import { Familycontextservice } from '../../../services/familycontextservice';
import { Loginservice } from '../../../services/loginservice';
import { ClinicalrecordDTO } from '../../../model/ClinicalrecordDTO';
import { ExamresultDTO } from '../../../model/ExamresultDTO';
import { Examresultservice } from '../../../services/examresultservice';

@Component({
  selector: 'app-clinicalrecorddetailcomponent',
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  styleUrl: './clinicalrecorddetailcomponent.css',
  templateUrl: './clinicalrecorddetailcomponent.html',
})
export class Clinicalrecorddetailcomponent implements OnInit {
  idClinicalRecord: number = 0;
  registro: ClinicalrecordDTO | null = null;
  resultados: ExamresultDTO[] = [];
  mensaje: string = '';
  avisoResultados: string = '';
  cargando: boolean = false;

  constructor(
    private crS: Clinicalrecordservice,
    private erS: Examresultservice,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    public fcS: Familycontextservice,
    private loginService: Loginservice,
  ) {}

  // Igual que en la lista de riegos: el rol se consulta en el servicio de login
  get esAdmin(): boolean {
    return this.loginService.hasAnyRole(['ADMIN', 'DOCTOR']);
  }

  ngOnInit(): void {
    // Recuperar ID desde la URL: /resultadoexamen/:id
    this.idClinicalRecord = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.idClinicalRecord || isNaN(this.idClinicalRecord)) {
      this.mensaje = 'ID inválido';
      return;
    }

    // El administrador abre cualquier historial, sin depender del perfil elegido
    if (this.esAdmin) {
      this.buscarHistorial();
      return;
    }

    // Primero se cargan los perfiles para saber cuál está elegido
    this.fcS.cargar().subscribe({
      next: () => this.buscarHistorial(),
      error: (err) => {
        console.log('Ocurrió un error al cargar los perfiles', err);
        this.mensaje = 'No se pudieron cargar los perfiles.';
        this.cdr.detectChanges();
      },
    });
  }

  private buscarHistorial(): void {
    this.cargando = true;
    this.crS.listId(this.idClinicalRecord).subscribe({
      next: (data: ClinicalrecordDTO) => {
        // El usuario solo abre historiales del perfil elegido; el administrador, cualquiera
        if (!this.esAdmin && data.idHealthProfile !== this.fcS.idActivo()) {
          this.mensaje = 'Este documento no está disponible en el perfil activo.';
          this.cargando = false;
          this.cdr.detectChanges();
          return;
        }
        this.registro = data;
        this.cargarResultados();
      },
      error: (error) => {
        console.error('Error al buscar el historial', error);
        this.mensaje = 'No se encontró el historial.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Solo los resultados que pertenecen a este historial
  private cargarResultados(): void {
    this.erS.getExamResult().subscribe({
      next: (data) => {
        this.resultados = data.filter((r) => r.idClinicalRecord === this.idClinicalRecord);
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al buscar los resultados', error);
        this.avisoResultados = 'No se pudieron cargar los resultados del examen.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Valor con su unidad, por ejemplo "13.1 g/dL"
  valorConUnidad(r: ExamresultDTO): string {
    return r.unit ? r.resultValue + ' ' + r.unit : r.resultValue;
  }
}

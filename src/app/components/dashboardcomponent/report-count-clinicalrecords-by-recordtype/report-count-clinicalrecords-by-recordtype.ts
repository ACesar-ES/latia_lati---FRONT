import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { Clinicalrecordservice } from '../../../services/clinicalrecordservice';
import { CountClinicalRecordByRecordTypeDTO } from '../../../model/CountclinicalrecordsbyrecordtypeDTO';
type TipoGrafico = 'bar' | 'line' | 'pie' | 'doughnut' | 'radar';

@Component({
  imports: [BaseChartDirective],
  selector: 'app-report-count-clinicalrecords-by-recordtype',
  styleUrl: './report-count-clinicalrecords-by-recordtype.css',
  templateUrl: './report-count-clinicalrecords-by-recordtype.html',
})
export class ReportCountClinicalRecordsByRecordType implements OnInit {
  // Avisa al dashboard cuando llegan los datos (para sus tarjetas de resumen)
  @Output() cargado = new EventEmitter<CountClinicalRecordByRecordTypeDTO[]>();

  lista: CountClinicalRecordByRecordTypeDTO[] = [];
  mensaje: string = 'Cargando reporte…';

  // Con pocos tipos (Consulta, Laboratorio, Control) una dona muestra bien las proporciones.
  // Si prefieres barras, cambia a 'bar' y agrega la sección "scales" a chartOptions.
  public chartType: TipoGrafico = 'doughnut';

  public chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [
      {
        label: 'Pendiente 1',
        data: [],
        borderWidth: 1,
      },
    ],
  };

  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: { font: { family: 'Nunito, Segoe UI, sans-serif', weight: 'bold' } },
      },
    },
  };

  // Colores de la paleta de Latia (se repiten si hay más tipos que colores)
  private paleta: string[] = ['#b8324f', '#d98a9b', '#8c7bb0', '#5aa17f', '#e2a65b', '#9ca3af'];

  constructor(
    private crS: Clinicalrecordservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.obtenerTotal();
  }

  obtenerTotal(): void {
    this.crS.getcountbyrecordtype().subscribe({
      next: (data: CountClinicalRecordByRecordTypeDTO[]) => {
        this.lista = data;
        this.mensaje = data.length === 0 ? 'Todavía no hay documentos registrados.' : '';

        this.chartData = {
          labels: data.map((item) => item.recordType),
          datasets: [
            {
              label: 'Cantidad de historiales clínicos',
              data: data.map((item) => item.cantidad),
              backgroundColor: data.map((_, i) => this.paleta[i % this.paleta.length]),
              borderWidth: 0,
            },
          ],
        };
        this.cargado.emit(data);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar', error);
        this.mensaje = 'No se pudo cargar el reporte.';
        this.cdr.detectChanges();
      },
    });
  }
}
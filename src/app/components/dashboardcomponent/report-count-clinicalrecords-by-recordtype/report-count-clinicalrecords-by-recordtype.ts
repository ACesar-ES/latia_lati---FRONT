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
  @Output() cargado = new EventEmitter<CountClinicalRecordByRecordTypeDTO[]>();
  lista: CountClinicalRecordByRecordTypeDTO[] = [];
  mensaje = 'Cargando reporte…';
  chartType: TipoGrafico = 'doughnut';
  chartData: ChartData<TipoGrafico> = { labels: [], datasets: [{ label: 'Historiales', data: [], borderWidth: 1 }] };
  chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: true, position: 'bottom', labels: { font: { family: 'Nunito Sans, Segoe UI, sans-serif', weight: 'bold' } } } },
  };
  private readonly paleta = ['#b73550', '#d98a9b', '#8c7bb0', '#5aa17f', '#e2a65b', '#9ca3af'];

  constructor(private readonly crS: Clinicalrecordservice, private readonly cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.obtenerTotal(); }

  obtenerTotal(): void {
    this.crS.getcountbyrecordtype().subscribe({
      next: (data) => {
        this.lista = data;
        this.mensaje = data.length === 0 ? 'Todavía no hay historiales registrados.' : '';
        this.chartData = {
          labels: data.map((item) => item.recordType),
          datasets: [{
            label: 'Cantidad de historiales clínicos',
            data: data.map((item) => item.cantidad),
            backgroundColor: data.map((_, index) => this.paleta[index % this.paleta.length]),
            borderWidth: 0,
          }],
        };
        this.cargado.emit(data);
        this.cdr.detectChanges();
      },
      error: () => { this.mensaje = 'No se pudo cargar el reporte.'; this.cdr.detectChanges(); },
    });
  }
}

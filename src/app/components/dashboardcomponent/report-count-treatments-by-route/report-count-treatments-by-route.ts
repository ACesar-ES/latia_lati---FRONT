import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { CounttreatmentsbyrouteDTO } from '../../../model/CounttreatmentsbyrouteDTO';
import { Medicationtreatmentservice } from '../../../services/medicationtreatmentservice';
type TipoGrafico = 'bar' | 'line' | 'pie' | 'doughnut' | 'radar';
const COLORES = ['#B73550', '#E07A8F', '#75638E', '#397562', '#D9A441', '#4F7CAC', '#F2B8C6', '#24303A'];

@Component({
  imports: [BaseChartDirective],
  selector: 'app-report-count-treatments-by-route',
  styleUrl: './report-count-treatments-by-route.css',
  templateUrl: './report-count-treatments-by-route.html',
})
export class ReportCountTreatmentsByRoute implements OnInit {
  lista: CounttreatmentsbyrouteDTO[] = [];
  total: number = 0;
  cargado: boolean = false;

  public chartType: TipoGrafico = 'doughnut';

  public chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [],
  };

  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
      },
    },
  };

  constructor(
    private mtS: Medicationtreatmentservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.obtenerReporte();
  }

  obtenerReporte(): void {
    this.mtS.getCountByRoute().subscribe({
      next: (data: CounttreatmentsbyrouteDTO[]) => {
        this.total = data.reduce((suma, item) => suma + item.total, 0);
        this.lista = data;
        this.chartData = {
          labels: this.lista.map((item) => item.administrationRoute),
          datasets: [
            {
              label: 'Cantidad',
              data: this.lista.map((item) => item.total),
              backgroundColor: COLORES,
              borderWidth: 1,
            },
          ],
        };
        this.cargado = true;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar el reporte', error);
        this.cargado = true;
        this.cdr.detectChanges();
      },
    });
  }
}

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { CountexamresultsbyparameterDTO } from '../../../model/CountexamresultsbyparameterDTO';
import { Examresultservice } from '../../../services/examresultservice';
type TipoGrafico = 'bar' | 'line' | 'pie' | 'doughnut' | 'radar';
const COLORES = ['#B73550', '#E07A8F', '#75638E', '#397562', '#D9A441', '#4F7CAC', '#F2B8C6', '#24303A'];

@Component({
  imports: [BaseChartDirective],
  selector: 'app-report-count-examresults-by-parameter',
  styleUrl: './report-count-examresults-by-parameter.css',
  templateUrl: './report-count-examresults-by-parameter.html',
})
export class ReportCountExamResultsByParameter implements OnInit {
  lista: CountexamresultsbyparameterDTO[] = [];
  total: number = 0;
  cargado: boolean = false;

  public chartType: TipoGrafico = 'bar';

  public chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [],
  };

  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
        position: 'bottom',
      },
    },
  };

  constructor(
    private erS: Examresultservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.obtenerReporte();
  }

  obtenerReporte(): void {
    this.erS.getCountByParameter().subscribe({
      next: (data: CountexamresultsbyparameterDTO[]) => {
        this.total = data.reduce((suma, item) => suma + item.total, 0);
        this.lista = data.slice(0, 10);
        this.chartData = {
          labels: this.lista.map((item) => item.parameterName),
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

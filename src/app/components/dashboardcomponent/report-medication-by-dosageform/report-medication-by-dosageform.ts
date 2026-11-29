import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MedicationsDTO } from '../../../model/MedicationsDTO';
import { Medicationsservice } from '../../../services/medicationsservice';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  imports: [ BaseChartDirective],
  selector: 'app-report-medication-by-dosageform',
  styleUrl: './report-medication-by-dosageform.css',
  templateUrl: './report-medication-by-dosageform.html',
})
export class ReportMedicationByDosageform implements OnInit {
  public chartType = 'bar' as const;
  public chartHeight = 420;

  public chartData: ChartData<'bar'> = { labels: [], datasets: [{ data: [] }] };

  public chartOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: '#f3eff1' },
        ticks: { precision: 0, font: { family: 'Nunito Sans, Segoe UI, sans-serif' } },
      },
      y: {
        grid: { display: false },
        ticks: { font: { family: 'Nunito Sans, Segoe UI, sans-serif' } },
      },
    },
  };

  private colorPrincipal = '#b73550';

  constructor(
    private mS: Medicationsservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.obtenerReporte();
  }

  obtenerReporte(): void {
    this.mS.getMedication().subscribe({
      next: (data: MedicationsDTO[]) => {
        const conteo = new Map<string, number>();
        data.forEach((m) => {
          const clave = m.dosageForm?.trim() || 'Sin especificar';
          conteo.set(clave, (conteo.get(clave) ?? 0) + 1);
        });
        const filas = [...conteo.entries()].sort((a, b) => b[1] - a[1]);

        // Ajusta la altura del lienzo según cantidad de formas de dosaje
        this.chartHeight = Math.max(360, filas.length * 28);

        this.chartData = {
          labels: filas.map((f) => f[0]),
          datasets: [
            {
              label: 'Cantidad de medicamentos por forma de dosificación',
              data: filas.map((f) => f[1]),
              backgroundColor: this.colorPrincipal,
              borderRadius: 6,
              borderWidth: 0,
            },
          ],
        };
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error al cargar', error),
    });
  }
}

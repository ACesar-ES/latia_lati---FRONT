import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ChartData, ChartOptions } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { Medicaldocumentsservice } from '../../../services/medicaldocumentsservice';
import { MedicaldocumentsDTO } from '../../../model/MedicaldocumentsDTO';

@Component({
  selector: 'app-report-medical-documents-by-profile',
  imports: [BaseChartDirective],
  templateUrl: './report-medicaldocuments-by-profile.html',
  styleUrl: './report-medicaldocuments-by-profile.css',
})
export class ReportMedicalDocumentsByProfile implements OnInit {
  public chartType = 'bar' as const;

  public chartData: ChartData<'bar'> = { labels: [], datasets: [{ data: [] }] };

  public chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: { font: { family: 'Nunito Sans, Segoe UI, sans-serif', weight: 'bold' } },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Usuario',
          font: { family: 'Nunito Sans, Segoe UI, sans-serif', weight: 'bold' },
        },
        grid: { display: false },
        ticks: { font: { family: 'Nunito Sans, Segoe UI, sans-serif' } },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Cantidad de documentos médicos',
          font: { family: 'Nunito Sans, Segoe UI, sans-serif', weight: 'bold' },
        },
        grid: { color: '#f3eff1' },
        ticks: { precision: 0, font: { family: 'Nunito Sans, Segoe UI, sans-serif' } },
      },
    },
  };

  private colorPrincipal = '#b73550';

  constructor(
    private mdS: Medicaldocumentsservice,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.obtenerReporte();
  }

  obtenerReporte(): void {
    this.mdS.getMedicalDocument().subscribe({
      next: (data: MedicaldocumentsDTO[]) => {
        const conteo = new Map<string, number>();

        data.forEach((d) => {
          const usuario =
            (d as unknown as { userName?: string; username?: string }).userName?.trim() ||
            (d as unknown as { userName?: string; username?: string }).username?.trim() ||
            `Usuario ${d.idHealthProfile}`;
          conteo.set(usuario, (conteo.get(usuario) ?? 0) + 1);
        });

        const filas = [...conteo.entries()].sort((a, b) => b[1] - a[1]);

        this.chartData = {
          labels: filas.map((f) => f[0]),
          datasets: [
            {
              label: 'Cantidad de documentos médicos por usuario',
              data: filas.map((f) => f[1]),
              backgroundColor: this.colorPrincipal,
              borderRadius: 8,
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

'use client';

import { useRef } from 'react';
import { InlineMath } from 'react-katex';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import type { ChartData, ChartOptions } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';

import { useTheme } from '@/app/components/ThemeProvider';
import { ChargesResults } from './calculsCharges';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
  ChartDataLabels
);

interface ResultatsChargesPoutreProps {
  results: ChargesResults | null;
}

export default function ResultatsChargesPoutre({
  results,
}: ResultatsChargesPoutreProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const handleDownloadPdf = async () => {
    if (!printRef.current || !results) return;

    try {
      const darkActive = document.documentElement.classList.contains('dark');
      const dataUrl = await toPng(printRef.current, {
        pixelRatio: 4,
        backgroundColor: darkActive ? '#0f172a' : '#ffffff',
      });

      const imgProps = new jsPDF().getImageProperties(dataUrl);
      const pdfWidth = 210; // Largeur A4 en mm
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      const pdf = new jsPDF('p', 'mm', [pdfWidth, pdfHeight]);
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`Note_de_calcul_Charges_Poutre.pdf`);
    } catch (err) {
      console.error(err);
    }
  };

  const textColor = isDark ? '#cbd5e1' : '#334155';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)';

  const maxLoad = results
    ? Math.max(results.Gpoutre, results.Gdalle, results.Gmur, results.Q, 1)
    : 1;

  const chartData: ChartData<'bar'> = {
    labels: ['G_poutre', 'G_dalle', 'G_mur', 'Q_exp'],
    datasets: [
      {
        label: 'Charges (kN/ml)',
        data: results
          ? [results.Gpoutre, results.Gdalle, results.Gmur, results.Q]
          : [0, 0, 0, 0],
        backgroundColor: [
          'rgba(37, 99, 235, 0.85)',
          'rgba(59, 130, 246, 0.75)',
          'rgba(99, 102, 241, 0.8)',
          'rgba(16, 185, 129, 0.85)',
        ],
        borderColor: ['#2563eb', '#3b82f6', '#6366f1', '#10b981'],
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${Number(ctx.parsed.y).toFixed(2)} kN/ml`,
        },
      },
      datalabels: {
        display: true,
        anchor: 'end',
        align: 'top',
        color: textColor,
        font: {
          weight: 'bold',
          size: 11,
        },
        formatter: (value: number) => `${value.toFixed(2)}`,
      },
    },
    scales: {
      x: {
        ticks: {
          color: textColor,
          font: { size: 11, weight: 'bold' },
        },
        grid: {
          display: false,
        },
      },
      y: {
        beginAtZero: true,
        suggestedMax: maxLoad * 1.2,
        title: {
          display: true,
          text: 'kN/ml',
          color: textColor,
          font: { size: 11 },
        },
        ticks: {
          color: textColor,
        },
        grid: {
          color: gridColor,
        },
      },
    },
  };

  return (
    <div className="flex flex-col items-center w-full min-w-0 lg:h-full bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-md mt-10 lg:mt-0 transition-colors duration-300">
      {/* Contenu */}
      <div
        ref={printRef}
        className="flex flex-col items-center bg-slate-100 dark:bg-slate-900 space-y-3 w-full min-w-0 rounded-md p-6 transition-colors duration-300"
      >
        {results ? (
          <>
            {/* Titre Principal */}
            <div className="w-full text-center border-b border-slate-300 dark:border-slate-700 pb-4 mb-6 text-slate-900 dark:text-slate-100 overflow-x-auto">
              <InlineMath
                math={`\\large \\textbf{Note de calcul - Charges}`}
              />
            </div>

            {/* I. Géométrie & Type de dalle */}
            <section className="w-full min-w-0">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{I. Géométrie \\& Dalle}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 px-3 rounded space-y-1 text-slate-900 dark:text-slate-100 overflow-x-auto">
                <InlineMath
                  math={`b = ${results.largeur}~\\text{cm ; } h = ${results.hauteur}~\\text{cm ; } L = ${results.longueur}~\\text{m}`}
                />
                <InlineMath
                  math={`L_{ch} = ${results.largeurChargement}~\\text{m ; } \\gamma_b = ${results.gammaBeton}~\\text{kN/m}^3`}
                />
                <InlineMath
                  math={
                    results.epaisseurDalle !== undefined
                      ? `\\text{${results.typeDalle}}~(e = ${results.epaisseurDalle}~\\text{cm}) \\Rightarrow g_{dalle} = ${results.gDalle}~\\text{kN/m}^2`
                      : `\\text{${results.typeDalle}} \\Rightarrow g_{dalle} = ${results.gDalle}~\\text{kN/m}^2`
                  }
                />
              </div>
            </section>

            {/* II. Descente de charges sur la poutre */}
            <section className="w-full min-w-0">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{II. Descente de charges (kN/ml)}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 px-3 rounded space-y-1 text-slate-900 dark:text-slate-100 overflow-x-auto">
                <InlineMath
                  math={`G_{poutre} = b \\times h \\times \\gamma_b = ${results.Gpoutre}~\\text{kN/ml}`}
                />
                <InlineMath
                  math={`G_{dalle} = (g_{dalle} + g_{rev}) \\times L_{ch} = ${results.Gdalle}~\\text{kN/ml}`}
                />
                <InlineMath math={`G_{mur} = ${results.Gmur}~\\text{kN/ml}`} />
                <div className="w-3/4 border-t border-slate-200 dark:border-slate-800 my-1.5" />
                <InlineMath
                  math={`\\textbf{G} = G_{poutre} + G_{dalle} + G_{mur} = \\textbf{${results.G}}~\\text{kN/ml}`}
                />
                <InlineMath
                  math={`\\textbf{Q} = q_{exp} \\times L_{ch} = \\textbf{${results.Q}}~\\text{kN/ml}`}
                />
              </div>
            </section>

            {/* III. Répartition des charges (Graphique) */}
            <section className="w-full min-w-0">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{III. Répartition des charges (kN/ml)}`} />
              </div>
              <div className="bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 p-4 rounded overflow-hidden">
                <div className="relative h-[210px] w-full">
                  <Bar data={chartData} options={chartOptions} />
                </div>
              </div>
            </section>

            {/* IV. Combinaisons de charges */}
            <section className="w-full min-w-0">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{IV. Combinaisons de charges (ELU / ELS)}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 px-3 rounded space-y-1 text-slate-900 dark:text-slate-100 overflow-x-auto">
                <InlineMath
                  math={`q_u = 1.35\\,G + 1.5\\,Q = ${results.qu}~\\text{kN/ml}`}
                />
                <InlineMath
                  math={`q_{ser} = G + Q = ${results.qser}~\\text{kN/ml}`}
                />
              </div>
            </section>

            {/* V. Moments isostatiques & Efforts tranchants */}
            <section className="w-full min-w-0">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{V. Moments isostatiques \\& Efforts tranchants}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 px-3 rounded space-y-1.5 text-slate-900 dark:text-slate-100 overflow-x-auto">
                <InlineMath
                  math={`M_{0,u} = \\frac{q_u \\cdot L^2}{8} = ${results.M0u}~\\text{kN}\\cdot\\text{m}`}
                />
                <InlineMath
                  math={`M_{0,ser} = \\frac{q_{ser} \\cdot L^2}{8} = ${results.M0ser}~\\text{kN}\\cdot\\text{m}`}
                />
                <InlineMath
                  math={`V_{0,u} = \\frac{q_u \\cdot L}{2} = ${results.V0u}~\\text{kN}`}
                />
                <InlineMath
                  math={`V_{0,ser} = \\frac{q_{ser} \\cdot L}{2} = ${results.V0ser}~\\text{kN}`}
                />
              </div>
            </section>

            {/* Footer */}
            <div className="w-full text-right text-[10px] text-slate-500 dark:text-slate-400 italic mt-4">
              Généré le {new Date().toLocaleDateString('fr-FR')}
            </div>
          </>
        ) : (
          <p className="text-center text-slate-500 dark:text-slate-400">
            Remplissez le formulaire et cliquez sur calculer.
          </p>
        )}
      </div>

      {results && (
        <div className="flex">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-md transition-all cursor-pointer font-semibold mb-6 shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z"
                clipRule="evenodd"
              />
            </svg>
            Exporter en PDF
          </button>
        </div>
      )}
    </div>
  );
}

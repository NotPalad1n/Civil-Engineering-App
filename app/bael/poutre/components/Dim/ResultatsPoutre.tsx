"use client";

import { useRef } from 'react';
import { InlineMath } from 'react-katex';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

import { BaseResults } from './calculs';

interface ResultatsPoutreProps {
  results: BaseResults | null;
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export default function ResultatsPoutre({ results }: ResultatsPoutreProps) {
  const printRef = useRef<HTMLDivElement>(null);

  let nextSectionIndex = 3; // I, II, III are always Dimensions, Sollicitations, Matériaux
  const eluSectionNum = results?.modes.elu ? ROMAN_NUMERALS[nextSectionIndex++] : null;
  const elsSectionNum = results?.modes.els ? ROMAN_NUMERALS[nextSectionIndex++] : null;
  const shearSectionNum = results?.modes.effortTranchant ? ROMAN_NUMERALS[nextSectionIndex++] : null;
  const repartitionSectionNum =
    results?.modes.effortTranchant && (results.cadresResults || results.warning)
      ? ROMAN_NUMERALS[nextSectionIndex++]
      : null;

  const handleDownloadPdf = async () => {
    if (!printRef.current || !results) return;

    try {
      const isDark = document.documentElement.classList.contains('dark');
      const dataUrl = await toPng(printRef.current, { 
        pixelRatio: 4,
        backgroundColor: isDark ? '#0f172a' : '#ffffff' 
      });

      const imgProps = new jsPDF().getImageProperties(dataUrl);
      const pdfWidth = 210; // Largeur A4 en mm
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // On crée un PDF avec une hauteur PERSONNALISÉE [largeur, hauteur]
      const pdf = new jsPDF('p', 'mm', [pdfWidth, pdfHeight]);
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      // pdf.save(`Note_de_calcul_Poutre_${results.largeur}x${results.hauteur}.pdf`);
      pdf.save(`Note_de_calcul_Poutre.pdf`);

    } catch (err) {
      console.error(err);
    }

  };
  
  return (
    <div className="flex flex-col items-center w-full lg:h-full bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-md mt-10 lg:mt-0 transition-colors duration-300">

      {/* Contenu */}
      <div 
        ref={printRef}
        className="flex flex-col items-center bg-slate-100 dark:bg-slate-900 space-y-3 w-full rounded-md p-6 transition-colors duration-300"
      >
        {results ? (
        <>

          {/* Titre Principal */}
          <div className="w-full text-center border-b border-slate-300 dark:border-slate-700 pb-4 mb-6 text-slate-900 dark:text-slate-100">
            <InlineMath math={`\\large \\textbf{Note de calcul - Poutre}`} />
          </div>

          {/* I. Dimensions */}
          <section className="w-full">
            <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
              <InlineMath math={`\\text{I. Dimensions}`} />
            </div>
            <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
              <InlineMath math={`b = ${results.largeur}~\\text{cm ; } h = ${results.h}~\\text{cm}`} />
            </div>
          </section>

          {/* II. Sollicitations */}
          <section className="w-full">
            <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
              <InlineMath math={`\\text{II. Sollicitations}`} />
            </div>
            <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
              {results.modes.elu && results.modes.els && (
                <InlineMath math={`M_{u} = ${results.Mu}~\\text{kN m ; } M_{ser} = ${results.Mser}~\\text{kN m}`} />
              )}
              {results.modes.elu && !results.modes.els && (
                <InlineMath math={`M_{u} = ${results.Mu}~\\text{kN m}`} />
              )}
              {!results.modes.elu && results.modes.els && (
                <InlineMath math={`M_{ser} = ${results.Mser}~\\text{kN m}`} />
              )}
              {results.modes.effortTranchant && (
                <InlineMath math={`V_{u} = ${results.Vu}~\\text{kN}`} />
              )}
            </div>
          </section>

          {/* III. Matériaux */}
          <section className="w-full">
            <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
              <InlineMath math={`\\text{III. Matériaux}`} />
            </div>
            <div className="text-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
              <InlineMath math={`f_{c28} = ${results.fc28}~\\text{MPa ; } f_{e} = ${results.fe}~\\text{MPa}`} />
            </div>
          </section>

          {/* Résultats à l’ELU */}
          {results.modes.elu && eluSectionNum && (
            <section className="w-full">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{${eluSectionNum}. Résultats à l’ELU}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
                <InlineMath math={`A_{st} = ${results.Ast}~\\text{cm}^2`} />
                <InlineMath math={`A_{sc} = ${results.Asc}~\\text{cm}^2`} />
              </div>
            </section>
          )}
          
          {/* Résultats à l’ELS */}
          {results.modes.els && elsSectionNum && (
            <section className="w-full">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{${elsSectionNum}. Résultats à l’ELS}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
                <InlineMath math={`A_{st} = ${results.Asts}~\\text{cm}^2`} />
                <InlineMath math={`A_{sc} = ${results.Ascs}~\\text{cm}^2`} />
              </div>
            </section>
          )}

          {/* Résultats de l’Effort tranchant */}
          {results.modes.effortTranchant && shearSectionNum && (
            <section className="w-full">
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{${shearSectionNum}. Résultats de l’Effort tranchant}`} />
              </div>
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-3 rounded text-slate-900 dark:text-slate-100">
                <InlineMath math={`\\text{fissurations : ${results.fissuration}}`} />
                <InlineMath math={`S_t = ${results.St}~\\text{cm}`} />
                <InlineMath math={`S_{t\\max} = ${results.Stmax}~\\text{cm}`} />
              </div>
            </section>
          )}

          {/* Répartition des armatures transversales */}
          {/* On n'affiche la section que si effortTranchant est sélectionné, cadresResults existe ET qu'il n'y a pas de warning */}
          {results.modes.effortTranchant && results.cadresResults && !results.warning && repartitionSectionNum && (
            <section className="w-full">
              {/* Titre avec bordure bleue à gauche */}
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{${repartitionSectionNum}. Répartition des armatures}`} />
              </div>

              {/* Bloc de résultats à fond gris */}
              <div className="flex flex-col items-center bg-white dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800/80 py-4 rounded-lg space-y-3 text-slate-900 dark:text-slate-100">
                
                {/* 1. Diamètre des armatures */}
                <InlineMath math={`\\text{Diamètre retenu : } \\phi_t = ${results.cadresResults.phiT} \\text{ mm}`} />

                {/* 2. Position du premier cadre */}
                <InlineMath 
                  math={`\\text{Premier cadre à } ${results.cadresResults.distFirst} \\text{ cm du nu}`} 
                />

                {/* 3. Logique de répartition (Constant vs Caquot) */}
                {results.cadresResults.method === "Constant" ? (
                  <InlineMath 
                    math={`\\text{Espacement constant de } ${results.cadresResults.distOthers} \\text{ cm}`} 
                  />
                ) : (
                  <div className="flex flex-col items-center space-y-1">
                    <InlineMath math={`\\text{Répartition : Série de Caquot}`} />
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                      (7, 8, 9, 10, 11, 13, 16, 20, 25, 35, 40)
                    </span>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Affichage de l'alerte de dimensionnement si elle existe */}
          {results.modes.effortTranchant && results.warning && repartitionSectionNum && (
            <section className="w-full">

              {/* Titre avec bordure bleue à gauche */}
              <div className="text-left text-slate-800 dark:text-slate-200 font-bold mb-2 border-l-4 border-blue-600 dark:border-blue-500 pl-2">
                <InlineMath math={`\\text{${repartitionSectionNum}. Répartition des armatures}`} />
              </div>

              <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/60 border-l-4 border-red-600 dark:border-red-500 rounded-r-lg shadow-sm">
                {/* Icône d'alerte */}
                <div className="mt-0.5">
                  <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                
                <div className="flex flex-col">
                  <p className="text-red-800 dark:text-red-200 font-bold text-sm">Alerte de dimensionnement</p>
                  
                  {/* Phrase de l'erreur avec LaTeX uniquement sur le symbole */}
                  <p className="text-red-700 dark:text-red-300 text-sm italic">
                    Section insuffisante : <InlineMath math="\tau_u" /> ({results.warning.tauU} MPa) 
                    dépasse la limite de {results.warning.limit} MPa.
                  </p>
                </div>
              </div>

            </section>
          )}

          {/* Footer */}
          <div className="w-full text-right text-[10px] text-slate-500 dark:text-slate-400 italic mt-4">
            Généré le {new Date().toLocaleDateString('fr-FR')}
          </div>

        </>
      ) : (
        <p className="text-center text-slate-500 dark:text-slate-400">Remplissez le formulaire et cliquez sur calculer.</p>
      )}

      </div>

      {results && (
        <div className="flex">
          <button
            onClick={handleDownloadPdf}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-md transition-all cursor-pointer font-semibold mb-6 shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
            </svg>
            Exporter en PDF
          </button>
        </div>
      )}
      
    </div>
  );
}

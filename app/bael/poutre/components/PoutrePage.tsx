'use client';
import { useState } from 'react';

import FormPoutre from './Dim/FormPoutre';
import { calculerPreDimResultats, PreDimFormData, PreDimResults } from './PreDim/calculsPreDim';
import ResultatsPreDimPoutre from './PreDim/ResultatsPreDimPoutre'

import FormPreDimPoutre from './PreDim/FormPreDimPoutre';
import { calculerBaseResultats, FormData, BaseResults, CalculationModes } from './Dim/calculs';
import ResultatsPoutre from './Dim/ResultatsPoutre';

import FormChargesPoutre from './Charges/FormChargesPoutre';
import ResultatsChargesPoutre from './Charges/ResultatsChargesPoutre';
import {
  calculerChargesResultats,
  ChargesFormData,
  ChargesResults,
  TypeDalle,
} from './Charges/calculsCharges';

import FormFerr from '../../Ferr/FormFerr';
import ResultatsFerr from '../../Ferr/ResultatsFerr';
import { calculerFerrResultats, FerrFormData, FerrResults } from '../../Ferr/calculsFerr';

import { motion, AnimatePresence } from "framer-motion";

import ErrorToast from '@/app/components/ErrorToast';

export default function PoutrePage() {

  const [activeTab, setActiveTab] = useState<'predim' | 'charges' | 'dim' | 'ferr'>('predim');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string | null>(null);

  //
  // Pre-dimensionnement
  //

  const [preDimFormData, setPreDimFormData] = useState<Record<string, string>>({
    longueur: '',
    forme: 'Isolée',
    chargement: 'CC',
  });

  const [preDimResults, setPreDimResults] = useState<(PreDimResults) | null>(null);

  const handlePreDimChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setPreDimFormData({ ...preDimFormData, [name]: value });
    setErrorMessage(null);
    setErrorTitle(null);
    setPreDimResults(null);
  };

  const validatePreDim = () => {
    const requiredFields = [
      'longueur',
    ];
    for (const key of requiredFields) {
      const value = preDimFormData[key];
      if (!value || value.trim() === '' || isNaN(Number(value))) {
        setErrorTitle('Erreur de saisie');
        setErrorMessage('Tous les champs doivent être remplis avec des nombres valides.');
        return false;
      }
    }
    return true;
  };

  const handlePreDimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePreDim()) return;

    const data: PreDimFormData = {
      longueur: Number(preDimFormData.longueur),
      forme: preDimFormData.forme,
      chargement: preDimFormData.chargement,
    };

    const base = calculerPreDimResultats(data);

    setPreDimResults(base);
  };

  //
  // Charges & Moment Isostatique
  //

  const [chargesFormData, setChargesFormData] = useState<Record<string, string>>({
    largeur: '',
    hauteur: '',
    longueur: '',
    largeurChargement: '',
    gammaBeton: '25',
    typeDalle: 'Dalle pleine',
    epaisseurDalle: '',
    poidsProprePerso: '',
    gRev: '',
    gMur: '0',
    qExp: '',
  });

  const [chargesResults, setChargesResults] = useState<ChargesResults | null>(null);

  const handleChargesChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setChargesFormData({ ...chargesFormData, [name]: value });
    setErrorTitle(null);
    setErrorMessage(null);
    setChargesResults(null);
  };

  const validateCharges = () => {
    const typeDalle = chargesFormData.typeDalle as TypeDalle;
    const requiredFields = [
      'largeur',
      'hauteur',
      'longueur',
      'largeurChargement',
      'gammaBeton',
      'gRev',
      'gMur',
      'qExp',
    ];

    if (typeDalle === 'Dalle pleine') {
      requiredFields.push('epaisseurDalle');
    } else if (typeDalle === 'Personnalisé') {
      requiredFields.push('poidsProprePerso');
    }

    for (const key of requiredFields) {
      const value = chargesFormData[key];
      if (!value || value.trim() === '' || isNaN(Number(value))) {
        setErrorTitle('Erreur de saisie');
        setErrorMessage('Tous les champs doivent être remplis avec des nombres valides.');
        return false;
      }
      if (Number(value) < 0) {
        setErrorTitle('Erreur de saisie');
        setErrorMessage('Les valeurs saisies ne peuvent pas être négatives.');
        return false;
      }
    }

    if (
      Number(chargesFormData.largeur) <= 0 ||
      Number(chargesFormData.hauteur) <= 0 ||
      Number(chargesFormData.longueur) <= 0 ||
      Number(chargesFormData.gammaBeton) <= 0
    ) {
      setErrorTitle('Erreur de saisie');
      setErrorMessage('Les dimensions (b, h, L) et le poids volumique (γb) doivent être strictement positifs.');
      return false;
    }

    return true;
  };

  const handleChargesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCharges()) return;

    const typeDalle = chargesFormData.typeDalle as TypeDalle;
    const data: ChargesFormData = {
      largeur: Number(chargesFormData.largeur),
      hauteur: Number(chargesFormData.hauteur),
      longueur: Number(chargesFormData.longueur),
      largeurChargement: Number(chargesFormData.largeurChargement),
      gammaBeton: Number(chargesFormData.gammaBeton),
      typeDalle,
      ...(typeDalle === 'Dalle pleine'
        ? { epaisseurDalle: Number(chargesFormData.epaisseurDalle) }
        : {}),
      ...(typeDalle === 'Personnalisé'
        ? { poidsProprePerso: Number(chargesFormData.poidsProprePerso) }
        : {}),
      gRev: Number(chargesFormData.gRev),
      gMur: Number(chargesFormData.gMur),
      qExp: Number(chargesFormData.qExp),
    };

    const base = calculerChargesResultats(data);
    setChargesResults(base);
  };

  //
  // Dimentionnement
  //

  const [selectedModes, setSelectedModes] = useState<CalculationModes>({
    elu: false,
    els: false,
    effortTranchant: false,
  });

  const [formData, setFormData] = useState<Record<string, string>>({
    largeur: '',
    hauteur: '',
    fissuration: 'peu nuisible',
    Mu: '',
    Mser: '',
    Vu: '',
    fc28: '',
    fe: '500',
  });

  const [results, setResults] = useState<(BaseResults) | null>(null);

  const handleModeToggle = (mode: keyof CalculationModes) => {
    setSelectedModes((prev) => ({ ...prev, [mode]: !prev[mode] }));
    setErrorTitle(null);
    setErrorMessage(null);
    setResults(null);
  };

  const handleToggleAllModes = () => {
    const allSelected = selectedModes.elu && selectedModes.els && selectedModes.effortTranchant;
    setSelectedModes({
      elu: !allSelected,
      els: !allSelected,
      effortTranchant: !allSelected,
    });
    setErrorTitle(null);
    setErrorMessage(null);
    setResults(null);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrorTitle(null);
    setErrorMessage(null);
    setResults(null);
  };

  const validate = () => {
    if (!selectedModes.elu && !selectedModes.els && !selectedModes.effortTranchant) {
      setErrorTitle('Mode de calcul requis');
      setErrorMessage('Veuillez sélectionner au moins un mode de calcul (ELU, ELS ou Effort tranchant).');
      return false;
    }

    const requiredFields = ['largeur', 'hauteur', 'fc28', 'fe'];
    if (selectedModes.elu) requiredFields.push('Mu');
    if (selectedModes.els) requiredFields.push('Mser');
    if (selectedModes.effortTranchant) requiredFields.push('Vu');

    for (const key of requiredFields) {
      const value = formData[key];
      if (!value || value.trim() === '' || isNaN(Number(value))) {
        setErrorTitle('Erreur de saisie');
        setErrorMessage('Tous les champs doivent être remplis avec des nombres valides.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data: FormData = {
      largeur: Number(formData.largeur),
      hauteur: Number(formData.hauteur),
      modes: { ...selectedModes },
      fc28: Number(formData.fc28),
      fe: Number(formData.fe),
      ...(selectedModes.elu ? { Mu: Number(formData.Mu) } : {}),
      ...(selectedModes.els ? { Mser: Number(formData.Mser) } : {}),
      ...(selectedModes.effortTranchant
        ? { Vu: Number(formData.Vu), fissuration: formData.fissuration }
        : {}),
    };

    const base = calculerBaseResultats(data);

    setResults(base);
  };

  //
  // Ferraillage
  //

  const [ferrFormData, setFerrFormData] = useState<Record<string, string>>({
    As: '',
  });

  const [elements, setElements] = useState([
    { id: '0', nombre: '', diametre: '' },
  ]);

  const [ferrResults, setFerrResults] = useState<(FerrResults) | null>(null);

  const handleFerrChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFerrFormData({ ...ferrFormData, [name]: value });
    setErrorTitle(null);
    setErrorMessage(null);
    setFerrResults(null);
  };

  const handleElementsChange = (updated: typeof elements) => {
    setElements(updated);
    setErrorMessage(null);
    setFerrResults(null);
  };

  const validateFerr = () => {
    const requiredFields = [
      'As',
    ];
    for (const key of requiredFields) {
      const value = ferrFormData[key];
      if (!value || value.trim() === '' || isNaN(Number(value))) {
        setErrorTitle('Erreur de saisie');
        setErrorMessage('Tous les champs doivent être remplis avec des nombres valides.');
        return false;
      }
    }
    return true;
  };

  const handleFerrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFerr()) return;

    const data: FerrFormData = {
      As: Number(ferrFormData.As),
      elements,
    };

    const base = calculerFerrResultats(data);

    setFerrResults(base);
  };

  //
  // UI
  //

  return (
    <main className="max-w-6xl mx-auto px-4 py-10 mb-10 transition-colors duration-300">
      <h1 className="text-3xl md:text-4xl font-bold mb-10 text-center text-slate-900 dark:text-slate-50 tracking-tight transition-colors duration-300">
        Calcul Béton Armé - Poutre (BAEL 91 mod 99)
      </h1>

      <div className="flex flex-col lg:flex-row lg:space-x-10">
        
        <div className='w-full lg:w-1/2 min-w-0'>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 justify-center mb-10">

            <button
              onClick={() => {
                setActiveTab('predim');
                setErrorTitle(null);
                setErrorMessage(null);
              }}
              className={`px-2 py-2 rounded font-semibold cursor-pointer text-xs text-center transition-all duration-200
              ${activeTab === 'predim' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              Pré-dimensionnement
            </button>

            <button
              onClick={() => {
                setActiveTab('charges');
                setErrorTitle(null);
                setErrorMessage(null);
              }}
              className={`px-2 py-2 rounded font-semibold cursor-pointer text-xs text-center transition-all duration-200
              ${activeTab === 'charges' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              Charges
            </button>

            <button
              onClick={() => {
                setActiveTab('dim');
                setErrorTitle(null);
                setErrorMessage(null);
              }}
              className={`px-2 py-2 rounded font-semibold cursor-pointer text-xs text-center transition-all duration-200
              ${activeTab === 'dim' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              Dimensionnement
            </button>

            <button
              onClick={() => {
                setActiveTab('ferr');
                setErrorTitle(null);
                setErrorMessage(null);
              }}
              className={`px-2 py-2 rounded font-semibold cursor-pointer text-xs text-center transition-all duration-200
              ${activeTab === 'ferr' ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              Ferraillage
            </button>

          </div>

          {activeTab === 'dim' && (
            <FormPoutre
              formData={formData}
              selectedModes={selectedModes}
              onModeToggle={handleModeToggle}
              onToggleAllModes={handleToggleAllModes}
              onChange={handleChange}
              onSubmit={handleSubmit}
            />
          )}

          {activeTab === 'predim' && (
            <FormPreDimPoutre
              formData={preDimFormData}
              onChange={handlePreDimChange}
              onSubmit={handlePreDimSubmit}
            />
          )}

          {activeTab === 'charges' && (
            <FormChargesPoutre
              formData={chargesFormData}
              onChange={handleChargesChange}
              onSubmit={handleChargesSubmit}
            />
          )}

          {activeTab === 'ferr' && (
            <FormFerr
              formData={ferrFormData}
              onChange={handleFerrChange}
              onSubmit={handleFerrSubmit}
              errorMessage={errorMessage}
              elements={elements}
              setElements={handleElementsChange}
            />
          )}

          <ErrorToast 
            message={errorMessage} 
            onClose={() => setErrorMessage(null)} 
            title={errorTitle}
          />

        </div>

        <div className="hidden lg:block w-px shrink-0 bg-slate-200 dark:bg-slate-800 transition-colors duration-300"></div>

        {activeTab === 'dim' && (

          <div className='w-full lg:w-1/2 min-w-0 flex flex-col'>
            
            <div className='w-full min-h-full'>
              <ResultatsPoutre results={results} />
            </div>

            <AnimatePresence>
              {results && !results.warning && (results.modes.elu || results.modes.els) && (
                <motion.div 
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 shadow-2xl border border-blue-100 dark:border-slate-800 rounded-2xl p-4 lg:space-x-6 z-50 flex items-center justify-between lg:min-w-[500px] flex-col lg:flex-row text-center lg:text-left space-y-2 lg:space-y-0 transition-colors duration-300"

                >
                  {/* Résumé des sections calculées */}
                  <div className="flex flex-col">
                    <span className="font-bold text-blue-600 dark:text-blue-400 block text-sm">Calcul terminé !</span>
                    <div className="flex space-x-4 text-[11px]">
                      {results.modes.elu && (
                        <p className="text-slate-500 dark:text-slate-400">ELU: <span className="font-semibold text-slate-700 dark:text-slate-200">{results.Ast} / {results.Asc} cm²</span></p>
                      )}
                      {results.modes.elu && results.modes.els && (
                        <div className="hidden lg:block w-px bg-slate-200 dark:bg-slate-800"></div>
                      )}
                      {results.modes.els && (
                        <p className="text-slate-500 dark:text-slate-400">ELS: <span className="font-semibold text-slate-700 dark:text-slate-200">{results.Asts} / {results.Ascs} cm²</span></p>
                      )}
                    </div>
                  </div>

                  {/* Action de transfert */}
                  <button 
                    onClick={() => {
                      setActiveTab?.('ferr');
                      // Optionnel : Scroller vers le haut pour voir l'onglet
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors min-w-[233px] cursor-pointer shadow-sm"
                  >
                    Configurer le ferraillage
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          
          </div>

        )}
        

        {activeTab === 'predim' && (

          <div className='w-full lg:w-1/2 min-w-0 flex flex-col'>

            <div className='w-full min-h-full'>
              <ResultatsPreDimPoutre results={preDimResults}/>
            </div>

            <AnimatePresence>
              {preDimResults && (
                <motion.div 

                /* Animation d'entrée : part de 50px vers le bas et invisible */
                initial={{ y: 50, opacity: 0 }}
                /* Animation d'état actif : revient à sa place et devient visible */
                animate={{ y: 0, opacity: 1 }}
                /* Animation de sortie : repart vers le bas quand results disparait */
                exit={{ y: 50, opacity: 0 }}
                /* Réglage de la fluidité (type "ressort" pour un côté pro) */
                transition={{ type: "spring", stiffness: 300, damping: 30 }}

                className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 shadow-2xl border border-blue-100 dark:border-slate-800 rounded-2xl p-4 lg:space-x-6 z-50 flex items-center justify-between lg:min-w-[500px] flex-col lg:flex-row text-center lg:text-left space-y-2 lg:space-y-0 transition-colors duration-300"
                >
                  {/* Texte informatif */}
                  <div className="text-sm">
                    <span className="font-bold text-blue-600 dark:text-blue-400 block">Calcul terminé !</span>
                    <p className="text-slate-500 dark:text-slate-400">
                      Section suggérée : <span className="font-semibold text-slate-700 dark:text-slate-200">{preDimResults.b} × {preDimResults.h} cm</span>
                    </p>
                  </div>

                  {/* Boutons d'action avec logique de transfert */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button 
                      onClick={() => {
                        setChargesFormData((prev) => ({
                          ...prev,
                          largeur: preDimResults?.b?.toString() ?? '',
                          hauteur: preDimResults?.h?.toString() ?? '',
                          longueur: preDimFormData.longueur ?? '',
                        }));
                        setChargesResults(null);
                        setFormData((prev) => ({
                          ...prev,
                          largeur: preDimResults?.b?.toString() ?? '',
                          hauteur: preDimResults?.h?.toString() ?? '',
                        }));
                        setActiveTab('charges');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-blue-600 text-white px-5 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors cursor-pointer shadow-sm"
                    >
                      Calculer les charges
                    </button>
                    <button 
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          largeur: preDimResults?.b?.toString() ?? '',
                          hauteur: preDimResults?.h?.toString() ?? '',
                        }));
                        setResults(null);
                        setActiveTab('dim');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-md font-medium transition-colors cursor-pointer"
                    >
                      Dimensionner
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        )}

        {activeTab === 'charges' && (

          <div className='w-full lg:w-1/2 min-w-0 flex flex-col'>

            <div className='w-full min-h-full'>
              <ResultatsChargesPoutre results={chargesResults} />
            </div>

            <AnimatePresence>
              {chargesResults && (
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 50, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-900 shadow-2xl border border-blue-100 dark:border-slate-800 rounded-2xl p-4 lg:space-x-6 z-50 flex items-center justify-between lg:min-w-[540px] flex-col lg:flex-row text-center lg:text-left space-y-2 lg:space-y-0 transition-colors duration-300"
                >
                  {/* Résumé des moments isostatiques calculés */}
                  <div className="flex flex-col">
                    <span className="font-bold text-blue-600 dark:text-blue-400 block text-sm">Calcul terminé !</span>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-x-3 gap-y-0.5 text-[11px]">
                      <p className="text-slate-500 dark:text-slate-400">
                        M<sub>0,u</sub>: <span className="font-semibold text-slate-700 dark:text-slate-200">{chargesResults.M0u} kN·m</span>
                      </p>
                      <div className="hidden lg:block w-px bg-slate-200 dark:bg-slate-800"></div>
                      <p className="text-slate-500 dark:text-slate-400">
                        M<sub>0,ser</sub>: <span className="font-semibold text-slate-700 dark:text-slate-200">{chargesResults.M0ser} kN·m</span>
                      </p>
                      <div className="hidden lg:block w-px bg-slate-200 dark:bg-slate-800"></div>
                      <p className="text-slate-500 dark:text-slate-400">
                        V<sub>0,u</sub>: <span className="font-semibold text-slate-700 dark:text-slate-200">{chargesResults.V0u} kN</span>
                      </p>
                    </div>
                  </div>

                  {/* Action de transfert vers le dimensionnement */}
                  <button
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        largeur: chargesResults.largeur.toString(),
                        hauteur: chargesResults.hauteur.toString(),
                        Mu: chargesResults.M0u.toString(),
                        Mser: chargesResults.M0ser.toString(),
                        Vu: chargesResults.V0u.toString(),
                      }));
                      setSelectedModes({
                        elu: true,
                        els: true,
                        effortTranchant: true,
                      });
                      setResults(null);
                      setActiveTab('dim');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors min-w-[220px] cursor-pointer shadow-sm"
                  >
                    Dimensionner la section
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        )}

        {activeTab === 'ferr' && (
          <div className='w-full lg:w-1/2 min-w-0 min-h-full'>
            <ResultatsFerr results={ferrResults} />
          </div>
        )}

      </div>
    </main>
  );
}
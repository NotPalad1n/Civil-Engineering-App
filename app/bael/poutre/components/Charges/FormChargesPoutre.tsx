import {
  PARAMETRES_DALLES,
  TYPES_DALLES_LIST,
  TypeDalle,
  calculerPoidsPropreDalle,
} from './calculsCharges';

interface FormChargesPoutreProps {
  formData: Record<string, string>;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function FormChargesPoutre({
  formData,
  onChange,
  onSubmit,
}: FormChargesPoutreProps) {
  const inputClass =
    'w-full border border-slate-300 dark:border-slate-700 rounded px-3 py-2 h-10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-200 appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';
  const selectClass =
    'w-full border border-slate-300 dark:border-slate-700 rounded px-3 py-2 h-10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-200 cursor-pointer';
  const labelClass =
    'block mb-1 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors duration-300';
  const sectionTitleClass =
    'text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 border-b border-slate-200 dark:border-slate-800 pb-1.5';

  const typeDalle = (formData.typeDalle as TypeDalle) || 'Dalle pleine';
  const dalleInfo = PARAMETRES_DALLES[typeDalle];

  const gammaBetonNum = Number(formData.gammaBeton);
  const epaisseurNum = Number(formData.epaisseurDalle);
  const persoNum = Number(formData.poidsProprePerso);

  const hasValidPreview =
    typeDalle === 'Dalle pleine'
      ? formData.epaisseurDalle.trim() !== '' &&
        !isNaN(epaisseurNum) &&
        formData.gammaBeton.trim() !== '' &&
        !isNaN(gammaBetonNum)
      : typeDalle === 'Personnalisé'
      ? formData.poidsProprePerso.trim() !== '' && !isNaN(persoNum)
      : true;

  const gDallePreview = hasValidPreview
    ? calculerPoidsPropreDalle(typeDalle, gammaBetonNum, epaisseurNum, persoNum)
    : null;

  return (
    <form onSubmit={onSubmit} className="flex-1 space-y-5">
      {/* 1. Géométrie de la poutre & chargement */}
      <div className="space-y-4">
        <h2 className={sectionTitleClass}>1. Géométrie de la poutre &amp; chargement</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Largeur b (cm)</label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="largeur"
              placeholder="Ex: 25"
              value={formData.largeur}
              onChange={onChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Hauteur h (cm)</label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="hauteur"
              placeholder="Ex: 50"
              value={formData.hauteur}
              onChange={onChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Portée L (m)</label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="longueur"
              placeholder="Portée entre appuis"
              value={formData.longueur}
              onChange={onChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              Largeur de chargement L<sub>ch</sub> (m)
            </label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="largeurChargement"
              placeholder="Largeur d'influence"
              value={formData.largeurChargement}
              onChange={onChange}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>
            Poids volumique béton armé &gamma;<sub>b</sub> (kN/m&sup3;)
          </label>
          <input
            type="number"
            step="any"
            inputMode="decimal"
            name="gammaBeton"
            placeholder="Standard : 25"
            value={formData.gammaBeton}
            onChange={onChange}
            className={inputClass}
          />
        </div>
      </div>

      {/* 2. Type de dalle & poids propre */}
      <div className="space-y-4">
        <h2 className={sectionTitleClass}>2. Type de dalle &amp; poids propre</h2>

        <div
          className={`grid gap-4 ${
            typeDalle === 'Dalle pleine' || typeDalle === 'Personnalisé'
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1'
          }`}
        >
          <div>
            <label className={labelClass}>Type de dalle</label>
            <select
              name="typeDalle"
              value={formData.typeDalle}
              onChange={onChange}
              className={selectClass}
            >
              {TYPES_DALLES_LIST.map((type) => (
                <option key={type} value={type}>
                  {type}
                  {PARAMETRES_DALLES[type].poidsPropre > 0
                    ? ` (${PARAMETRES_DALLES[type].poidsPropre.toFixed(2)} kN/m²)`
                    : ''}
                </option>
              ))}
            </select>
          </div>

          {typeDalle === 'Dalle pleine' && (
            <div>
              <label className={labelClass}>Épaisseur dalle pleine (cm)</label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                name="epaisseurDalle"
                placeholder="Ex: 15"
                value={formData.epaisseurDalle}
                onChange={onChange}
                className={inputClass}
              />
            </div>
          )}

          {typeDalle === 'Personnalisé' && (
            <div>
              <label className={labelClass}>
                Poids propre personnalisé (kN/m&sup2;)
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                name="poidsProprePerso"
                placeholder="Ex: 3.00"
                value={formData.poidsProprePerso}
                onChange={onChange}
                className={inputClass}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between rounded-md bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-400">
          <span>
            Poids propre retenu{' '}
            <strong className="text-slate-800 dark:text-slate-200">
              g<sub>dalle</sub>
            </strong>{' '}
            <span className="hidden sm:inline">({dalleInfo.description})</span>
          </span>
          <span className="font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap ml-2">
            {gDallePreview !== null ? `${gDallePreview.toFixed(2)} kN/m²` : '—'}
          </span>
        </div>
      </div>

      {/* 3. Charges sur la dalle, mur & exploitation */}
      <div className="space-y-4">
        <h2 className={sectionTitleClass}>3. Charges sur la dalle, mur &amp; exploitation</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Charges permanentes g<sub>rev</sub> (kN/m&sup2;)
            </label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="gRev"
              placeholder="Chape, carrelage, cloisons..."
              value={formData.gRev}
              onChange={onChange}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              Charge linéaire mur g<sub>mur</sub> (kN/ml)
            </label>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              name="gMur"
              placeholder="0 s'il n'y a pas de mur"
              value={formData.gMur}
              onChange={onChange}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>
            Charges d&apos;exploitation q<sub>exp</sub> (kN/m&sup2;)
          </label>
          <input
            type="number"
            step="any"
            inputMode="decimal"
            name="qExp"
            placeholder="Ex: 1.5 (logement), 2.5 (bureau)"
            value={formData.qExp}
            onChange={onChange}
            className={inputClass}
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-md transition font-semibold cursor-pointer shadow-sm"
      >
        Calculer
      </button>
    </form>
  );
}

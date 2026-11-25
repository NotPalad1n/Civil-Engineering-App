import { CalculationModes } from './calculs';

interface FormPoutreProps {
  formData: Record<string, string>;
  selectedModes: CalculationModes;
  onModeToggle: (mode: keyof CalculationModes) => void;
  onToggleAllModes: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function FormPoutre({
  formData,
  selectedModes,
  onModeToggle,
  onToggleAllModes,
  onChange,
  onSubmit,
}: FormPoutreProps) {
  const inputClass = 'w-full border border-slate-300 dark:border-slate-700 rounded px-3 py-2 h-10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-200 appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';
  const selectClass = 'w-full border border-slate-300 dark:border-slate-700 rounded px-3 py-2 h-10 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400 transition-colors duration-200 cursor-pointer';
  const labelClass = 'block mb-1 text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors duration-300';

  const allSelected = selectedModes.elu && selectedModes.els && selectedModes.effortTranchant;
  const hasSelectedMode = selectedModes.elu || selectedModes.els || selectedModes.effortTranchant;

  const modeOptions: { key: keyof CalculationModes; label: string; subtitle: string }[] = [
    { key: 'elu', label: 'ELU', subtitle: 'Moment ultime Mu' },
    { key: 'els', label: 'ELS', subtitle: 'Moment service Mser' },
    { key: 'effortTranchant', label: 'Effort tranchant', subtitle: 'Effort ultime Vu' },
  ];

  return (
    <form onSubmit={onSubmit} className="flex-1 space-y-4">

      {/* Dimensions de la section */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Largeur b (cm)</label>
          <input
            type="number"
            step="any"
            inputMode="decimal"
            name="largeur"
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
            value={formData.hauteur}
            onChange={onChange}
            className={inputClass}
          />
        </div>
      </div>

      {/* Choix des modes de calcul (Checklist) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 transition-colors duration-300">
            Modes de calcul
          </label>
          <button
            type="button"
            onClick={onToggleAllModes}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            {allSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {modeOptions.map((option) => {
            const checked = selectedModes[option.key];
            return (
              <label
                key={option.key}
                className={`flex items-start gap-2.5 p-3 rounded-md border cursor-pointer transition-all duration-200 select-none ${
                  checked
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/40 shadow-xs'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onModeToggle(option.key)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600 shrink-0"
                />
                <div className="leading-tight">
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {option.label}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {option.subtitle}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Champs de sollicitations conditionnels selon les modes cochés */}
      {!hasSelectedMode ? (
        <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3 text-xs text-slate-500 dark:text-slate-400 text-center">
          Sélectionnez au moins un mode de calcul ci-dessus pour afficher les champs de sollicitations correspondants.
        </div>
      ) : (
        <div className="space-y-4">
          {(selectedModes.elu || selectedModes.els) && (
            <div className={`grid gap-4 ${selectedModes.elu && selectedModes.els ? 'grid-cols-2' : 'grid-cols-1'}`}>
              {selectedModes.elu && (
                <div>
                  <label className={labelClass}>
                    Moment ultime M<sub>u</sub> (kN m)
                  </label>
                  <input
                    type="number"
                    step="any"
                    inputMode="decimal"
                    name="Mu"
                    value={formData.Mu}
                    onChange={onChange}
                    className={inputClass}
                  />
                </div>
              )}
              {selectedModes.els && (
                <div>
                  <label className={labelClass}>
                    Moment service M<sub>ser</sub> (kN m)
                  </label>
                  <input
                    type="number"
                    step="any"
                    inputMode="decimal"
                    name="Mser"
                    value={formData.Mser}
                    onChange={onChange}
                    className={inputClass}
                  />
                </div>
              )}
            </div>
          )}

          {selectedModes.effortTranchant && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>
                  Effort ultime V<sub>u</sub> (kN)
                </label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  name="Vu"
                  value={formData.Vu}
                  onChange={onChange}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Type de fissuration</label>
                <select
                  name="fissuration"
                  value={formData.fissuration}
                  onChange={onChange}
                  className={selectClass}
                >
                  <option value="peu nuisible">Peu nuisible</option>
                  <option value="prejudiciable">Préjudiciable</option>
                  <option value="tres prejudiciable">Très préjudiciable</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Matériaux */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>
            Résistance du béton f<sub>c28</sub> (MPa)
          </label>
          <input
            type="number"
            step="any"
            inputMode="decimal"
            name="fc28"
            value={formData.fc28}
            onChange={onChange}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>
            Résistance de l’acier f<sub>e</sub> (MPa)
          </label>
          <select
            name="fe"
            value={formData.fe}
            onChange={onChange}
            className={selectClass}
          >
            <option value="400">400</option>
            <option value="500">500</option>
          </select>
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

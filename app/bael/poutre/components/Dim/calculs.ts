export interface CalculationModes {
  elu: boolean;
  els: boolean;
  effortTranchant: boolean;
}

export interface FormData {
  largeur: number;
  hauteur: number;
  modes: CalculationModes;
  fissuration?: string;
  Mu?: number;
  Mser?: number;
  Vu?: number;
  fc28: number;
  fe: number;
}

export interface CadresResults {
  phiT: number;
  distFirst: number;
  distOthers: number;
  method: "Constant" | "Caquot"; // Type strict pour plus de sécurité
  isMaximized: boolean;
}

export interface Warning {
  tauU: number;
  limit: number;
}

export interface BaseResults {
  modes: CalculationModes;
  Ast?: number;
  Asc?: number;
  Asts?: number;
  Ascs?: number;
  Stmax?: number;
  St?: number;
  phiT?: number;
  cadresResults?: CadresResults;
  warning?: Warning | null;
  largeur: number;
  h: number;
  Mu?: number;
  Mser?: number;
  Vu?: number;
  fc28: number;
  fe: number;
  fissuration?: string;
}

export function calculerBaseResultats(data: FormData): BaseResults {
  const largeur = data.largeur; // cm
  const h = data.hauteur; // cm
  const fc28 = data.fc28; // MPa
  const fe = data.fe; // MPa
  const modes = data.modes;

  const b = largeur / 100; // Convert cm to m
  const d = 0.9 * h / 100; // Convert cm to m
  const dprime = 0.1 * h / 100; // Convert cm to m
  const ft28 = 0.6 + 0.06 * fc28; // MPa

  const result: BaseResults = {
    modes,
    largeur: parseFloat(largeur.toFixed(2)),
    h: parseFloat(h.toFixed(2)),
    fc28: parseFloat(fc28.toFixed(2)),
    fe: parseFloat(fe.toFixed(2)),
  };

  //
  // Etat limite ultime : ELU
  //
  if (modes.elu && data.Mu !== undefined) {
    const Mu = data.Mu; // kNm
    const fbu = (0.85 * fc28) / 1.5; // MPa

    let alphaL = 0.668;
    let muL = 0.392;

    if (fe === 500) {
      alphaL = 0.617;
      muL = 0.371;
    }

    let Ast = 0;
    let Asc = 0;

    const muU = Mu / (b * d ** 2 * fbu * 1000);

    if (muU < 0.186 || muU < muL) {
      const fsu = fe / 1.15; // MPa
      const alphaU = 1.25 * (1 - Math.sqrt(1 - 2 * muU));
      const Z = d * (1 - 0.4 * alphaU);
      Ast = Mu / (fsu * Z * 1000);
      Asc = 0;
    } else {
      const sigmaSC = fe / 1.15; // MPa
      const Mr = muL * b * d ** 2 * fbu * 1000; // kNm
      const Z = d * (1 - 0.4 * alphaL);
      Asc = (Mu - Mr) / ((d - dprime) * sigmaSC * 1000);
      Ast = (Mr / Z + (Mu - Mr) / (d - dprime)) * (1.15 / (fe * 1000));
    }

    Ast = Ast * 10000; // Convert m² to cm²
    Asc = Asc * 10000; // Convert m² to cm²

    result.Mu = parseFloat(Mu.toFixed(2));
    result.Ast = parseFloat(Ast.toFixed(2));
    result.Asc = parseFloat(Asc.toFixed(2));
  }

  //
  // Etat limite service : ELS
  //
  if (modes.els && data.Mser !== undefined) {
    const Mser = data.Mser; // kNm
    const sigmaBC = 0.6 * fc28; // MPa
    const sigmaST = Math.min((2 / 3) * fe, 110 * Math.sqrt(1.6 * ft28)); // MPa

    const alphabar = (15 * sigmaBC) / (15 * sigmaBC + sigmaST);
    const y1 = alphabar * d;
    const Z = d * (1 - alphabar / 3);
    const Mrsb = (1 / 2) * b * y1 * sigmaBC * Z * 1000; // kNm

    let Asts = 0;
    let Ascs = 0;

    if (Mser < Mrsb) {
      Asts = Mser / (sigmaST * Z * 1000);
      Ascs = 0;
    } else {
      const sigmaSC = (15 * sigmaBC * (y1 - dprime)) / y1;
      Ascs = (Mser - Mrsb) / ((d - dprime) * sigmaSC * 1000);
      Asts = (Mrsb / Z + (Mser - Mrsb) / (d - dprime)) * (1 / (sigmaST * 1000));
    }

    Asts = Asts * 10000; // Convert m² to cm²
    Ascs = Ascs * 10000; // Convert m² to cm²

    result.Mser = parseFloat(Mser.toFixed(2));
    result.Asts = parseFloat(Asts.toFixed(2));
    result.Ascs = parseFloat(Ascs.toFixed(2));
  }

  //
  // Effort tranchant
  //
  if (modes.effortTranchant && data.Vu !== undefined) {
    const Vu = data.Vu; // kN
    const fissuration = data.fissuration ?? 'peu nuisible';

    // 1. Calcul de la contrainte tangente conventionnelle
    const tauU = Vu / (b * d * 1000); // MPa

    // 2. Définition des limites selon le BAEL 91
    const limitPeu = Math.min((0.2 * fc28) / 1.5, 5);
    const limitPrej = Math.min((0.15 * fc28) / 1.5, 4);

    // 3. On détermine la limite applicable à la fissuration actuelle
    const limitApplicable = fissuration === 'peu nuisible' ? limitPeu : limitPrej;

    // 4. Initialisation du warning (null par défaut s'il n'y a pas d'erreur)
    let warning: Warning | null = null;

    // 5. Vérification du non-foudroiement du béton (ELU)
    if (tauU > limitApplicable) {
      warning = {
        tauU: parseFloat(tauU.toFixed(2)),
        limit: parseFloat(limitApplicable.toFixed(2)),
      };
    }

    const phiT = Math.min((h * 10) / 35, 8, (b * 1000) / 10); // mm

    const n = 3; // nombre de branches verticales

    const Ai = (Math.PI * 0.8 ** 2) / 4; // cm²
    const At = n * Ai;
    let Stmax = Math.min(0.9 * d * 100, 40, (At * fe) / (0.4 * b * 100)); // cm
    let St = (0.9 * At * fe) / (1.15 * b * 100 * (tauU - 0.3 * ft28)); // cm

    Stmax = Math.floor(parseFloat((Stmax / 2).toFixed(2)) * 2) / 2;
    St = Math.floor(parseFloat(St.toFixed(2)) * 2) / 2;

    const isMaximized = St > Stmax;
    const spacingValue = isMaximized ? Stmax : St;

    const cadresResults: CadresResults = {
      phiT: parseFloat(phiT.toFixed(2)),
      distFirst: parseFloat((spacingValue / 2).toFixed(2)),
      distOthers: parseFloat(spacingValue.toFixed(2)),
      method: isMaximized ? "Constant" : "Caquot",
      isMaximized,
    };

    result.Vu = parseFloat(Vu.toFixed(2));
    result.fissuration = fissuration;
    result.Stmax = parseFloat(Stmax.toFixed(2));
    result.St = parseFloat(St.toFixed(2));
    result.phiT = parseFloat(phiT.toFixed(2));
    result.cadresResults = cadresResults;
    result.warning = warning;
  }

  return result;
}

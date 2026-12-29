export type TypeDalle =
  | 'Dalle pleine'
  | 'Hourdis 12+4'
  | 'Hourdis 16+4'
  | 'Hourdis 20+4'
  | 'Hourdis 20+5'
  | 'Hourdis 25+5'
  | 'Personnalisé';

export interface DalleParametre {
  label: TypeDalle;
  poidsPropre: number; // kN/m²
  epaisseurTotale: number; // m
  description: string;
}

export const TYPES_DALLES_LIST: TypeDalle[] = [
  'Dalle pleine',
  'Hourdis 12+4',
  'Hourdis 16+4',
  'Hourdis 20+4',
  'Hourdis 20+5',
  'Hourdis 25+5',
  'Personnalisé',
];

export const PARAMETRES_DALLES: Record<TypeDalle, DalleParametre> = {
  'Dalle pleine': {
    label: 'Dalle pleine',
    poidsPropre: 0,
    epaisseurTotale: 0,
    description: 'Calculé automatiquement : γb × épaisseur saisie',
  },
  'Hourdis 12+4': {
    label: 'Hourdis 12+4',
    poidsPropre: 2.5,
    epaisseurTotale: 0.16,
    description: 'Plancher corps creux 12+4 cm (valeur usuelle)',
  },
  'Hourdis 16+4': {
    label: 'Hourdis 16+4',
    poidsPropre: 2.85,
    epaisseurTotale: 0.2,
    description: 'Plancher corps creux 16+4 cm (valeur usuelle)',
  },
  'Hourdis 20+4': {
    label: 'Hourdis 20+4',
    poidsPropre: 3.3,
    epaisseurTotale: 0.24,
    description: 'Plancher corps creux 20+4 cm (valeur usuelle)',
  },
  'Hourdis 20+5': {
    label: 'Hourdis 20+5',
    poidsPropre: 3.55,
    epaisseurTotale: 0.25,
    description: 'Plancher corps creux 20+5 cm (valeur usuelle)',
  },
  'Hourdis 25+5': {
    label: 'Hourdis 25+5',
    poidsPropre: 4.0,
    epaisseurTotale: 0.3,
    description: 'Plancher corps creux 25+5 cm (valeur usuelle)',
  },
  'Personnalisé': {
    label: 'Personnalisé',
    poidsPropre: 0,
    epaisseurTotale: 0,
    description: 'Saisir le poids propre personnalisé',
  },
};

export interface ChargesFormData {
  largeur: number; // cm
  hauteur: number; // cm
  longueur: number; // m
  largeurChargement: number; // m
  gammaBeton: number; // kN/m³
  typeDalle: TypeDalle;
  epaisseurDalle?: number; // cm (utilisé si 'Dalle pleine')
  poidsProprePerso?: number; // kN/m² (utilisé si 'Personnalisé')
  gRev: number; // kN/m²
  gMur: number; // kN/ml
  qExp: number; // kN/m²
}

export interface ChargesResults {
  largeur: number; // cm
  hauteur: number; // cm
  longueur: number; // m
  largeurChargement: number; // m
  gammaBeton: number; // kN/m³
  typeDalle: TypeDalle;
  epaisseurDalle?: number; // cm
  gDalle: number; // kN/m²
  gRev: number; // kN/m²
  qExp: number; // kN/m²
  Gpoutre: number; // kN/ml
  Gdalle: number; // kN/ml
  Gmur: number; // kN/ml
  G: number; // kN/ml
  Q: number; // kN/ml
  qu: number; // kN/ml
  qser: number; // kN/ml
  M0u: number; // kN·m
  M0ser: number; // kN·m
  V0u: number; // kN
  V0ser: number; // kN
}

export function calculerPoidsPropreDalle(
  typeDalle: TypeDalle,
  gammaBeton: number,
  epaisseurDalleCm?: number,
  poidsProprePerso?: number
): number {
  if (typeDalle === 'Dalle pleine') {
    const epaisseurM = (epaisseurDalleCm ?? 0) / 100;
    return epaisseurM * gammaBeton;
  }
  if (typeDalle === 'Personnalisé') {
    return poidsProprePerso ?? 0;
  }
  return PARAMETRES_DALLES[typeDalle].poidsPropre;
}

export function calculerChargesResultats(data: ChargesFormData): ChargesResults {
  const b = data.largeur / 100; // cm -> m
  const h = data.hauteur / 100; // cm -> m
  const L = data.longueur; // m
  const Lch = data.largeurChargement; // m
  const gammaB = data.gammaBeton; // kN/m³

  // 1. Poids propre de la dalle retenu (kN/m²)
  const gDalle = calculerPoidsPropreDalle(
    data.typeDalle,
    gammaB,
    data.epaisseurDalle,
    data.poidsProprePerso
  );

  // 2. Descente de charges sur la poutre (kN/ml)
  const Gpoutre = b * h * gammaB;
  const Gdalle = (gDalle + data.gRev) * Lch;
  const Gmur = data.gMur;
  const G = Gpoutre + Gdalle + Gmur;
  const Q = data.qExp * Lch;

  // 3. Combinaisons de charges (kN/ml)
  const qu = 1.35 * G + 1.5 * Q;
  const qser = G + Q;

  // 4. Sollicitations isostatiques (Moments & Efforts tranchants)
  const M0u = (qu * L ** 2) / 8;
  const M0ser = (qser * L ** 2) / 8;
  const V0u = (qu * L) / 2;
  const V0ser = (qser * L) / 2;

  return {
    largeur: parseFloat(data.largeur.toFixed(2)),
    hauteur: parseFloat(data.hauteur.toFixed(2)),
    longueur: parseFloat(L.toFixed(2)),
    largeurChargement: parseFloat(Lch.toFixed(2)),
    gammaBeton: parseFloat(gammaB.toFixed(2)),
    typeDalle: data.typeDalle,
    ...(data.typeDalle === 'Dalle pleine' && data.epaisseurDalle !== undefined
      ? { epaisseurDalle: parseFloat(data.epaisseurDalle.toFixed(2)) }
      : {}),
    gDalle: parseFloat(gDalle.toFixed(2)),
    gRev: parseFloat(data.gRev.toFixed(2)),
    qExp: parseFloat(data.qExp.toFixed(2)),
    Gpoutre: parseFloat(Gpoutre.toFixed(2)),
    Gdalle: parseFloat(Gdalle.toFixed(2)),
    Gmur: parseFloat(Gmur.toFixed(2)),
    G: parseFloat(G.toFixed(2)),
    Q: parseFloat(Q.toFixed(2)),
    qu: parseFloat(qu.toFixed(2)),
    qser: parseFloat(qser.toFixed(2)),
    M0u: parseFloat(M0u.toFixed(2)),
    M0ser: parseFloat(M0ser.toFixed(2)),
    V0u: parseFloat(V0u.toFixed(2)),
    V0ser: parseFloat(V0ser.toFixed(2)),
  };
}

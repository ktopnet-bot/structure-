/* ============================================================
   CALCULS : géométrie, masses, surfaces peintes, peinture
   Unités : mm (géométrie), kg, m², L
   ============================================================ */

/* Options globales */
const OPTIONS = { surfaceInterieure: false };

/*
  Géométrie par famille :
    A  = aire de la section (mm²)
    P  = périmètre extérieur (mm)  → surface peinte extérieure par mètre
    Pi = périmètre intérieur (mm)  → surface peinte intérieure par mètre (tubes uniquement)
  Profilés laminés : rayons de raccordement approchés (écart ≈ 1-3 % vs catalogue)
*/
const GEOMETRIE = {
  I: ([h,b,tw,tf,r]) => ({
    A: 2*b*tf + (h-2*tf)*tw + (4-Math.PI)*r*r,
    P: 2*h + 4*b - 2*tw, Pi: 0 }),
  U: ([h,b,tw,tf,r]) => ({
    A: 2*b*tf + (h-2*tf)*tw + (2-Math.PI/2)*r*r,
    P: 2*h + 4*b - 2*tw, Pi: 0 }),
  LE: ([a,t]) => ({
    A: t*(2*a - t), P: 4*a - 2*t, Pi: 0 }),
  LN: ([a,b,t]) => ({
    A: t*(a + b - t), P: 2*(a+b) - 2*t, Pi: 0 }),
  TUB_R: ([D,t]) => ({
    A: Math.PI/4 * (D*D - (D-2*t)**2), P: Math.PI*D, Pi: Math.PI*(D-2*t) }),
  TUB_C: ([a,t]) => {
    const Ao = a*a - (4-Math.PI)*(2*t)**2;               // coins extérieurs r = 2t
    const Ai = (a-2*t)**2 - (4-Math.PI)*t*t;             // coins intérieurs r = t
    return { A: Ao - Ai, P: 4*a, Pi: 4*(a-2*t) };
  },
  TUB_REC: ([h,b,t]) => {
    const Ao = h*b - (4-Math.PI)*(2*t)**2;
    const Ai = (h-2*t)*(b-2*t) - (4-Math.PI)*t*t;
    return { A: Ao - Ai, P: 2*(h+b), Pi: 2*(h+b-4*t) };
  },
  PLAT: ([b,t]) => ({ A: b*t, P: 2*(b+t), Pi: 0 }),
};

/* Infos d'un profilé : masse linéique (kg/m) et surfaces peintes (m²/m) */
function infosProfil(type, dims, rho = RHO_ACIER) {
  const g = GEOMETRIE[PROFILS[type].geom](dims);
  return { A: g.A, kgm: g.A * 1e-6 * rho, Sm: g.P * 1e-3, Sim: g.Pi * 1e-3 };
}

/* Surface peinte par mètre, selon l'option « intérieur des tubes » */
function surfaceParM(inf) {
  return inf.Sm + (OPTIONS.surfaceInterieure ? inf.Sim : 0);
}

/* Recherche d'un profilé par son nom dans tout le catalogue */
function trouverForme(nom) {
  for (const type in PROFILS) {
    if (PROFILS[type].items[nom]) return { type, dims: [...PROFILS[type].items[nom]] };
  }
  return null;
}

/*
  Calcul d'un composant (utilisé par les supports) :
    profil  : { kind:'profil', nom, L }
    plaque  : { kind:'plaque', L, W, t }          (mm)
    triangle: { kind:'triangle', h, w, t }        (gousset)
    tige    : { kind:'tige', d, L }               (barre ronde)
    q       : quantité (défaut 1)
  Retourne { masse (kg), surface (m²) } pour la quantité q.
*/
function calcComp(c, rho = RHO_ACIER) {
  const q = c.q ?? 1;
  let masse = 0, surface = 0;
  switch (c.kind) {
    case 'profil': {
      const f = trouverForme(c.nom);
      if (f) {
        const inf = infosProfil(f.type, f.dims, rho);
        const Lm = c.L / 1000;
        masse = inf.kgm * Lm;
        surface = surfaceParM(inf) * Lm;
      }
      break;
    }
    case 'plaque': {
      const { L, W, t } = c;
      masse = L * W * t * 1e-9 * rho;
      surface = (2*L*W + 2*(L+W)*t) * 1e-6;
      break;
    }
    case 'triangle': {
      const { h, w, t } = c;
      const A = h * w / 2;
      masse = A * t * 1e-9 * rho;
      surface = (2*A + (h + w + Math.hypot(h, w)) * t) * 1e-6;
      break;
    }
    case 'tige': {
      const { d, L } = c;
      const A = Math.PI * d * d / 4;
      masse = A * L * 1e-9 * rho;
      surface = Math.PI * d * L * 1e-6;
      break;
    }
  }
  return { masse: masse * q, surface: surface * q };
}

/* Peinture : consommation théorique = DFT / (10 × MS%) en L/m²  */
function calcPeinture(surface, cle, pertePct = 0) {
  const sys = SYSTEMES_PEINTURE[cle];
  const k = 1 + pertePct / 100;
  const couches = sys.couches.map(c => {
    const conso = c.dft / (10 * c.vs);          // L/m²
    return { ...c, conso, consoAvecPertes: conso * k, litres: conso * k * surface };
  });
  return {
    couches,
    dftTotal: couches.reduce((s, c) => s + c.dft, 0),
    litres: couches.reduce((s, c) => s + c.litres, 0),
  };
}

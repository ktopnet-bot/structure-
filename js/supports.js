/* ============================================================
   MODÈLES DE SUPPORTS DE TUYAUTERIE
   Pour ajouter / modifier un modèle :
     champs : paramètres saisis (type 'num' par défaut, ou 'profil')
     comps  : liste des composants (fonction des paramètres)
     svg    : croquis indicatif (fonction des paramètres)
   Dimensions en mm.
   ============================================================ */

/* Helpers SVG */
const _svg = inner => `<svg viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg" class="sketch">${inner}</svg>`;
const _r   = (x,y,w,h,c='acier') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`;
const _p   = (pts,c='acier') => `<polygon points="${pts}" class="${c}"/>`;
const _c   = (x,y,r,c='tube') => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
const _t   = (x,y,s,c='cote') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const _l   = (x1,y1,x2,y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ligne-cote"/>`;

const SUPPORT_MODELES = [

  /* ---------- A · Console à patte ---------- */
  {
    id: 'console',
    nom: 'A · Console à patte (mur / poutre)',
    description: 'Console profilée + plaque d’assise + goussets + collier de tuyau.',
    champs: [
      { k:'profil', label:'Profil console', type:'profil', def:'UPN160', opts:['UPN','HEA','HEB','IPE'] },
      { k:'L',  label:'Longueur console L (mm)',        def:400 },
      { k:'Lp', label:'Plaque assise – longueur (mm)',  def:200 },
      { k:'Wp', label:'Plaque assise – largeur (mm)',   def:150 },
      { k:'tp', label:'Plaque assise – épaisseur (mm)', def:10 },
      { k:'nG', label:'Nombre de goussets',             def:2 },
      { k:'hG', label:'Gousset – hauteur (mm)',         def:150 },
      { k:'wG', label:'Gousset – largeur (mm)',         def:120 },
      { k:'tG', label:'Gousset – épaisseur (mm)',       def:8 },
      { k:'Dt', label:'Ø extérieur tuyau (mm)',         def:114.3 },
      { k:'Wc', label:'Collier – largeur (mm)',         def:60 },
      { k:'tc', label:'Collier – épaisseur (mm)',       def:6 },
    ],
    comps: p => [
      { kind:'profil',   label:'Console',              nom:p.profil, L:p.L },
      { kind:'plaque',   label:"Plaque d'assise",      L:p.Lp, W:p.Wp, t:p.tp },
      { kind:'triangle', label:'Goussets',             h:p.hG, w:p.wG, t:p.tG, q:p.nG },
      { kind:'plaque',   label:'Collier (développé)',  L:Math.PI*(p.Dt+p.tc), W:p.Wc, t:p.tc },
    ],
    svg: p => _svg(
      _r(20,30,22,190,'mur') +
      _r(42,100,236,30) +
      _p('42,130 42,195 110,130') +
      _c(240,78,22,'collier') + _c(240,78,18,'tube') +
      _l(42,165,278,165) + _t(110,180,`L = ${p.L} mm`) +
      _t(50,94,p.profil) + _t(196,38,`Ø${p.Dt}`) +
      _t(42,215,`${p.nG} gousset(s)`)
    ),
  },

  /* ---------- B · Berceau sur poutre ---------- */
  {
    id: 'berceau',
    nom: 'B · Berceau (sabot) sur poutre',
    description: 'Berceau demi-cylindrique + 2 flasques + plaque de base.',
    champs: [
      { k:'Dt',    label:'Ø extérieur tuyau (mm)',          def:168.3 },
      { k:'Wb',    label:'Berceau – largeur (mm)',          def:100 },
      { k:'tb',    label:'Berceau – épaisseur (mm)',        def:6 },
      { k:'hf',    label:'Flasque – hauteur (mm)',          def:80 },
      { k:'tf',    label:'Flasque – épaisseur (mm)',        def:8 },
      { k:'Lbase', label:'Plaque de base – longueur (mm)',  def:300 },
      { k:'Wbase', label:'Plaque de base – largeur (mm)',   def:150 },
      { k:'tbase', label:'Plaque de base – épaisseur (mm)', def:10 },
    ],
    comps: p => [
      { kind:'plaque', label:'Berceau (demi-développé)', L:Math.PI*(p.Dt+p.tb)/2, W:p.Wb, t:p.tb },
      { kind:'plaque', label:'Flasques (×2)',            L:p.Dt/2, W:p.hf, t:p.tf, q:2 },
      { kind:'plaque', label:'Plaque de base',           L:p.Lbase, W:p.Wbase, t:p.tbase },
    ],
    svg: p => _svg(
      _c(160,80,40,'tube') +
      `<path d="M112 80 A48 48 0 0 0 208 80" class="acier-fin"/>` +
      _r(104,80,6,60) + _r(210,80,6,60) +
      _r(90,140,140,10) +
      _l(90,170,230,170) + _t(110,186,`Lbase = ${p.Lbase} mm`) +
      _t(40,40,`Ø${p.Dt}`) + _t(224,120,`hf=${p.hf}`)
    ),
  },

  /* ---------- C · Portique (colonne + traverse) ---------- */
  {
    id: 'portique',
    nom: 'C · Portique (colonne + traverse)',
    description: 'Colonne, traverse, platine de pied, nervures et collier.',
    champs: [
      { k:'profil',  label:'Colonne',                 type:'profil', def:'HEA200', opts:['HEA','HEB'] },
      { k:'H',       label:'Hauteur colonne H (mm)',  def:3000 },
      { k:'profil2', label:'Traverse',                type:'profil', def:'IPE200', opts:['IPE','HEA'] },
      { k:'Lt',      label:'Longueur traverse (mm)',  def:1200 },
      { k:'Lp',      label:'Platine pied – L (mm)',   def:350 },
      { k:'Wp',      label:'Platine pied – l (mm)',   def:350 },
      { k:'tp',      label:'Platine pied – ép. (mm)', def:15 },
      { k:'nN',      label:'Nombre de nervures',      def:4 },
      { k:'hN',      label:'Nervure – hauteur (mm)',  def:150 },
      { k:'wN',      label:'Nervure – largeur (mm)',  def:150 },
      { k:'tN',      label:'Nervure – ép. (mm)',      def:10 },
      { k:'Dt',      label:'Ø extérieur tuyau (mm)',  def:114.3 },
      { k:'tc',      label:'Collier – épaisseur (mm)',def:5 },
      { k:'Wc',      label:'Collier – largeur (mm)',  def:80 },
    ],
    comps: p => [
      { kind:'profil',   label:'Colonne',             nom:p.profil,  L:p.H },
      { kind:'profil',   label:'Traverse',            nom:p.profil2, L:p.Lt },
      { kind:'plaque',   label:'Platine de pied',     L:p.Lp, W:p.Wp, t:p.tp },
      { kind:'triangle', label:'Nervures',            h:p.hN, w:p.wN, t:p.tN, q:p.nN },
      { kind:'plaque',   label:'Collier (développé)', L:Math.PI*(p.Dt+p.tc), W:p.Wc, t:p.tc },
    ],
    svg: p => _svg(
      _r(100,215,100,10) +
      _r(132,40,22,175) +
      _r(154,40,130,20) +
      _p('132,190 132,215 110,215') + _p('154,190 154,215 176,215') +
      _c(230,22,18,'tube') + _c(230,22,22,'collier') +
      _l(118,40,118,215) + _t(40,130,`H = ${p.H}`) +
      _t(190,80,`Lt = ${p.Lt}`) + _t(252,14,`Ø${p.Dt}`)
    ),
  },

  /* ---------- D · Suspente à tiges ---------- */
  {
    id: 'suspente',
    nom: 'D · Suspente à tiges (pendard)',
    description: 'Tiges filetées + platine de fixation plafond + collier.',
    champs: [
      { k:'nT', label:'Nombre de tiges',          def:2 },
      { k:'d',  label:'Ø tige (mm)',              def:16 },
      { k:'Lt', label:'Longueur tige (mm)',       def:800 },
      { k:'Lp', label:'Platine – longueur (mm)',  def:150 },
      { k:'Wp', label:'Platine – largeur (mm)',   def:100 },
      { k:'tp', label:'Platine – épaisseur (mm)', def:8 },
      { k:'Dt', label:'Ø extérieur tuyau (mm)',   def:88.9 },
      { k:'tc', label:'Collier – épaisseur (mm)', def:4 },
      { k:'Wc', label:'Collier – largeur (mm)',   def:60 },
    ],
    comps: p => [
      { kind:'tige',   label:'Tiges filetées',      d:p.d, L:p.Lt, q:p.nT },
      { kind:'plaque', label:'Platine de fixation', L:p.Lp, W:p.Wp, t:p.tp },
      { kind:'plaque', label:'Collier (développé)', L:Math.PI*(p.Dt+p.tc), W:p.Wc, t:p.tc },
    ],
    svg: p => _svg(
      _r(30,20,260,10,'mur') +
      _r(120,30,80,8) +
      `<line x1="130" y1="38" x2="130" y2="160" class="tige"/>` +
      `<line x1="190" y1="38" x2="190" y2="160" class="tige"/>` +
      _c(160,190,30,'collier') + _c(160,190,25,'tube') +
      _l(210,38,210,160) + _t(216,100,`Lt=${p.Lt}`) +
      _t(16,100,`${p.nT} × Ø${p.d}`) + _t(200,205,`Ø${p.Dt}`)
    ),
  },

  /* ---------- E · Point fixe (platine verticale + nervures) ---------- */
  {
    id: 'pointfixe',
    nom: 'E · Point fixe (platine verticale + nervures)',
    description: 'Platine de base, plaque verticale, nervures et collier.',
    champs: [
      { k:'Lp', label:'Platine de base – L (mm)',       def:400 },
      { k:'Wp', label:'Platine de base – l (mm)',       def:300 },
      { k:'tp', label:'Platine de base – ép. (mm)',     def:20 },
      { k:'Lv', label:'Plaque verticale – L (mm)',      def:300 },
      { k:'Hv', label:'Plaque verticale – H (mm)',      def:250 },
      { k:'tv', label:'Plaque verticale – ép. (mm)',    def:15 },
      { k:'nN', label:'Nombre de nervures (2 = 1/face)',def:2 },
      { k:'hN', label:'Nervure – hauteur (mm)',         def:150 },
      { k:'wN', label:'Nervure – largeur (mm)',         def:150 },
      { k:'tN', label:'Nervure – ép. (mm)',             def:12 },
      { k:'Dt', label:'Ø extérieur tuyau (mm)',         def:219.1 },
      { k:'tc', label:'Collier – épaisseur (mm)',       def:8 },
      { k:'Wc', label:'Collier – largeur (mm)',         def:150 },
    ],
    comps: p => [
      { kind:'plaque',   label:'Platine de base',     L:p.Lp, W:p.Wp, t:p.tp },
      { kind:'plaque',   label:'Plaque verticale',    L:p.Lv, W:p.Hv, t:p.tv },
      { kind:'triangle', label:'Nervures',            h:p.hN, w:p.wN, t:p.tN, q:p.nN },
      { kind:'plaque',   label:'Collier (développé)', L:Math.PI*(p.Dt+p.tc), W:p.Wc, t:p.tc },
    ],
    svg: p => _svg(
      _r(50,200,220,14) +
      _r(152,100,16,100) +
      _p('152,200 152,150 112,200') + _p('168,200 168,150 208,200') +
      _c(160,70,28,'collier') + _c(160,70,24,'tube') +
      _t(200,60,`Ø${p.Dt}`) + _t(180,160,`Hv=${p.Hv}`) +
      _t(40,230,`Platine ${p.Lp} × ${p.Wp} × ${p.tp}`)
    ),
  },
];

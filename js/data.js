/* ============================================================
   DONNÉES : catalogue profilés, matériaux, systèmes de peinture
   Dimensions en mm. Vérifier avec les catalogues fabricants.
   ============================================================ */

const RHO_ACIER = 7850; // kg/m³ (EN 1993-1-1)

/* ---------- Matériaux ---------- */
const MATERIAUX = {
  'S235JR':       { label: 'S235JR (EN 10025-2)',          rho: 7850, fy: 235 },
  'S275JR':       { label: 'S275JR (EN 10025-2)',          rho: 7850, fy: 275 },
  'S355JR':       { label: 'S355JR (EN 10025-2)',          rho: 7850, fy: 355 },
  'X5CrNi18-10':  { label: 'Inox 1.4301 / 304 (EN 10088)', rho: 7900, fy: 210 },
  'EN AW-6082-T6':{ label: 'Aluminium 6082-T6 (EN 755)',   rho: 2700, fy: 260 },
};

/*
  Familles de profilés.
  geom  : type de géométrie (voir GEOMETRIE dans calc.js)
  cols  : noms des dimensions, dans l'ordre du tableau items
  items : { 'NOM': [dimensions...] }
*/
const PROFILS = {
  HEA: { label: 'HEA – profilé H larges ailes (EN 10365)', geom: 'I', cols: ['h','b','tw','tf','r'], items: {
    'HEA100':[96,100,5,8,12],    'HEA120':[114,120,5,8,12],   'HEA140':[133,140,5.5,8.5,12],
    'HEA160':[152,160,6,9,15],   'HEA180':[171,180,6,9.5,15], 'HEA200':[190,200,6.5,10,18],
    'HEA220':[210,220,7,11,18],  'HEA240':[230,240,7.5,12,21],'HEA260':[250,260,7.5,12.5,24],
    'HEA280':[270,280,8,13,24],  'HEA300':[290,300,8.5,14,27]
  }},
  HEB: { label: 'HEB – profilé H (EN 10365)', geom: 'I', cols: ['h','b','tw','tf','r'], items: {
    'HEB100':[100,100,6,10,12],  'HEB120':[120,120,6.5,11,12],  'HEB140':[140,140,7,12,12],
    'HEB160':[160,160,8,13,15],  'HEB180':[180,180,8.5,14,15],  'HEB200':[200,200,9,15,18],
    'HEB220':[220,220,9.5,16,18],'HEB240':[240,240,10,17,21],   'HEB260':[260,260,10,17.5,24],
    'HEB280':[280,280,10.5,18,24],'HEB300':[300,300,11,19,27],  'HEB320':[320,300,11.5,20.5,27],
    'HEB340':[340,300,12,21.5,27],'HEB360':[360,300,12.5,22.5,27],'HEB400':[400,300,13.5,24,27]
  }},
  IPE: { label: 'IPE – profilé I (EN 10365)', geom: 'I', cols: ['h','b','tw','tf','r'], items: {
    'IPE100':[100,55,4.1,5.7,7],   'IPE120':[120,64,4.4,6.3,7],   'IPE140':[140,73,4.7,6.9,7],
    'IPE160':[160,82,5,7.4,9],     'IPE180':[180,91,5.3,8,9],    'IPE200':[200,100,5.6,8.5,12],
    'IPE220':[220,110,5.9,9.2,12], 'IPE240':[240,120,6.2,9.8,15],'IPE270':[270,135,6.6,10.2,15],
    'IPE300':[300,150,7.1,10.7,15]
  }},
  UPN: { label: 'UPN – profilé U (EN 10365)', geom: 'U', cols: ['h','b','tw','tf','r'], items: {
    'UPN80':[80,45,6,8,8],       'UPN100':[100,50,6,8.5,8.5],  'UPN120':[120,55,7,9,9],
    'UPN140':[140,60,7,10,10],   'UPN160':[160,65,7.5,10.5,10.5],'UPN180':[180,70,8,11,11],
    'UPN200':[200,75,8.5,11.5,11.5],'UPN220':[220,80,9,12.5,12.5],'UPN240':[240,85,9.5,13,13],
    'UPN300':[300,100,10,16,16]
  }},
  L_EQ: { label: 'Cornière égale (EN 10056-1)', geom: 'LE', cols: ['a','t'], items: {
    'L40x4':[40,4],   'L50x5':[50,5],   'L60x6':[60,6],   'L80x8':[80,8],
    'L100x10':[100,10],'L120x12':[120,12],'L150x15':[150,15]
  }},
  L_NEQ: { label: 'Cornière inégale (EN 10056-1)', geom: 'LN', cols: ['a','b','t'], items: {
    'L60x40x5':[60,40,5], 'L80x40x6':[80,40,6], 'L100x65x7':[100,65,7],
    'L120x80x8':[120,80,8], 'L150x90x10':[150,90,10], 'L200x100x12':[200,100,12]
  }},
  TUB_R: { label: 'Tube rond (EN 10219 / EN 10210)', geom: 'TUB_R', cols: ['D','t'], items: {
    'TR 60.3x3.2':[60.3,3.2], 'TR 88.9x3.2':[88.9,3.2], 'TR 114.3x4':[114.3,4],
    'TR 168.3x5':[168.3,5],   'TR 219.1x6.3':[219.1,6.3]
  }},
  TUB_C: { label: 'Tube carré (EN 10219)', geom: 'TUB_C', cols: ['a','t'], items: {
    'TC 60x3':[60,3], 'TC 80x4':[80,4], 'TC 100x5':[100,5], 'TC 120x6':[120,6], 'TC 150x8':[150,8]
  }},
  TUB_REC: { label: 'Tube rectangulaire (EN 10219)', geom: 'TUB_REC', cols: ['h','b','t'], items: {
    'TRC 100x50x3':[100,50,3], 'TRC 150x100x5':[150,100,5], 'TRC 200x100x6':[200,100,6]
  }},
  PLAT: { label: 'Plat (EN 10058)', geom: 'PLAT', cols: ['b','t'], items: {
    'PL 50x10':[50,10], 'PL 80x10':[80,10], 'PL 100x12':[100,12], 'PL 120x15':[120,15], 'PL 150x20':[150,20]
  }},
};

/* ---------- Systèmes de peinture (indicatif, ISO 12944-5) ----------
   dft : épaisseur sèche par couche (µm)
   vs  : extrait sec volumique (%)  → à remplacer par la fiche technique du fabricant
*/
const SYSTEMES_PEINTURE = {
  'C2 – Alkyde 2 couches (≈ 80 µm)': { couches: [
    { nom: 'Primaire alkyde',       dft: 40,  vs: 50 },
    { nom: 'Finition alkyde',       dft: 40,  vs: 50 } ]},
  'C3 – Époxy + polyuréthane (≈ 120 µm)': { couches: [
    { nom: 'Primaire époxy',        dft: 60,  vs: 60 },
    { nom: 'Finition polyuréthane', dft: 60,  vs: 55 } ]},
  'C4 – Époxy 2 couches + PU (≈ 200 µm)': { couches: [
    { nom: 'Primaire époxy',        dft: 80,  vs: 65 },
    { nom: 'Intermédiaire époxy',   dft: 80,  vs: 65 },
    { nom: 'Finition polyuréthane', dft: 50,  vs: 55 } ]},
  'C5 – Zinc époxy + époxy micacé + PU (≈ 280 µm)': { couches: [
    { nom: 'Primaire zinc époxy',       dft: 60,  vs: 60 },
    { nom: 'Intermédiaire époxy micacé',dft: 150, vs: 65 },
    { nom: 'Finition polyuréthane',     dft: 70,  vs: 55 } ]},
};

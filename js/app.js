/* ============================================================
   APPLICATION : état du projet, onglets, tableaux, export
   ============================================================ */

const projet = { lignes: [], supports: [] };
let _id = 1;

const $ = id => document.getElementById(id);
const fmt = (v, d = 2) => Number.isFinite(v)
  ? v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) : '–';
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const LIB = { h:'h', b:'b', tw:'tw', tf:'tf', r:'r', a:'a', t:'t', D:'D (ext.)' };

/* ---------- Onglets ---------- */
document.querySelectorAll('.tab').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b === btn));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p.id === btn.dataset.tab));
  if (btn.dataset.tab === 'tab-recap') renderRecap();
}));

/* ---------- Options HTML ---------- */
const optTypes = sel => Object.keys(PROFILS).map(t =>
  `<option value="${t}" ${t === sel ? 'selected' : ''}>${PROFILS[t].label}</option>`).join('');
const optNoms = (type, sel) => `<option value="">— Personnalisé —</option>` +
  Object.keys(PROFILS[type].items).map(n =>
  `<option value="${n}" ${n === sel ? 'selected' : ''}>${n}</option>`).join('');
const optMats = sel => Object.entries(MATERIAUX).map(([k, m]) =>
  `<option value="${k}" ${k === sel ? 'selected' : ''}>${m.label}</option>`).join('');

/* ---------- Calcul d'une ligne de structure ---------- */
function totauxLigne(l) {
  const inf = infosProfil(l.type, l.dims, MATERIAUX[l.mat].rho);
  const Lm = l.L / 1000;
  const S1 = surfaceParM(inf);
  return { kgm: inf.kgm, sm: S1, poids: inf.kgm * Lm * l.qte, surf: S1 * Lm * l.qte };
}
function totauxStructure() {
  return projet.lignes.reduce((a, l) => {
    const t = totauxLigne(l);
    a.poids += t.poids; a.surf += t.surf; a.L += l.L / 1000 * l.qte; a.n += l.qte;
    return a;
  }, { poids: 0, surf: 0, L: 0, n: 0 });
}

/* ---------- Onglet 1 : tableau ---------- */
function ajoutLigne(type, nom, L = 3000, qte = 1, mat = 'S235JR', repere = '') {
  projet.lignes.push({
    id: _id++,
    repere: repere || 'P' + String(projet.lignes.length + 1).padStart(2, '0'),
    type, nom, dims: [...PROFILS[type].items[nom]], L, qte, mat,
  });
}

function renderLignes() {
  const tb = $('tblLignes').tBodies[0];
  tb.innerHTML = '';
  projet.lignes.forEach(l => tb.appendChild(creerLigne(l)));
  renderSumStruct();
}

function creerLigne(l) {
  const tr = document.createElement('tr');
  tr.dataset.id = l.id;
  tr.innerHTML = `
    <td><input class="rep" value="${esc(l.repere)}" size="6"></td>
    <td><select class="typ">${optTypes(l.type)}</select></td>
    <td><select class="nom">${optNoms(l.type, l.nom)}</select></td>
    <td class="dims">${PROFILS[l.type].cols.map((c, i) => `
      <label>${LIB[c] || c}<input type="number" class="dim" step="0.1" min="0"
        data-i="${i}" value="${l.dims[i]}"></label>`).join('')}</td>
    <td><input type="number" class="L" step="10" min="0" value="${l.L}"></td>
    <td><input type="number" class="qte" step="1" min="1" value="${l.qte}"></td>
    <td><select class="mat">${optMats(l.mat)}</select></td>
    <td class="calc c-kgm"></td><td class="calc c-sm"></td>
    <td class="calc c-pt"></td><td class="calc c-st"></td>
    <td><button class="btn small danger del" title="Supprimer">✕</button></td>`;

  tr.querySelector('.rep').oninput = e => { l.repere = e.target.value; };
  tr.querySelector('.typ').onchange = e => {
    const t = e.target.value, first = Object.keys(PROFILS[t].items)[0];
    Object.assign(l, { type: t, nom: first, dims: [...PROFILS[t].items[first]] });
    renderLignes();
  };
  tr.querySelector('.nom').onchange = e => {
    if (e.target.value) {
      l.nom = e.target.value;
      l.dims = [...PROFILS[l.type].items[l.nom]];
      renderLignes();
    } else {
      l.nom = '';
    }
  };
  tr.querySelectorAll('.dim').forEach(inp => inp.oninput = e => {
    l.dims[+e.target.dataset.i] = parseFloat(e.target.value) || 0;
    l.nom = '';
    tr.querySelector('.nom').value = '';
    majLigne(l, tr);
  });
  tr.querySelector('.L').oninput = e => { l.L = parseFloat(e.target.value) || 0; majLigne(l, tr); };
  tr.querySelector('.qte').oninput = e => { l.qte = parseInt(e.target.value) || 1; majLigne(l, tr); };
  tr.querySelector('.mat').onchange = e => { l.mat = e.target.value; majLigne(l, tr); };
  tr.querySelector('.del').onclick = () => {
    projet.lignes = projet.lignes.filter(x => x !== l);
    renderLignes();
  };

  majLigne(l, tr);
  return tr;
}

function majLigne(l, tr = document.querySelector(`tr[data-id="${l.id}"]`)) {
  const t = totauxLigne(l);
  if (tr) {
    tr.querySelector('.c-kgm').textContent = fmt(t.kgm, 2);
    tr.querySelector('.c-sm').textContent  = fmt(t.sm, 3);
    tr.querySelector('.c-pt').textContent  = fmt(t.poids, 1);
    tr.querySelector('.c-st').textContent  = fmt(t.surf, 2);
  }
  renderSumStruct();
}

function renderSumStruct() {
  const s = totauxStructure();
  $('sumStruct').innerHTML = `<b>Total structure :</b> ${s.n} pièce(s) · ${fmt(s.L, 2)} m linéaires ·
    <b>${fmt(s.poids, 1)} kg</b> (${fmt(s.poids / 1000, 3)} t) · surface peinte <b>${fmt(s.surf, 2)} m²</b>`;
}

/* ---------- Onglet 2 : supports ---------- */
let modele = SUPPORT_MODELES[0];
let params = {};
let dernierCalc = null;

function initSupports() {
  $('selModele').innerHTML = SUPPORT_MODELES.map((m, i) => `<option value="${i}">${m.nom}</option>`).join('');
  $('selModele').onchange = e => chargerModele(SUPPORT_MODELES[+e.target.value]);
  $('selMatSupport').innerHTML = optMats('S235JR');
  $('selMatSupport').onchange = majSupport;
  $('btnAddSupport').onclick = ajouterSupport;
  $('formSupport').addEventListener('input', e => {
    const k = e.target.dataset.k;
    if (!k) return;
    params[k] = e.target.tagName === 'SELECT' ? e.target.value : (parseFloat(e.target.value) || 0);
    majSupport();
  });
  chargerModele(modele);
}

function chargerModele(m) {
  modele = m;
  params = {};
  $('descModele').textContent = m.description;
  $('formSupport').innerHTML = m.champs.map(c => {
    params[c.k] = c.def;
    if (c.type === 'profil') {
      const types = c.opts || Object.keys(PROFILS);
      const groupes = types.map(t => `<optgroup label="${t}">` +
        Object.keys(PROFILS[t].items).map(n =>
          `<option value="${n}" ${n === c.def ? 'selected' : ''}>${n}</option>`).join('') +
        `</optgroup>`).join('');
      return `<label>${c.label}<select data-k="${c.k}">${groupes}</select></label>`;
    }
    return `<label>${c.label}<input type="number" step="any" min="0" data-k="${c.k}" value="${c.def}"></label>`;
  }).join('');
  majSupport();
}

function majSupport() {
  const rho = MATERIAUX[$('selMatSupport').value].rho;
  const res = modele.comps(params).map(c => ({
    label: c.label, qte: c.q ?? 1, ...calcComp(c, rho),
  }));
  const masse = res.reduce((s, r) => s + r.masse, 0);
  const surf  = res.reduce((s, r) => s + r.surface, 0);
  dernierCalc = { masse, surf };

  $('sketch').innerHTML = modele.svg(params);
  $('tblComps').innerHTML = res.map(r =>
    `<tr><td>${esc(r.label)}</td><td>${r.qte}</td><td>${fmt(r.masse, 2)}</td><td>${fmt(r.surface, 3)}</td></tr>`).join('');
  $('resSupport').innerHTML = `<b>Poids unitaire : ${fmt(masse, 2)} kg</b> · Surface peinte unitaire : <b>${fmt(surf, 3)} m²</b>`;
  $('msgSupport').textContent = '';
}

function ajouterSupport() {
  if (!dernierCalc) return;
  const n = Math.max(1, parseInt($('qteSupport').value) || 1);
  projet.supports.push({
    id: _id++, nom: modele.nom, mat: $('selMatSupport').value,
    qte: n, masse: dernierCalc.masse, surf: dernierCalc.surf, params: { ...params },
  });
  $('msgSupport').innerHTML = `<span class="ok">✔ ${n} × « ${esc(modele.nom)} » ajouté au projet (onglet 3).</span>`;
}

/* ---------- Onglet 3 : récapitulatif ---------- */
function renderRecap() {
  renderRecapStruct();
  renderRecapSupports();
  renderTotaux();
  renderPeinture();
}

function renderRecapStruct() {
  const agg = {};
  projet.lignes.forEach(l => {
    const t = totauxLigne(l);
    const des = l.nom || `${l.type} ${l.dims.join(' x ')}`;
    const k = des + '|' + l.mat;
    agg[k] = agg[k] || { des, mat: l.mat, L: 0, qte: 0, poids: 0, surf: 0 };
    const a = agg[k];
    a.L += l.L / 1000 * l.qte; a.qte += l.qte; a.poids += t.poids; a.surf += t.surf;
  });
  const rows = Object.values(agg);
  $('recapStruct').innerHTML = rows.length
    ? `<div class="table-wrap"><table><thead><tr><th>Désignation</th><th>Matériau</th>
       <th>Long. totale (m)</th><th>Qté</th><th>Poids (kg)</th><th>Surface (m²)</th></tr></thead><tbody>
       ${rows.map(a => `<tr><td>${esc(a.des)}</td><td>${esc(a.mat)}</td><td>${fmt(a.L, 2)}</td>
       <td>${a.qte}</td><td>${fmt(a.poids, 1)}</td><td>${fmt(a.surf, 2)}</td></tr>`).join('')}
       </tbody></table></div>`
    : '<p class="hint">Aucune barre dans le projet.</p>';
}

function renderRecapSupports() {
  if (!projet.supports.length) {
    $('recapSupports').innerHTML = '<p class="hint">Aucun support ajouté (onglet 2).</p>';
    return;
  }
  $('recapSupports').innerHTML = `<div class="table-wrap"><table><thead><tr><th>Support</th><th>Matériau</th>
    <th>Qté</th><th>Poids unit. (kg)</th><th>Poids total (kg)</th><th>Surface tot. (m²)</th><th></th></tr></thead><tbody>
    ${projet.supports.map((s, i) => `<tr><td>${esc(s.nom)}</td><td>${esc(s.mat)}</td><td>${s.qte}</td>
    <td>${fmt(s.masse, 2)}</td><td>${fmt(s.masse * s.qte, 1)}</td><td>${fmt(s.surf * s.qte, 2)}</td>
    <td><button class="btn small danger" data-del="${i}">✕</button></td></tr>`).join('')}
    </tbody></table></div>`;
}
$('recapSupports').addEventListener('click', e => {
  const i = e.target.dataset.del;
  if (i !== undefined) { projet.supports.splice(+i, 1); renderRecap(); }
});

function totauxGlobaux() {
  const s = totauxStructure();
  const sup = projet.supports.reduce((a, x) => ({
    poids: a.poids + x.masse * x.qte, surf: a.surf + x.surf * x.qte }), { poids: 0, surf: 0 });
  return { pS: s.poids, pSup: sup.poids, poids: s.poids + sup.poids, surf: s.surf + sup.surf };
}

function renderTotaux() {
  const g = totauxGlobaux();
  const marge = parseFloat($('marge').value) || 0;
  const cmd = g.poids * (1 + marge / 100);
  const ratio = g.poids > 0 ? g.surf / (g.poids / 1000) : 0;
  $('recapTotaux').innerHTML = `<table class="kv">
    <tr><td>Poids structure</td><td>${fmt(g.pS, 1)} kg</td></tr>
    <tr><td>Poids supports</td><td>${fmt(g.pSup, 1)} kg</td></tr>
    <tr><td><b>Poids total théorique</b></td><td><b>${fmt(g.poids, 1)} kg</b> (${fmt(g.poids / 1000, 3)} t)</td></tr>
    <tr><td>Poids à commander (+${marge} %)</td><td>${fmt(cmd, 1)} kg</td></tr>
    <tr><td><b>Surface à peindre</b></td><td><b>${fmt(g.surf, 2)} m²</b></td></tr>
    <tr><td>Ratio surface / tonne</td><td>${fmt(ratio, 1)} m²/t</td></tr></table>`;
}

function renderPeinture() {
  const g = totauxGlobaux();
  const r = calcPeinture(g.surf, $('selPeinture').value, parseFloat($('perte').value) || 0);
  $('recapPeinture').innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Couche</th><th>Épaisseur sèche (µm)</th><th>MS vol. (%)</th>
    <th>Conso théorique (L/m²)</th><th>Conso avec pertes (L/m²)</th><th>Volume (L)</th></tr></thead><tbody>
    ${r.couches.map(c => `<tr><td>${esc(c.nom)}</td><td>${c.dft}</td><td>${c.vs}</td>
      <td>${fmt(c.conso, 3)}</td><td>${fmt(c.consoAvecPertes, 3)}</td><td>${fmt(c.litres, 1)}</td></tr>`).join('')}
    </tbody><tfoot><tr><th>Total</th><th>${r.dftTotal}</th><th></th><th></th><th></th>
    <th>${fmt(r.litres, 1)} L</th></tr></tfoot></table></div>
    <p class="hint">Préparation de surface : Sa 2½ (EN ISO 8501-1). Surface traitée : ${fmt(g.surf, 2)} m².
    Valider le système, la MS et les pertes avec la fiche technique du fabricant.</p>`;
}

/* ---------- Export CSV ---------- */
function exporterCSV() {
  const lignes = [['Type', 'Désignation', 'Matériau', 'Longueur (m)', 'Qté',
    'Poids unitaire (kg)', 'Poids total (kg)', 'Surface totale (m²)']];
  projet.lignes.forEach(l => {
    const t = totauxLigne(l);
    lignes.push(['Structure', l.nom || `${l.type} ${l.dims.join(' x ')}`, l.mat,
      (l.L / 1000).toFixed(3), l.qte, (t.kgm * l.L / 1000).toFixed(2),
      t.poids.toFixed(2), t.surf.toFixed(3)]);
  });
  projet.supports.forEach(s => lignes.push(['Support', s.nom, s.mat, '-', s.qte,
    s.masse.toFixed(2), (s.masse * s.qte).toFixed(2), (s.surf * s.qte).toFixed(3)]));

  const csv = lignes.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'structcalc_metre.csv'; a.click();
  URL.revokeObjectURL(url);
}

/* ---------- Initialisation ---------- */
function init() {
  // Options globales
  $('chkInt').onchange = () => {
    OPTIONS.surfaceInterieure = $('chkInt').checked;
    renderLignes();
    majSupport();
  };

  // Onglet 1
  $('btnAddLigne').onclick = () => { ajoutLigne('HEB', 'HEB200'); renderLignes(); };
  ajoutLigne('HEB', 'HEB200', 4000, 2, 'S235JR', 'P01');
  ajoutLigne('IPE', 'IPE200', 6000, 4, 'S235JR', 'P02');
  ajoutLigne('UPN', 'UPN160', 2500, 2, 'S275JR', 'P03');
  ajoutLigne('L_EQ', 'L100x10', 2500, 8, 'S235JR', 'P04');
  renderLignes();

  // Onglet 2
  initSupports();

  // Onglet 3
  $('selPeinture').innerHTML = Object.keys(SYSTEMES_PEINTURE).map(k => `<option value="${k}">${k}</option>`).join('');
  $('selPeinture').onchange = renderPeinture;
  $('perte').oninput = renderPeinture;
  $('marge').oninput = renderTotaux;
  $('btnCSV').onclick = exporterCSV;
  $('btnPrint').onclick = () => window.print();
}

document.addEventListener('DOMContentLoaded', init);

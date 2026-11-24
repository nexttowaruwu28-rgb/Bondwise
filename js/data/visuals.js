/* data/visuals.js – pembuat gambar SVG untuk soal (model atom, struktur Lewis, kisi ion/logam, dll.) */
const C = { EM:'#198B70', MINT:'#A8DCC8', GOLD:'#F4C95D', CORAL:'#E76F51', DK:'#123C35' };
const ELC = { H:C.MINT, C:'#7a9a90', N:C.EM, O:C.CORAL, F:C.GOLD, Cl:C.GOLD, S:C.GOLD, B:'#7a9a90', P:'#c9a23f', Si:'#7a9a90' };
const tc = f => (f === C.MINT || f === C.GOLD) ? C.DK : '#fff';
const txt = (x, y, s, size, fill, w = 700) => `<text x="${x}" y="${(y + size * .35).toFixed(1)}" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="${w}" font-size="${size}" fill="${fill}">${s}</text>`;
const wrapSVG = (vb, body, label, cap) => `<svg class="vis-svg" viewBox="${vb}" role="img" aria-label="${label}">${body}</svg>${cap ? `<p class="vis-cap">${cap}</p>` : ''}`;
const TOGGLE = `onclick="this.closest('.vis').classList.toggle('sheared')"`;

/* Model atom/ion (Bohr) dengan elektron berputar */
function atomSVG(cfg, sym, ch) {
  let b = '';
  cfg.split(', ').map(Number).forEach((n, i) => {
    const r = 34 + i * 17;
    b += `<g class="spin" style="animation-duration:${10 + i * 5}s"><circle cx="100" cy="100" r="${r}" fill="none" stroke="${C.MINT}" stroke-width="1.5" stroke-dasharray="3 5"/>`;
    for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n - Math.PI / 2;
      b += `<circle cx="${(100 + r * Math.cos(a)).toFixed(1)}" cy="${(100 + r * Math.sin(a)).toFixed(1)}" r="4.5" fill="${C.GOLD}" stroke="${C.DK}" stroke-width="1"/>`; }
    b += '</g>';
  });
  b += `<circle cx="100" cy="100" r="22" fill="${C.EM}"/>${txt(100, 100, sym, 15, '#fff')}`;
  if (ch) b += `<circle cx="172" cy="28" r="16" fill="${ch > 0 ? C.EM : C.CORAL}"/>${txt(172, 28, (Math.abs(ch) > 1 ? Math.abs(ch) : '') + (ch > 0 ? '+' : '−'), 13, '#fff')}`;
  return wrapSVG('0 0 200 200', b, `Model atom ${sym}`, `${ch ? 'Ion' : 'Atom'} ${sym}: kulit berisi ${cfg} elektron`);
}

/* Kepingan ion untuk soal rumus senyawa */
function chipsSVG(cs, as, a, b, rev) {
  const na = rev ? a : 1, nb = rev ? b : 1, chip = (x, l, f) => `<circle cx="${x}" cy="40" r="22" fill="${f}"/>${txt(x, 40, l, 10, tc(f))}`;
  let s = '', x = 30;
  for (let i = 0; i < na; i++, x += 46) s += chip(x, cs, C.EM);
  const last = x - 46; s += txt(last + 36, 40, '+', 20, C.DK); x = last + 72;
  for (let i = 0; i < nb; i++, x += 46) s += chip(x, as, C.GOLD);
  const end = x - 46 + 22;
  if (!rev) s += txt(end + 24, 40, '= ?', 18, C.CORAL);
  return wrapSVG(`0 0 ${end + (rev ? 10 : 48)} 80`, s, 'Ion pembentuk senyawa',
    rev ? 'Jumlah muatan positif sama dengan jumlah muatan negatif, sehingga senyawa netral.' : 'Berapa ion yang diperlukan agar senyawa netral?');
}

/* Kisi kristal ion; shear=true menambah tombol interaktif */
function latticeSVG(shear) {
  let rows = '';
  for (let r = 0; r < 3; r++) { let g = '';
    for (let c = 0; c < 4; c++) { const p = (r + c) % 2 === 0, x = 50 + c * 40, y = 30 + r * 40;
      g += `<circle cx="${x}" cy="${y}" r="15" fill="${p ? C.EM : C.GOLD}"/>${txt(x, y, p ? '+' : '−', 16, p ? '#fff' : C.DK)}`; }
    rows += `<g class="${r === 0 ? 'shear-row' : ''}">${g}</g>`; }
  const svg = wrapSVG('0 0 260 130', rows, 'Kisi kristal ion');
  return svg + (shear
    ? `<p class="vis-cap cap-a">Kisi ion: kation (+) dan anion (−) berselang-seling.</p><p class="vis-cap cap-b">Ion sejenis kini berhadapan dan saling tolak-menolak, kristal pun terbelah.</p><button class="vis-btn" ${TOGGLE}>Geser lapisan atas</button>`
    : `<p class="vis-cap">Kisi kristal ion: kation (+) dan anion (−) saling tarik-menarik.</p>`);
}

/* Logam: kation dalam lautan elektron (titik hijau bergerak) */
const EL = [[30,18],[75,52],[118,16],[160,50],[205,20],[40,74],[92,90],[135,70],[185,92],[64,110],[112,114],[160,106],[225,66],[22,104]];
function seaSVG(flow, shear) {
  let b = `<rect x="8" y="4" width="244" height="122" rx="20" fill="${C.MINT}" opacity=".35"/>`;
  for (let r = 0; r < 3; r++) { let g = '';
    for (let c = 0; c < 4; c++) { const x = 50 + c * 40, y = 30 + r * 40; g += `<circle cx="${x}" cy="${y}" r="15" fill="${C.GOLD}"/>${txt(x, y, '+', 15, C.DK)}`; }
    b += `<g class="${shear && r === 0 ? 'shear-row' : ''}">${g}</g>`; }
  b += `<g class="${flow ? 'flow' : ''}">` + EL.map(([x, y], i) =>
    `<circle class="edot" cx="${x}" cy="${y}" r="4" fill="${C.EM}" style="--dx:${i % 2 ? 10 : -10}px;--dy:${(i % 3 - 1) * 6}px;animation-delay:-${(i * .37).toFixed(2)}s"/>`).join('') + '</g>';
  const svg = wrapSVG('0 0 260 130', b, 'Kation logam dalam lautan elektron');
  if (shear) return svg + `<p class="vis-cap cap-a">Kation logam (+) dikelilingi lautan elektron (titik hijau).</p><p class="vis-cap cap-b">Lapisan bergeser, tetapi lautan elektron tetap mengikat kation. Ikatan tidak putus.</p><button class="vis-btn" ${TOGGLE}>Geser lapisan atas</button>`;
  return svg + `<p class="vis-cap">${flow ? 'Saat ada beda potensial, elektron bebas mengalir ke satu arah. Kation tetap di tempatnya.' : 'Kation logam (+) dalam lautan elektron (titik hijau yang bergerak bebas).'}</p>`;
}

/* Struktur Lewis molekul sederhana (lone=false: hanya kerangka ikatan) */
function lewisSVG(m, lone) {
  const outer = Object.entries(m.comp).flatMap(([k, n]) => k === m.c ? [] : Array(n).fill(k));
  const order = { 1:[0], 2:[180,0], 3:[180,0,90], 4:[0,90,180,270] }[outer.length];
  const V = { 0:[1,0], 90:[0,1], 180:[-1,0], 270:[0,-1] }, cx = 100, cy = 70;
  let b = '', atoms = '';
  order.forEach((a, i) => { const [dx, dy] = V[a], x = cx + dx * 62, y = cy + dy * 50, s = outer[i], r = s === 'H' ? 14 : 16;
    b += `<line x1="${cx + dx * 20}" y1="${cy + dy * 20}" x2="${x - dx * r}" y2="${y - dy * r}" stroke="${C.DK}" stroke-width="3" stroke-linecap="round"/>`;
    atoms += `<circle cx="${x}" cy="${y}" r="${r}" fill="${ELC[s]}"/>${txt(x, y, s, 13, tc(ELC[s]))}`; });
  atoms += `<circle cx="${cx}" cy="${cy}" r="20" fill="${ELC[m.c]}"/>${txt(cx, cy, m.c, 16, tc(ELC[m.c]))}`;
  if (lone) [0, 90, 180, 270].filter(a => !order.includes(a)).forEach(a => { const [dx, dy] = V[a], px = cx + dx * 33, py = cy + dy * 33;
    [-5, 5].forEach(o => atoms += `<circle cx="${(px - dy * o).toFixed(1)}" cy="${(py + dx * o).toFixed(1)}" r="3.5" fill="${C.GOLD}" stroke="${C.DK}" stroke-width="1"/>`); });
  return wrapSVG('0 0 200 140', b + atoms, `Struktur ${m.f}`,
    lone ? `Struktur Lewis ${m.f}: garis = PEI, titik emas = PEB.` : `Kerangka ${m.f}: garis = pasangan elektron ikatan (PEI).`);
}

/* Ikatan dua atom: pasangan elektron bersama */
function bondSVG(b, rev) {
  const [s1, s2] = b.pair.split(' dan ');
  let m = rev ? '' : txt(100, 50, '?', 30, C.CORAL);
  if (rev) for (let i = 0; i < b.n; i++) { const y = 50 + (i - (b.n - 1) / 2) * 16; [94, 106].forEach(x => m += `<circle cx="${x}" cy="${y}" r="3.5" fill="${C.DK}"/>`); }
  const at = (x, s) => `<circle cx="${x}" cy="50" r="26" fill="${ELC[s]}"/>${txt(x, 50, s, 18, tc(ELC[s]))}`;
  return wrapSVG('0 0 200 100', at(45, s1) + at(155, s2) + m, `Ikatan ${b.mol}`,
    rev ? `${b.mol}: ${b.n} pasang elektron dipakai bersama (ikatan ${b.t}).` : `Ikatan pada molekul ${b.mol}`);
}

/* Ikatan kovalen koordinasi: NH4+ dan H3O+ */
function coordSVG(c, rev) {
  const a = rev ? `<line class="dash" x1="116" y1="55" x2="160" y2="55" stroke="${C.GOLD}" stroke-width="3" stroke-dasharray="6 4"/><polygon points="158,47 172,55 158,63" fill="${C.GOLD}"/>${txt(142, 36, 'PEB dipakai bersama', 10, C.DK, 600)}` : txt(145, 55, '?', 26, C.CORAL);
  return wrapSVG('0 0 240 110', `<circle cx="60" cy="55" r="28" fill="${ELC[c.x]}"/>${txt(60, 55, c.x, 18, tc(ELC[c.x]))}<circle cx="98" cy="55" r="3.5" fill="${C.GOLD}" stroke="${C.DK}"/><circle cx="108" cy="55" r="3.5" fill="${C.GOLD}" stroke="${C.DK}"/><circle cx="196" cy="55" r="18" fill="${C.CORAL}"/>${txt(196, 55, 'H⁺', 14, '#fff')}${a}`,
    `Pembentukan ${c.prod}`, `${c.base} + H⁺ → ${c.prod}`);
}

/* Bentuk molekul (gambar pada opsi jawaban polar/nonpolar) */
const SHAPES = {
  'H₂O':{a:[['O',60,26],['H',30,58],['H',90,58]],b:[[0,1],[0,2]]},
  'NH₃':{a:[['N',60,24],['H',28,58],['H',60,68],['H',92,58]],b:[[0,1],[0,2],[0,3]]},
  'HCl':{a:[['H',30,45],['Cl',84,45]],b:[[0,1]]}, 'HF':{a:[['H',34,45],['F',82,45]],b:[[0,1]]},
  'SO₂':{a:[['S',60,26],['O',28,58],['O',92,58]],b:[[0,1,2],[0,2,2]]},
  'CHCl₃':{a:[['C',60,40],['H',60,12],['Cl',26,62],['Cl',94,62],['Cl',60,72]],b:[[0,1],[0,2],[0,3],[0,4]]},
  'CO₂':{a:[['O',18,45],['C',60,45],['O',102,45]],b:[[0,1,2],[1,2,2]]},
  'CH₄':{a:[['C',60,45],['H',60,14],['H',60,76],['H',24,45],['H',96,45]],b:[[0,1],[0,2],[0,3],[0,4]]},
  'CCl₄':{a:[['C',60,45],['Cl',60,16],['Cl',60,74],['Cl',22,45],['Cl',98,45]],b:[[0,1],[0,2],[0,3],[0,4]]},
  'BF₃':{a:[['B',60,46],['F',60,16],['F',30,66],['F',90,66]],b:[[0,1],[0,2],[0,3]]},
  'Cl₂':{a:[['Cl',36,45],['Cl',84,45]],b:[[0,1]]}, 'N₂':{a:[['N',40,45],['N',80,45]],b:[[0,1,3]]}
};
function shapeSVG(f) {
  const s = SHAPES[f]; if (!s) return '';
  let b = '';
  s.b.forEach(([i, j, k = 1]) => { const [, x1, y1] = s.a[i], [, x2, y2] = s.a[j], L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for (let t = 0; t < k; t++) { const o = (t - (k - 1) / 2) * 5; b += `<line x1="${(x1 + nx * o).toFixed(1)}" y1="${(y1 + ny * o).toFixed(1)}" x2="${(x2 + nx * o).toFixed(1)}" y2="${(y2 + ny * o).toFixed(1)}" stroke="${C.DK}" stroke-width="2.5"/>`; } });
  s.a.forEach(([e, x, y]) => { const r = e === 'H' ? 9 : 13; b += `<circle cx="${x}" cy="${y}" r="${r}" fill="${ELC[e]}"/>${txt(x, y, e, e === 'H' ? 10 : 12, tc(ELC[e]))}`; });
  return wrapSVG('0 0 120 90', b, `Bentuk molekul ${f}`);
}

/* Diagram batang titik leleh */
function barsSVG(p) {
  const mx = Math.max(...p.map(x => x[1])); let b = '';
  p.forEach(([s, v], i) => { const h = Math.max(6, Math.round(v / mx * 78)), x = 40 + i * 84, hi = v === mx;
    b += `<rect x="${x}" y="${96 - h}" width="50" height="${h}" rx="8" fill="${hi ? C.EM : C.GOLD}"/>${txt(x + 25, 96 - h - 9, v + ' °C', 11, C.DK, 600)}${txt(x + 25, 112, s, 14, C.DK)}`; });
  return wrapSVG(`0 0 ${p.length * 84 + 42} 124`, b, 'Diagram titik leleh', 'Perbandingan titik leleh logam (° C)');
}

/* Struktur Lewis senyawa ion: kation tanpa titik, anion 8 titik */
const brk = (x, y, w, h) => `<path d="M${x - w + 8} ${y - h}H${x - w}V${y + h}H${x - w + 8}M${x + w - 8} ${y - h}H${x + w}V${y + h}H${x + w - 8}" fill="none" stroke="${C.DK}" stroke-width="2"/>`;
function ionLewisSVG(cs, cc, as, ac, nc, na) {
  const y = 55, ch = c => (Math.abs(c) > 1 ? Math.abs(c) : '') + (c > 0 ? '+' : '−');
  let s = '', x = 40;
  for (let i = 0; i < nc; i++, x += 84) s += brk(x, y, 30, 30) + txt(x, y, cs, 20, C.EM) + txt(x + 38, y - 26, ch(cc), 13, C.EM);
  x += 16;
  for (let i = 0; i < na; i++, x += 104) { s += brk(x, y, 40, 34) + txt(x, y, as, 20, C.DK) + txt(x + 48, y - 30, ch(ac), 13, C.CORAL);
    [[-8,-24],[8,-24],[-8,24],[8,24],[-28,-8],[-28,8],[28,-8],[28,8]].forEach(([dx, dy]) => s += `<circle cx="${x + dx}" cy="${y + dy}" r="3" fill="${C.CORAL}"/>`); }
  return wrapSVG(`0 0 ${x - 44} 110`, s, `Struktur Lewis ${cs}${as}`, 'Kation tanpa titik; anion dengan 8 titik (oktet), masing-masing dalam tanda kurung bermuatan.');
}

/* Gambar tambahan untuk soal berbentuk teks tetap (dicocokkan lewat awal kalimat soal) */
const STATIC_X = [
  ['Senyawa ion umumnya memiliki titik leleh', () => ({ visual: latticeSVG(false) })],
  ['Kristal garam pecah', () => ({ visual: latticeSVG(true) })],
  ['Titik leleh MgO', () => ({ visual: latticeSVG(false) })],
  ['Banyak senyawa ion larut', () => ({ visual: latticeSVG(false) })],
  ['Menurut model lautan elektron', () => ({ visual: seaSVG(false) })],
  ['Dalam kisi logam, partikel', () => ({ visual: seaSVG(false) })],
  ['Logam menghantarkan listrik', () => ({ visual: seaSVG(true) })],
  ['Kawat tembaga', () => ({ visual: seaSVG(false, true) })],
  ['Permukaan logam', () => ({ visual: seaSVG(false) })],
  ['Metana (CH₄)', () => ({ visual: shapeSVG('CH₄') })],
  ['Gas HCl murni', () => ({ visual: shapeSVG('HCl') })]
];

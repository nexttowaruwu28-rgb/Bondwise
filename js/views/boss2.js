/* views/boss2.js – Final Boss Fase 2: Struktur Lewis (Bagian A) dan Laboratorium Kepolaran (Bagian B).
   Sentuh: ketuk ruang atau ikatan untuk menggambar. Satu kali periksa per soal; jawaban yang diperiksa langsung ditutup.
   Penilaian ada di data/boss2.js. Progres disimpan di memori halaman; skor terbaik di Store.bossF2. */
const BF2 = {};
let bf2Root = null;
const BF2_ELC = { H:'#A8DCC8', C:'#7a9a90', N:'#198B70', O:'#E76F51', F:'#F4C95D', Cl:'#F4C95D', B:'#F4C95D' };
const BF2_TXT = { H:'#123C35', C:'#fff', N:'#fff', O:'#fff', F:'#123C35', Cl:'#123C35', B:'#123C35' };

const bf2Sum = arr => arr.reduce((a, b) => a + (b || 0), 0);
const bf2Total = () => bf2Sum(BF2.lPts) + bf2Sum(BF2.aPts);
const bf2LewisState = mol => ({ bonds: mol.bonds.map(() => 0), lone: {} });

function bf2Reset() {
  const set = BOSS_F2.buildSet();
  Object.assign(BF2, {
    stage: 'lewis', set, li: 0, lState: bf2LewisState(set.lewis[0]), lDone: false, lRes: null, lFb: null,
    lPts: [], lStatus: [], lHint: false,
    ai: 0, arrows: set.lab[0].bonds.map(() => 0), decision: null, aDone: false, aRes: null, aFb: null, aPts: [], aStatus: [], aHint: false
  });
}
function bf2Feedback(f) {
  if (!f) return '';
  const cls = f.status === 'benar' ? 'ok' : f.status === 'hampir' ? 'warm' : 'bad';
  return `<div class="feedback ${cls}" role="status"><b>${f.title}</b><p>${f.msg}</p></div>`;
}
const bf2Mark = ok => `<span class="mark ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'}</span>`;

/* ---------- Bagian A: struktur Lewis ---------- */
function bf2LewisSVG(mol, st, done) {
  const A = mol.atoms;
  const bonds = mol.bonds.map(([a, b], k) => {
    const p = A[a], q = A[b], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    const guide = `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#c9d9d1" stroke-width="2" stroke-dasharray="4 4"/>`;
    const pei = st.bonds[k] ? `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#123C35" stroke-width="6" stroke-linecap="round"/>` : '';
    const hit = done ? '' : `<g class="slot" data-slot="b${k}" role="button" tabindex="0" aria-label="Ikatan ${p.s}-${q.s}"><circle cx="${mx}" cy="${my}" r="12" fill="${st.bonds[k] ? '#F4C95D' : '#fff'}" stroke="#198B70" stroke-width="2" stroke-dasharray="${st.bonds[k] ? '0' : '3 3'}"/></g>`;
    return guide + pei + hit;
  }).join('');
  const lone = mol.lone.map(l => {
    const on = st.lone[l.id];
    const dots = on ? `<circle cx="${l.x - 5}" cy="${l.y}" r="3.5" fill="#123C35"/><circle cx="${l.x + 5}" cy="${l.y}" r="3.5" fill="#123C35"/>` : '';
    const hit = done ? '' : `<g class="slot" data-slot="${l.id}" role="button" tabindex="0" aria-label="Pasangan bebas di ${A[l.atom].s}"><circle cx="${l.x}" cy="${l.y}" r="12" fill="${on ? '#F4C95D' : '#fff'}" stroke="#198B70" stroke-width="2" stroke-dasharray="${on ? '0' : '3 3'}"/></g>`;
    return hit + dots;
  }).join('');
  const atoms = A.map(a => `<circle cx="${a.x}" cy="${a.y}" r="17" fill="${BF2_ELC[a.s]}"/><text x="${a.x}" y="${a.y + 5}" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="${a.s.length > 1 ? 11 : 14}" fill="${BF2_TXT[a.s]}">${a.s}</text>`).join('');
  return `<svg class="bf2-svg" viewBox="0 0 200 170" role="img" aria-label="Kerangka ${mol.name}">${bonds}${lone}${atoms}</svg>`;
}

function bf2LewisHTML() {
  const mol = BF2.set.lewis[BF2.li];
  const st = BF2.lState;
  const valE = BOSS_F2.totalValence(mol);
  const check = BF2.lRes ? `<ul class="plain f1-list bf2-check">
      <li>${bf2Mark(BF2.lRes.valOk)} Elektron valensi molekul ${valE}, elektron yang kamu pasang ${BF2.lRes.placedE}</li>
      <li>${bf2Mark(BF2.lRes.peiOk)} Ikatan (PEI): ${BF2.lRes.pei} buah ${BF2.lRes.peiOk ? 'sesuai' : 'belum sesuai'}</li>
      <li>${bf2Mark(BF2.lRes.pebOk)} Pasangan bebas (PEB): ${BF2.lRes.peb} buah ${BF2.lRes.pebOk ? 'sesuai' : 'belum sesuai'}</li>
      ${BF2.lRes.atomRows.map(r => `<li>${bf2Mark(r.ok)} ${r.sym}: ${r.electrons} elektron, ${r.kind}${r.ok ? '' : ` (butuh ${r.target})`}</li>`).join('')}
    </ul>` : '';
  const fb = BF2.lFb ? bf2Feedback(BF2.lFb) : '';
  const next = BF2.lDone
    ? `<div class="btn-row"><button class="btn btn-primary" id="f2-next">${BF2.li === BF2.set.lewis.length - 1 ? 'Lanjut ke Bagian B' : 'Struktur berikutnya'}</button></div>` : '';
  return `<section class="card f1-task">
    <p class="q-ind">Bagian A · Struktur Lewis · soal ${BF2.li + 1} dari ${BF2.set.lewis.length} (maks. 5 poin)</p>
    <h2 class="q-text">Gambar struktur Lewis <b>${mol.name}</b></h2>
    <p class="vis-cap">Ketuk garis putus-putus untuk menaruh <b>PEI</b> (ikatan). Ketuk ruang di sekitar atom untuk menaruh <b>PEB</b> (pasangan bebas, tampil sebagai dua titik). Elektron valensi molekul: <b>${valE}</b>. Hanya satu kali periksa.</p>
    ${bf2LewisSVG(mol, st, BF2.lDone)}
    ${BF2.lDone ? '' : `<div class="btn-row">
      <button class="btn btn-primary" id="l-check">Periksa struktur</button>
      <button class="btn btn-ghost" id="l-clear">Hapus semua</button>
      <button class="btn btn-ghost" id="l-hint">${BF2.lHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button>
    </div>`}
    ${BF2.lHint && !BF2.lDone ? `<div class="hint-box"><b>Petunjuk</b><p>Langkah 1: hitung total elektron valensi semua atom. Langkah 2: tarik satu garis (PEI) untuk tiap ikatan, setiap garis memakai 2 elektron. Langkah 3: sisa elektron menjadi pasangan bebas (PEB) pada atom luar dulu, sampai tiap H punya 2 elektron dan atom lain punya 8.</p></div>` : ''}
    ${check}${fb}${BF2.lDone ? `<p class="vis-cap">${mol.explain}</p>` : ''}${next}
  </section>`;
}

function bf2Bind(root) {
  root.querySelectorAll('[data-slot]').forEach(el => {
    const id = el.dataset.slot;
    el.addEventListener('click', () => {
      if (BF2.lDone) return;
      if (id[0] === 'b' && /^b\d+$/.test(id)) { const k = +id.slice(1); BF2.lState.bonds[k] ^= 1; }
      else BF2.lState.lone[id] = !BF2.lState.lone[id];
      bf2Render();
    });
  });
  const by = (id, fn) => { const el = root.querySelector('#' + id); if (el) el.addEventListener('click', fn); };
  by('l-check', () => bf2CheckLewis());
  by('l-clear', () => { BF2.lState = bf2LewisState(BF2.set.lewis[BF2.li]); bf2Render(); });
  by('l-hint', () => { BF2.lHint = !BF2.lHint; bf2Render(); });
  by('f2-next', () => {
    if (BF2.li < BF2.set.lewis.length - 1) {
      BF2.li++;
      BF2.lState = bf2LewisState(BF2.set.lewis[BF2.li]);
      Object.assign(BF2, { lDone: false, lRes: null, lFb: null, lHint: false });
    } else {
      BF2.stage = 'lab';
    }
    bf2Render();
  });

  /* Bagian B */
  root.querySelectorAll('[data-arrow]').forEach(el => el.addEventListener('click', () => {
    if (BF2.aDone) return;
    const k = +el.dataset.arrow;
    BF2.arrows[k] = (BF2.arrows[k] + 1) % 3;
    BF2.aFb = null; bf2Render();
  }));
  root.querySelectorAll('[data-decision]').forEach(el => el.addEventListener('click', () => {
    if (BF2.aDone) return;
    BF2.decision = el.dataset.decision; BF2.aFb = null; bf2Render();
  }));
  by('a-check', () => bf2CheckLab());
  by('a-clear', () => { BF2.arrows = BF2.set.lab[BF2.ai].bonds.map(() => 0); BF2.decision = null; BF2.aFb = null; bf2Render(); });
  by('a-hint', () => { BF2.aHint = !BF2.aHint; bf2Render(); });
  by('f2-next-lab', () => {
    if (BF2.ai < BOSS_F2.N_LAB - 1) {
      BF2.ai++;
      BF2.arrows = BF2.set.lab[BF2.ai].bonds.map(() => 0);
      Object.assign(BF2, { decision: null, aDone: false, aRes: null, aFb: null, aHint: false });
    } else {
      BF2.stage = 'selesai';
      bossRecordPhase('bossF2', bf2Total());
      Sound.play('win');
    }
    bf2Render();
  });
  by('f2-again', () => { bf2Reset(); bf2Render(); });
}

function bf2CheckLewis() {
  if (BF2.lDone) return;
  const mol = BF2.set.lewis[BF2.li];
  const r = BOSS_F2.evalLewis(mol, BF2.lState);
  BF2.lRes = r; BF2.lDone = true; BF2.lPts[BF2.li] = r.score;
  BF2.lStatus[BF2.li] = r.full ? 'benar' : r.score > 0 ? 'hampir' : 'hangus';
  if (r.full) BF2.lFb = { status:'benar', title:'Tepat! +5 poin', msg:'Semua atom sudah benar dan elektron valensi sesuai.' };
  else if (r.score > 0) BF2.lFb = { status:'hampir', title:`Sebagian benar. +${r.score} poin`, msg:'Beberapa atom sudah mencapai oktet atau duplet. Lihat rincian di bawah.' };
  else BF2.lFb = { status:'salah', title:'Soal hangus. 0 poin', msg:'Tidak ada atom yang mencapai oktet atau duplet.' };
  Sound.play(r.full ? 'correct' : r.score > 0 ? 'tap' : 'wrong');
  bf2Render();
}

/* ---------- Bagian B: laboratorium kepolaran ---------- */
/* Panah dipol: batang tebal dengan halo putih, kepala segitiga besar di ujung yang menuju atom lebih elektronegatif.
   Digambar di atas ikatan dan sasaran klik, dengan pointer-events none agar ketukan tetap masuk ke sasaran. */
function bf2ArrowSVG(mol, k, dir) {
  const [a, b] = mol.bonds[k];
  const p = mol.atoms[a], q = mol.atoms[b];
  const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
  const target = dir === 1 ? p : q;
  const dx = target.x - mx, dy = target.y - my, L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const half = 16, headLen = 13, headW = 8;
  const tx = mx + ux * half, ty = my + uy * half;          // ujung panah
  const bx = mx - ux * half, by = my - uy * half;          // pangkal panah (tanda +)
  const nx = tx - ux * headLen, ny = ty - uy * headLen;    // pangkal kepala
  const px = -uy, py = ux;
  const head = `${tx},${ty} ${nx + px * headW},${ny + py * headW} ${nx - px * headW},${ny - py * headW}`;
  const shaft = `M${bx},${by} L${nx},${ny}`;
  return `<g pointer-events="none">
    <path d="${shaft}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <path d="${shaft}" fill="none" stroke="#E76F51" stroke-width="5" stroke-linecap="round"/>
    <polygon points="${head}" fill="#E76F51" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
  </g>`;
}
function bf2LabSVG(mol, done) {
  const A = mol.atoms;
  const bonds = mol.bonds.map(([a, b], k) => {
    const p = A[a], q = A[b], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    const arrow = BF2.arrows[k] ? bf2ArrowSVG(mol, k, BF2.arrows[k]) : '';
    const hit = done ? '' : `<g class="slot" data-arrow="${k}" role="button" tabindex="0" aria-label="Ikatan ${p.s}-${q.s}"><circle cx="${mx}" cy="${my}" r="16" fill="transparent" stroke="#198B70" stroke-width="2" stroke-dasharray="${BF2.arrows[k] ? '0' : '3 3'}"/></g>`;
    return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="#123C35" stroke-width="3"/>${hit}${arrow}`;
  }).join('');
  const atoms = A.map(a => `<circle cx="${a.x}" cy="${a.y}" r="17" fill="${BF2_ELC[a.s]}"/><text x="${a.x}" y="${a.y + 5}" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="700" font-size="${a.s.length > 1 ? 11 : 14}" fill="${BF2_TXT[a.s]}">${a.s}</text>`).join('');
  return `<svg class="bf2-svg" viewBox="0 0 200 170" role="img" aria-label="Bentuk ${mol.name}">${bonds}${atoms}</svg>`;
}

function bf2LabHTML() {
  const mol = BF2.set.lab[BF2.ai];
  const en = Object.entries(BOSS_F2.EN).map(([s, v]) => `${s} ${String(v).replace('.', ',')}`).join(' · ');
  const decBtn = d => `<button class="btn ${BF2.decision === d ? 'btn-primary' : 'btn-ghost'}" data-decision="${d}">${d === 'polar' ? 'Polar' : 'Nonpolar'}</button>`;
  const r = BF2.aRes;
  const check = r ? `<ul class="plain f1-list bf2-check">
      ${r.rows.map((row, k) => { const [a, b] = mol.bonds[k]; return `<li>${bf2Mark(row.ok)} Ikatan ${mol.atoms[a].s}–${mol.atoms[b].s}: panah ${row.ok ? 'benar' : 'belum tepat'}</li>`; }).join('')}
      <li>${bf2Mark(r.decisionOk)} Keputusan ${BF2.decision === 'polar' ? 'polar' : 'nonpolar'} ${r.decisionOk ? 'sesuai' : 'belum sesuai'}</li>
      <li>${bf2Mark(r.cancels === !mol.polar)} ${r.cancels ? 'Panah saling meniadakan, resultannya nol.' : 'Panah tidak saling meniadakan, molekulnya memiliki resultan dipol.'}</li>
    </ul>` : '';
  const fb = BF2.aFb ? bf2Feedback(BF2.aFb) : '';
  const next = BF2.aDone
    ? `<div class="btn-row"><button class="btn btn-primary" id="f2-next-lab">${BF2.ai === BOSS_F2.N_LAB - 1 ? 'Lihat hasil Fase 2' : 'Molekul berikutnya'}</button></div>` : '';
  return `<section class="card f1-task">
    <p class="q-ind">Bagian B · Laboratorium Kepolaran · soal ${BF2.ai + 1} dari ${BOSS_F2.N_LAB} (maks. 5 poin)</p>
    <h2 class="q-text">Gambar panah dipol pada <b>${mol.name}</b>, lalu tentukan polar atau nonpolar</h2>
    <p class="vis-cap">Ketuk titik di tengah setiap ikatan untuk memilih arah panah. Ketuk sekali untuk satu arah, dua kali untuk arah sebaliknya, tiga kali untuk menghapus. Ujung panah harus menuju atom yang lebih elektronegatif. Bentuk molekul: ${mol.shape}.</p>
    ${bf2LabSVG(mol, BF2.aDone)}
    <p class="vis-cap">Keelektronegatifan: ${en}</p>
    ${BF2.aDone ? '' : `<div class="btn-row">${decBtn('polar')}${decBtn('nonpolar')}</div>
    <div class="btn-row">
      <button class="btn btn-primary" id="a-check">Periksa jawaban</button>
      <button class="btn btn-ghost" id="a-clear">Hapus panah</button>
      <button class="btn btn-ghost" id="a-hint">${BF2.aHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button>
    </div>`}
    ${BF2.aHint && !BF2.aDone ? `<div class="hint-box"><b>Petunjuk</b><p>Ujung panah menuju atom yang lebih elektronegatif (lihat nilai EN di bawah soal). Jika EN kedua atom sama, ikatan tidak diberi panah. Setelah semua panah digambar, lihat arahnya: jika saling meniadakan karena simetris, molekulnya nonpolar; jika tidak, polar.</p></div>` : ''}
    ${check}${fb}${next}
  </section>`;
}

function bf2CheckLab() {
  if (BF2.aDone) return;
  if (!BF2.decision) { BF2.aFb = { status:'kurang', title:'Pilih dulu', msg:'Tentukan molekul itu polar atau nonpolar sebelum memeriksa.' }; bf2Render(); return; }
  const mol = BF2.set.lab[BF2.ai];
  const r = BOSS_F2.evalLab(mol, BF2.arrows, BF2.decision);
  BF2.aRes = r; BF2.aDone = true; BF2.aPts[BF2.ai] = r.score;
  BF2.aStatus[BF2.ai] = r.full ? 'benar' : r.score > 0 ? 'hampir' : 'hangus';
  const detail = `Panah benar: ${r.okCount} dari ${mol.bonds.length}. Molekul ${mol.name} adalah ${r.truePolar}.`;
  if (r.full) BF2.aFb = { status:'benar', title:'Tepat! +5 poin', msg: detail };
  else if (r.score > 0) BF2.aFb = { status:'hampir', title:`Sebagian benar. +${r.score} poin`, msg: detail };
  else BF2.aFb = { status:'salah', title:'Soal hangus. 0 poin', msg: detail };
  Sound.play(r.full ? 'correct' : r.score > 0 ? 'tap' : 'wrong');
  bf2Render();
}

/* ---------- Ringkasan ---------- */
function bf2SelesaiHTML() {
  const l = bf2Sum(BF2.lPts), a = bf2Sum(BF2.aPts), total = l + a;
  const msg = total >= 30 ? 'Struktur dan kepolaranmu sudah sangat kuat!' : total >= 20 ? 'Bagus. Ulangi untuk memperkuat bagian yang belum tepat.' : 'Ulangi dan perhatikan elektron valensi serta arah panah dipol.';
  const iconOf = s => (s === 'benar' ? '✓' : s === 'hampir' ? '~' : '✗');
  const cls = s => (s === 'benar' ? 'ok' : s === 'hampir' ? 'warm' : 'bad');
  const rows = BF2.set.lewis.map((m, i) => `<li><span class="mark ${cls(BF2.lStatus[i])}">${iconOf(BF2.lStatus[i])}</span> Lewis ${m.name}: <b>${BF2.lPts[i] || 0}</b> poin</li>`).join('')
    + BF2.set.lab.map((m, i) => `<li><span class="mark ${cls(BF2.aStatus[i])}">${iconOf(BF2.aStatus[i])}</span> Kepolaran ${m.name}: <b>${BF2.aPts[i] || 0}</b> poin</li>`).join('');
  return `<section class="card result-card">
    <span class="badge gold">Fase 2 selesai</span>
    <div class="big-score">${total}<small>/35</small></div>
    <h2>${msg}</h2>
    <p class="best">Struktur Lewis: <b>${l}</b> dari ${BOSS_F2.MAX_LEWIS} · Kepolaran: <b>${a}</b> dari ${BOSS_F2.MAX_LAB}</p>
    <ul class="plain f1-list" style="text-align:left;margin:14px auto;max-width:420px">${rows}</ul>
    <p class="vis-cap">Skor Fase 2 tersimpan di perangkat ini.</p>
    <div class="btn-row" style="justify-content:center">
      <button class="btn btn-ghost" id="f2-again">Ulangi Fase 2</button>
      <button class="btn btn-primary" data-go="boss-f3">Lanjut ke Fase 3</button>
      <button class="btn btn-ghost" data-go="dashboard">Kembali ke dashboard</button>
    </div>
  </section>`;
}

/* ---------- Render ---------- */
function renderBossF2(root) {
  bf2Root = root;
  if (!BF2.set) bf2Reset();
  const total = bf2Total();
  const body = BF2.stage === 'lewis' ? bf2LewisHTML() : BF2.stage === 'lab' ? bf2LabHTML() : bf2SelesaiHTML();
  root.innerHTML = `<div class="view quiz">
    <header class="quiz-head">
      <div><span class="badge gold">Final Boss · Fase 2 dari 3</span><h1>${BF2.stage === 'selesai' ? 'Fase 2 selesai' : BF2.stage === 'lewis' ? 'Gambar Struktur Lewis' : 'Laboratorium Kepolaran'}</h1></div>
      <div class="score-pill"><b>${total}</b><span>dari 35</span></div>
    </header>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="35" aria-valuenow="${total}"><i style="width:${Math.round(total / 35 * 100)}%"></i></div>
    ${body}
  </div>`;
  bf2Bind(root);
}
function bf2Render() { if (bf2Root) renderBossF2(bf2Root); }

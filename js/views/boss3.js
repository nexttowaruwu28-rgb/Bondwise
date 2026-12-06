/* views/boss3.js – Final Boss Fase 3: Detektif Zat Misterius (Bagian A) dan Urutkan dan Pasangkan (Bagian B).
   Semua interaksi memakai ketukan (tap), sehingga berfungsi di layar sentuh maupun mouse.
   Penilaian ada di data/boss3.js. Satu kali periksa per soal; jawaban yang diperiksa langsung ditutup.
   Skor terbaik disimpan di Store.bossF3. */
const BF3 = {};
let bf3Root = null;

const bf3Sum = arr => arr.reduce((a, b) => a + (b || 0), 0);
const bf3Total = () => bf3Sum(BF3.cPts) + bf3Sum(BF3.tPts);
const bf3Mark = ok => `<span class="mark ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'}</span>`;
const bf3Feedback = f => {
  if (!f) return '';
  const cls = f.status === 'benar' ? 'ok' : f.status === 'hampir' ? 'warm' : 'bad';
  return `<div class="feedback ${cls}" role="status"><b>${f.title}</b><p>${f.msg}</p></div>`;
};

function bf3Reset() {
  const set = BOSS_F3.buildSet();
  Object.assign(BF3, {
    stage: 'kasus', set, ci: 0, pick: { cls: null, reason: null }, cDone: false, cRes: null, cFb: null,
    cPts: [], cStatus: [], cHint: false,
    ti: 0, order: [], pairMap: {}, pairSel: null, tDone: false, tRes: null, tFb: null,
    tPts: [], tStatus: [], tHint: false
  });
}
function bf3ResetTask() {
  Object.assign(BF3, { order: [], pairMap: {}, pairSel: null, tDone: false, tRes: null, tFb: null, tHint: false });
}
function bf3ResetCase() {
  Object.assign(BF3, { pick: { cls: null, reason: null }, cDone: false, cRes: null, cFb: null, cHint: false });
}

/* ---------- Bagian A: detektif ---------- */
function bf3CaseHTML() {
  const c = BF3.set.cases[BF3.ci];
  const n = BF3.set.cases.length;
  const clsBtn = k => `<button class="btn ${BF3.pick.cls === k ? 'btn-primary' : 'btn-ghost'}" data-cls="${k}" ${BF3.cDone ? 'disabled' : ''}>${BOSS_F3.CLASS[k]}</button>`;
  const reasonBtn = (r, i) => `<button class="btn ${BF3.pick.reason === i ? 'btn-primary' : 'btn-ghost'} f3-reason" data-reason="${i}" ${BF3.cDone ? 'disabled' : ''}>${r}</button>`;
  const res = BF3.cRes;
  const check = res ? `<ul class="plain f1-list bf3-check">
      <li>${bf3Mark(res.clsOk)} Jenis zat: ${BOSS_F3.CLASS[c.answer]}</li>
      <li>${bf3Mark(res.reasonOk)} Alasan: ${c.reasons[c.ok]}</li>
    </ul>` : '';
  const next = BF3.cDone
    ? `<div class="btn-row"><button class="btn btn-primary" id="f3-c-next">${BF3.ci === n - 1 ? 'Lanjut ke Bagian B' : 'Kasus berikutnya'}</button></div>` : '';
  return `<section class="card f1-task">
    <p class="q-ind">Bagian A · Detektif Zat Misterius · kasus ${BF3.ci + 1} dari ${n} (maks. 5 poin)</p>
    <h2 class="q-text">Zat misterius ini termasuk jenis apa?</h2>
    <p class="vis-cap">Amati sifat berikut, lalu pilih jenis zatnya dan alasan yang paling tepat. Jenis yang salah membuat kasus hangus.</p>
    <ul class="plain f1-list bf3-clues">${c.clues.map(x => `<li>🔍 ${x}</li>`).join('')}</ul>
    <p class="vis-cap"><b>Jenis zat</b></p>
    <div class="btn-row">${Object.keys(BOSS_F3.CLASS).map(clsBtn).join('')}</div>
    <p class="vis-cap"><b>Alasan</b></p>
    <div class="f3-reasons">${c.reasons.map(reasonBtn).join('')}</div>
    ${BF3.cDone ? '' : `<div class="btn-row">
      <button class="btn btn-primary" id="f3-c-check">Periksa jawaban</button>
      <button class="btn btn-ghost" id="f3-c-hint">${BF3.cHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button>
    </div>`}
    ${BF3.cHint && !BF3.cDone ? `<div class="hint-box"><b>Petunjuk</b><p>Urutkan pertanyaannya: (1) Apakah padatannya menghantarkan listrik? Jika ya, kemungkinan logam. (2) Jika tidak, apakah lelehan atau larutannya menghantarkan? Jika ya, kemungkinan ion. (3) Jika tidak keduanya dan titik lelehnya rendah, kemungkinan kovalen.</p></div>` : ''}
    ${check}${BF3.cFb ? bf3Feedback(BF3.cFb) : ''}${BF3.cDone ? `<p class="vis-cap">${c.explain}</p>` : ''}${next}
  </section>`;
}

/* ---------- Bagian B: urutkan dan pasangkan ---------- */
function bf3SortHTML(t) {
  const val = k => t.items.find(x => x.k === k).v;
  const remaining = t.shown.filter(k => !BF3.order.includes(k));
  const dirTxt = t.dir === 'tertinggi' ? 'tertinggi' : 'terendah';
  const res = BF3.tRes;
  const check = res ? `<ul class="plain f1-list bf3-check">
      ${res.rows.map((r, i) => `<li>${bf3Mark(r.ok)} Posisi ${i + 1}: ${r.want}</li>`).join('')}
    </ul>` : '';
  return `<p class="q-ind">Bagian B · Urutkan dan Pasangkan · soal ${BF3.ti + 1} dari ${BOSS_F3.N_TASK} (maks. 5 poin)</p>
    <h2 class="q-text">${t.title}</h2>
    <p class="vis-cap">Data titik leleh: ${t.items.map(x => `${x.k} ± ${x.v.toLocaleString('id-ID')} °C`).join(' · ')}. Ketuk zat satu per satu. Posisi 1 adalah zat dengan nilai ${dirTxt}. Ketuk zat di daftar susunan untuk mengembalikannya.</p>
    <div class="f3-slots">${BF3.order.map((k, i) => `<button class="btn btn-primary f3-chip" data-unpick="${i}" ${BF3.tDone ? 'disabled' : ''}>${i + 1}. ${k}</button>`).join('') || '<span class="vis-cap">Belum ada zat yang disusun.</span>'}</div>
    <p class="vis-cap">Pilihan zat:</p>
    <div class="btn-row">${remaining.map(k => `<button class="btn btn-ghost f3-chip" data-pick="${k}" ${BF3.tDone ? 'disabled' : ''}>${k}</button>`).join('')}</div>
    ${check}`;
}
function bf3PairHTML(t) {
  const res = BF3.tRes;
  const label = jenis => BOSS_F3.CLASS[jenis];
  const check = res ? `<ul class="plain f1-list bf3-check">
      ${res.rows.map(r => `<li>${bf3Mark(r.ok)} ${r.f} → ${label(r.want)}</li>`).join('')}
    </ul>` : '';
  const leftHTML = t.leftShown.map(f => {
    const got = BF3.pairMap[f];
    const sel = BF3.pairSel === f;
    return `<button class="btn ${sel ? 'btn-primary' : 'btn-ghost'} f3-chip" data-left="${f}" ${BF3.tDone ? 'disabled' : ''}>${f}${got ? ` → ${label(got)}` : ''}</button>`;
  }).join('');
  const rightHTML = t.rightShown.map(jenis => `<button class="btn btn-ghost f3-chip" data-right="${jenis}" ${BF3.tDone ? 'disabled' : ''}>${label(jenis)}</button>`).join('');
  return `<p class="q-ind">Bagian B · Urutkan dan Pasangkan · soal ${BF3.ti + 1} dari ${BOSS_F3.N_TASK} (maks. 5 poin)</p>
    <h2 class="q-text">${t.title}</h2>
    <p class="vis-cap">Ketuk zat di kiri, lalu ketuk jenisnya di kanan. Ketuk zat yang sudah dipasangkan untuk membatalkannya.</p>
    <div class="btn-row">${leftHTML}</div>
    <div class="btn-row">${rightHTML}</div>
    ${check}`;
}
function bf3TaskHTML() {
  const t = BF3.set.tasks[BF3.ti];
  const body = t.kind === 'sort' ? bf3SortHTML(t) : bf3PairHTML(t);
  const actions = BF3.tDone ? '' : `<div class="btn-row">
      <button class="btn btn-primary" id="f3-t-check">Periksa jawaban</button>
      <button class="btn btn-ghost" id="f3-t-hint">${BF3.tHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button>
    </div>`;
  const hint = BF3.tHint && !BF3.tDone ? `<div class="hint-box"><b>Petunjuk</b><p>${t.kind === 'sort'
    ? 'Mulai dari zat dengan nilai titik leleh paling ekstrem (paling tinggi jika soal meminta tertinggi). Isi posisi 1 dulu, lalu cari nilai berikutnya. Ingat, ikatan ion membuat titik leleh sangat tinggi.'
    : 'Mulai dari yang paling pasti: logam + nonlogam (contoh NaCl, MgO) = ion; nonlogam + nonlogam (contoh CH₄, CCl₄) = kovalen; unsur logam tunggal (Mg, Al) = logam.'}</p></div>` : '';
  const next = BF3.tDone
    ? `<div class="btn-row"><button class="btn btn-primary" id="f3-t-next">${BF3.ti === BOSS_F3.N_TASK - 1 ? 'Lihat hasil Fase 3' : 'Soal berikutnya'}</button></div>` : '';
  const ex = BF3.tDone ? `<p class="vis-cap">${t.explain}</p>` : '';
  return `<section class="card f1-task">${body}${actions}${hint}${BF3.tFb ? bf3Feedback(BF3.tFb) : ''}${ex}${next}</section>`;
}

/* ---------- Penilaian dan aksi ---------- */
function bf3CheckCase() {
  if (BF3.cDone) return;
  if (!BF3.pick.cls || BF3.pick.reason === null) {
    BF3.cFb = { status:'kurang', title:'Lengkapi dulu', msg:'Pilih jenis zat dan alasannya sebelum memeriksa.' };
    bf3Render(); return;
  }
  const c = BF3.set.cases[BF3.ci];
  const r = BOSS_F3.evalCase(c, BF3.pick);
  BF3.cRes = r; BF3.cDone = true; BF3.cPts[BF3.ci] = r.score;
  BF3.cStatus[BF3.ci] = r.full ? 'benar' : r.score > 0 ? 'hampir' : 'hangus';
  if (r.full) BF3.cFb = { status:'benar', title:'Tepat! +5 poin', msg:'Jenis dan alasannya tepat.' };
  else if (r.score > 0) BF3.cFb = { status:'hampir', title:'Jenis tepat, alasan belum. +3 poin', msg:'Jenisnya benar. Pelajari lagi alasan yang paling tepat.' };
  else BF3.cFb = { status:'salah', title:'Soal hangus. 0 poin', msg:'Jenis zat yang dipilih belum sesuai dengan sifatnya.' };
  Sound.play(r.full ? 'correct' : r.score > 0 ? 'tap' : 'wrong');
  bf3Render();
}
function bf3CheckTask() {
  if (BF3.tDone) return;
  const t = BF3.set.tasks[BF3.ti];
  if (t.kind === 'sort') {
    if (BF3.order.length < t.items.length) { BF3.tFb = { status:'kurang', title:'Susun semua zat dulu', msg:`Baru ${BF3.order.length} dari ${t.items.length} zat yang disusun.` }; bf3Render(); return; }
    BF3.tRes = BOSS_F3.evalSort(t, BF3.order);
  } else {
    if (Object.keys(BF3.pairMap).length < t.pairs.length) { BF3.tFb = { status:'kurang', title:'Pasangkan semua dulu', msg:`Baru ${Object.keys(BF3.pairMap).length} dari ${t.pairs.length} zat yang dipasangkan.` }; bf3Render(); return; }
    BF3.tRes = BOSS_F3.evalPair(t, BF3.pairMap);
  }
  const r = BF3.tRes;
  BF3.tDone = true; BF3.tPts[BF3.ti] = r.score;
  BF3.tStatus[BF3.ti] = r.full ? 'benar' : r.score > 0 ? 'hampir' : 'hangus';
  const detail = `Benar: ${r.correct} dari ${t.kind === 'sort' ? t.items.length : t.pairs.length}.`;
  if (r.full) BF3.tFb = { status:'benar', title:'Tepat! +5 poin', msg:detail };
  else if (r.score > 0) BF3.tFb = { status:'hampir', title:`Sebagian benar. +${r.score} poin`, msg:detail };
  else BF3.tFb = { status:'salah', title:'Soal hangus. 0 poin', msg:detail };
  Sound.play(r.full ? 'correct' : r.score > 0 ? 'tap' : 'wrong');
  bf3Render();
}

/* ---------- Ringkasan ---------- */
function bf3SelesaiHTML() {
  const a = bf3Sum(BF3.cPts), b = bf3Sum(BF3.tPts), total = a + b;
  const msg = total >= 30 ? 'Kamu detektif kimia yang handal!' : total >= 20 ? 'Bagus. Ulangi untuk memperkuat sifat zat yang belum tepat.' : 'Ulangi dan perhatikan sifat ikatan ion, kovalen, dan logam.';
  const iconOf = s => (s === 'benar' ? '✓' : s === 'hampir' ? '~' : '✗');
  const cls = s => (s === 'benar' ? 'ok' : s === 'hampir' ? 'warm' : 'bad');
  const rows = BF3.set.cases.map((c, i) => `<li><span class="mark ${cls(BF3.cStatus[i])}">${iconOf(BF3.cStatus[i])}</span> Kasus ${i + 1}: <b>${BF3.cPts[i] || 0}</b> poin</li>`).join('')
    + BF3.set.tasks.map((t, i) => `<li><span class="mark ${cls(BF3.tStatus[i])}">${iconOf(BF3.tStatus[i])}</span> ${t.kind === 'sort' ? 'Urutkan' : 'Pasangkan'} ${i + 1}: <b>${BF3.tPts[i] || 0}</b> poin</li>`).join('');
  return `<section class="card result-card">
    <span class="badge gold">Fase 3 selesai</span>
    <div class="big-score">${total}<small>/35</small></div>
    <h2>${msg}</h2>
    <p class="best">Detektif: <b>${a}</b> dari ${BOSS_F3.MAX_A} · Urutkan dan Pasangkan: <b>${b}</b> dari ${BOSS_F3.MAX_B}</p>
    <ul class="plain f1-list" style="text-align:left;margin:14px auto;max-width:420px">${rows}</ul>
    <p class="vis-cap">Skor Fase 3 tersimpan di perangkat ini.</p>
    <div class="btn-row" style="justify-content:center">
      <button class="btn btn-ghost" id="f3-again">Ulangi Fase 3</button>
      <button class="btn btn-primary" data-go="dashboard">Kembali ke dashboard</button>
    </div>
  </section>`;
}

/* ---------- Render dan aksi ---------- */
function renderBossF3(root) {
  bf3Root = root;
  if (!BF3.set) bf3Reset();
  const total = bf3Total();
  const stageTitle = BF3.stage === 'selesai' ? 'Fase 3 selesai' : BF3.stage === 'kasus' ? 'Detektif Zat Misterius' : 'Urutkan dan Pasangkan';
  const body = BF3.stage === 'kasus' ? bf3CaseHTML() : BF3.stage === 'urut' ? bf3TaskHTML() : bf3SelesaiHTML();
  root.innerHTML = `<div class="view quiz">
    <header class="quiz-head">
      <div><span class="badge gold">Final Boss · Fase 3 dari 3</span><h1>${stageTitle}</h1></div>
      <div class="score-pill"><b>${total}</b><span>dari 35</span></div>
    </header>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="35" aria-valuenow="${total}"><i style="width:${Math.round(total / 35 * 100)}%"></i></div>
    ${body}
  </div>`;
  bf3Bind(root);
}
function bf3Render() { if (bf3Root) renderBossF3(bf3Root); }

function bf3Bind(root) {
  const by = (id, fn) => { const el = root.querySelector('#' + id); if (el) el.addEventListener('click', fn); };

  /* Bagian A */
  root.querySelectorAll('[data-cls]').forEach(el => el.addEventListener('click', () => {
    if (BF3.cDone) return; BF3.pick.cls = el.dataset.cls; BF3.cFb = null; bf3Render();
  }));
  root.querySelectorAll('[data-reason]').forEach(el => el.addEventListener('click', () => {
    if (BF3.cDone) return; BF3.pick.reason = +el.dataset.reason; BF3.cFb = null; bf3Render();
  }));
  by('f3-c-check', () => bf3CheckCase());
  by('f3-c-hint', () => { BF3.cHint = !BF3.cHint; bf3Render(); });
  by('f3-c-next', () => {
    if (BF3.ci < BF3.set.cases.length - 1) { BF3.ci++; bf3ResetCase(); }
    else { BF3.stage = 'urut'; BF3.ti = 0; bf3ResetTask(); }
    bf3Render();
  });

  /* Bagian B: urutkan */
  root.querySelectorAll('[data-pick]').forEach(el => el.addEventListener('click', () => {
    if (BF3.tDone) return; BF3.order.push(el.dataset.pick); BF3.tFb = null; bf3Render();
  }));
  root.querySelectorAll('[data-unpick]').forEach(el => el.addEventListener('click', () => {
    if (BF3.tDone) return; BF3.order.splice(+el.dataset.unpick, 1); BF3.tFb = null; bf3Render();
  }));

  /* Bagian B: pasangkan */
  root.querySelectorAll('[data-left]').forEach(el => el.addEventListener('click', () => {
    if (BF3.tDone) return;
    const f = el.dataset.left;
    if (BF3.pairMap[f]) { delete BF3.pairMap[f]; BF3.pairSel = null; }
    else BF3.pairSel = BF3.pairSel === f ? null : f;
    BF3.tFb = null; bf3Render();
  }));
  root.querySelectorAll('[data-right]').forEach(el => el.addEventListener('click', () => {
    if (BF3.tDone || !BF3.pairSel) return;
    const jenis = el.dataset.right;
    const taken = Object.entries(BF3.pairMap).find(([, v]) => v === jenis);
    if (taken) delete BF3.pairMap[taken[0]];   // satu jenis hanya untuk satu zat
    BF3.pairMap[BF3.pairSel] = jenis; BF3.pairSel = null; BF3.tFb = null; bf3Render();
  }));

  by('f3-t-check', () => bf3CheckTask());
  by('f3-t-hint', () => { BF3.tHint = !BF3.tHint; bf3Render(); });
  by('f3-t-next', () => {
    if (BF3.ti < BOSS_F3.N_TASK - 1) { BF3.ti++; bf3ResetTask(); }
    else {
      BF3.stage = 'selesai';
      bossRecordPhase('bossF3', bf3Total());
      Sound.play('win');
    }
    bf3Render();
  });
  by('f3-again', () => { bf3Reset(); bf3Render(); });
}

/* ---------- Skor Final Boss per fase ----------
   Tiap fase menyimpan skor terbaik, skor terakhir, dan jumlah percobaan (bossF1, bossF2, bossF3).
   Skor Final Boss (maks. 100) = jumlah skor terbaik ketiga fase. Total ini dikirim ke missions.boss
   dengan bentuk yang sama seperti sebelumnya (best, last, attempts), sehingga peringkat dan CSV tidak berubah. */
function bossRecordPhase(key, total) {
  Store.update(s => {
    const p = s[key] || {};
    s[key] = { best: Math.max(p.best || 0, total), last: total, attempts: (p.attempts || 0) + 1, updatedAt: Date.now() };
  });
  bossSyncTotal();
}
function bossSyncTotal() {
  const s = Store.get();
  const ph = ['bossF1', 'bossF2', 'bossF3'].map(k => s[k] || {});
  const rec = {
    done: ph.every(p => (p.attempts || 0) > 0),
    best: ph.reduce((t, p) => t + (p.best || 0), 0),
    last: ph.reduce((t, p) => t + (p.last || 0), 0),
    attempts: Math.max(0, ...ph.map(p => p.attempts || 0)),
    weak: ((s.missions || {}).boss || {}).weak || []
  };
  Store.update(x => { x.missions = x.missions || {}; x.missions.boss = rec; });
  ClassSync.submit('boss', rec);
}

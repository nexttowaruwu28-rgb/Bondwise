/* views/boss.js – Final Boss Fase 1: Rakit Senyawa (Bagian A) dan Pindahkan Elektron (Bagian B).
   Sentuh: tarik kartu atau elektron ke tujuan, atau ketuk untuk memilih. Penilaian ada di data/boss.js.
   Progres Fase 1 disimpan di memori halaman; skor terbaik disimpan di perangkat (Store.bossF1). */
const BF1 = {};
let bf1Root = null, bf1JustDragged = false;

function bf1Reset() {
  Object.assign(BF1, {
    stage: 'rakit',                       // 'rakit' | 'elektron' | 'selesai'
    ri: 0, tray: {}, rWrong: 0, rBest: [0, 0, 0, 0], rFb: null, rHint: false, rFinished: false,
    ei: 0, eAtoms: BOSS_F1.newElek(BOSS_F1.ELEK_TASKS[0]), eWrong: 0, eSel: null,
    eFb: null, eHint: false, eBest: [0, 0], eFinished: false
  });
}
const bf1Total = () => BF1.rBest.reduce((a, b) => a + b, 0) + BF1.eBest.reduce((a, b) => a + b, 0);

/* Seret elemen ke tujuan dengan pointer (jari atau mouse). Bila tidak digeser, dianggap ketukan biasa. */
function bf1Drag(el, onDrop) {
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.textContent = el.dataset.label || '●';
    document.body.appendChild(ghost);
    const place = ev => { ghost.style.transform = `translate(${ev.clientX - 28}px, ${ev.clientY - 28}px)`; };
    const sx = e.clientX, sy = e.clientY;
    let moving = false;
    place(e);
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', cleanup);
      ghost.remove();
    };
    const onMove = ev => {
      if (!moving && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moving = true;
      if (moving) { ev.preventDefault(); place(ev); }
    };
    const onUp = ev => {
      const hit = moving ? document.elementFromPoint(ev.clientX, ev.clientY) : null;
      cleanup();
      if (!moving) return;
      bf1JustDragged = true;
      setTimeout(() => { bf1JustDragged = false; }, 300);
      if (hit) onDrop(hit);
    };
    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', cleanup);
  });
}

function bf1Feedback(f) {
  if (!f) return '';
  const cls = f.status === 'benar' ? 'ok' : f.status === 'hampir' ? 'warm' : 'bad';
  return `<div class="feedback ${cls}" role="status"><b>${f.title}</b><p>${f.msg}</p></div>`;
}

/* ---------- Bagian A: rakit ---------- */
function bf1RakitHTML() {
  const T = BOSS_F1.RAKIT_TASKS[BF1.ri], cat = BOSS_F1.CARD[T.cation], an = BOSS_F1.CARD[T.anion];
  const net = BOSS_F1.CARDS.reduce((s, c) => s + (BF1.tray[c.id] || 0) * c.charge, 0);
  const chips = BOSS_F1.CARDS.filter(c => BF1.tray[c.id])
    .map(c => `<button class="tray-chip" data-remove="${c.id}" aria-label="Keluarkan satu ${c.label}">${c.label}<span>×${BF1.tray[c.id]}</span></button>`).join('');
  const next = BF1.rFinished
    ? `<div class="btn-row"><button class="btn btn-primary" id="f1-next">${BF1.ri === 3 ? 'Lanjut ke Bagian B' : 'Tugas berikutnya'}</button></div>` : '';
  return `<section class="card f1-task">
    <p class="q-ind">Bagian A · Rakit Senyawa · tugas ${BF1.ri + 1} dari 4 (maks. 5 poin)</p>
    <h2 class="q-text">Rakit <b>${T.target}</b> dari ${cat.label} dan ${an.label}</h2>
    <p class="vis-cap">Muatan total harus nol. Seret kartu ke area rakit, atau ketuk kartu untuk menambahkannya.</p>
    <div class="ion-deck">${BOSS_F1.CARDS.map(c => `<button class="ion-card drag-src ${c.charge > 0 ? 'pos' : 'neg'}" data-card="${c.id}" data-label="${c.label}" aria-label="Kartu ${c.label}, ${c.name}"><span class="ion-lbl">${c.label}</span><small>${c.name}</small></button>`).join('')}</div>
    <div class="tray" data-tray>${chips || '<span class="tray-empty">Area rakit kosong. Seret kartu ke sini.</span>'}</div>
    <p class="netline">Muatan total: <b>${BOSS_F1.fmtCharge(net)}</b></p>
    <div class="btn-row">
      <button class="btn btn-primary" id="r-check" ${BF1.rFinished ? 'disabled' : ''}>Periksa rakitan</button>
      <button class="btn btn-ghost" id="r-clear" ${BF1.rFinished ? 'disabled' : ''}>Kosongkan</button>
      <button class="btn btn-ghost" id="r-hint">${BF1.rHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button>
    </div>
    ${BF1.rHint ? `<div class="hint-box"><b>Petunjuk</b><p>${T.hint}</p></div>` : ''}
    ${bf1Feedback(BF1.rFb)}${next}
  </section>`;
}

function bf1Add(id) {
  if (BF1.rFinished) return;
  const n = BF1.tray[id] || 0;
  if (n >= 6) return;
  BF1.tray[id] = n + 1;
  BF1.rFb = null;
  bf1Render();
}

function bf1Check() {
  const T = BOSS_F1.RAKIT_TASKS[BF1.ri];
  const r = BOSS_F1.evalRakit(T, BF1.tray);
  if (r.status === 'benar') {
    const pts = BOSS_F1.scoreRakit('benar', BF1.rWrong);
    BF1.rBest[BF1.ri] = Math.max(BF1.rBest[BF1.ri], pts);
    BF1.rFinished = true;
    BF1.rFb = { status:'benar', title:`Tepat! +${pts} poin`, msg: r.msg };
    Sound.play('correct');
  } else {
    let title = 'Belum tepat';
    if (r.status === 'hampir') {
      const pts = BOSS_F1.scoreRakit('hampir');
      BF1.rBest[BF1.ri] = Math.max(BF1.rBest[BF1.ri], pts);
      title = `Hampir! Sudah dapat ${pts} poin`;
    }
    if (r.status !== 'kurang') BF1.rWrong++;
    BF1.rFb = { status: r.status, title, msg: r.msg };
    Sound.play('wrong');
  }
  bf1Render();
}

/* ---------- Bagian B: pindah elektron ---------- */
function bf1AtomHTML(a) {
  const ch = BOSS_F1.atomCharge(a);
  const tag = ch ? `<span class="ion-tag">${BOSS_F1.ionLabel(a.el, ch)}</span>` : '';
  let dots;
  if (a.metal) {
    dots = Array.from({ length: a.out }, () => `<span class="e-token drag-src" data-from="${a.id}" aria-label="Elektron dari ${a.el}">●</span>`).join('')
      || '<span class="muted">tidak ada elektron valensi</span>';
  } else {
    dots = Array.from({ length: a.out }, () => '<span class="e-fixed">●</span>').join('')
      + Array.from({ length: Math.max(0, 8 - a.out) }, () => '<span class="e-slot"></span>').join('');
  }
  const cls = ['atom', a.metal ? 'metal' : 'nonmetal', BF1.eSel === a.id ? 'sel' : '', BF1.eFinished ? 'done' : ''].join(' ');
  return `<div class="${cls}" data-atom="${a.id}" role="button" tabindex="0" aria-label="Atom ${a.el}, ${a.out} elektron valensi">
    <div class="atom-sym">${a.el}</div>
    <div class="atom-out">${dots}</div>
    <div class="atom-cap">${a.metal ? 'logam' : 'nonlogam'} · valensi ${a.out}</div>
    ${tag}
  </div>`;
}

function bf1ElekHTML() {
  const T = BOSS_F1.ELEK_TASKS[BF1.ei];
  const guide = BF1.eSel
    ? `Atom ${BF1.eSel} dipilih. Ketuk atom nonlogam tujuan, atau seret elektron ke sana.`
    : 'Seret satu elektron (●) dari atom logam ke atom nonlogam, atau ketuk atom logam lalu atom tujuannya.';
  const next = BF1.eFinished
    ? `<div class="btn-row"><button class="btn btn-primary" id="e-next">${BF1.ei === 1 ? 'Lihat hasil Fase 1' : 'Tugas berikutnya'}</button></div>` : '';
  return `<section class="card f1-task">
    <p class="q-ind">Bagian B · Pindahkan Elektron · tugas ${BF1.ei + 1} dari 2 (maks. 5 poin)</p>
    <h2 class="q-text">${T.title}</h2>
    <p class="vis-cap">${guide}</p>
    <div class="atoms">${BF1.eAtoms.map(bf1AtomHTML).join('')}</div>
    <div class="btn-row"><button class="btn btn-ghost" id="e-hint">${BF1.eHint ? 'Sembunyikan petunjuk' : 'Petunjuk'}</button></div>
    ${BF1.eHint ? `<div class="hint-box"><b>Petunjuk</b><p>${T.hint}</p></div>` : ''}
    ${bf1Feedback(BF1.eFb)}${next}
  </section>`;
}

function bf1Move(from, to) {
  if (BF1.eFinished) return;
  const T = BOSS_F1.ELEK_TASKS[BF1.ei];
  BF1.eSel = null;
  const r = BOSS_F1.moveElek(BF1.eAtoms, from, to);
  if (r.status === 'abaikan') { bf1Render(); return; }
  if (r.status === 'salah') {
    BF1.eWrong++;
    BF1.eFb = { status:'salah', title:'Belum tepat', msg: r.msg };
    Sound.play('wrong');
    bf1Render();
    return;
  }
  BF1.eFb = { status:'benar', title:'Elektron berpindah', msg: r.msg };
  Sound.play('tap');
  if (BOSS_F1.eleDone(BF1.eAtoms)) {
    const pts = BOSS_F1.scoreElek(BF1.eWrong);
    BF1.eBest[BF1.ei] = Math.max(BF1.eBest[BF1.ei], pts);
    BF1.eFinished = true;
    BF1.eFb = { status:'benar', title:`Tuntas! +${pts} poin`, msg: T.explain };
    Sound.play('correct');
  }
  bf1Render();
}

function bf1AtomTap(id) {
  if (BF1.eFinished) return;
  const a = BF1.eAtoms.find(x => x.id === id);
  if (!BF1.eSel) {
    if (a.metal && a.out > 0) BF1.eSel = id;
    else BF1.eFb = { status:'salah', title:'Pilih sumber dulu', msg: a.metal ? `${a.el} sudah tidak punya elektron untuk dilepas.` : 'Pilih atom logam dulu sebagai sumber elektron.' };
    bf1Render();
    return;
  }
  if (BF1.eSel === id) { BF1.eSel = null; bf1Render(); return; }
  bf1Move(BF1.eSel, id);
}

/* ---------- Ringkasan ---------- */
function bf1SelesaiHTML() {
  const r = BF1.rBest.reduce((a, b) => a + b, 0), e = BF1.eBest.reduce((a, b) => a + b, 0), total = r + e;
  const msg = total >= 27 ? 'Rakitan dan muatanmu sudah tepat!' : total >= 18 ? 'Bagus. Ulangi bagian yang masih kurang.' : 'Ulangi dan perhatikan muatan tiap ion.';
  return `<section class="card result-card">
    <span class="badge gold">Fase 1 selesai</span>
    <div class="big-score">${total}<small>/30</small></div>
    <h2>${msg}</h2>
    <p class="best">Bagian A (rakit): <b>${r}</b> dari ${BOSS_F1.MAX_RAKIT} · Bagian B (elektron): <b>${e}</b> dari ${BOSS_F1.MAX_ELEK}</p>
    <p class="vis-cap">Skor Fase 1 tersimpan di perangkat ini. Fase 2 dan 3 akan menyusul.</p>
    <div class="btn-row" style="justify-content:center">
      <button class="btn btn-ghost" id="f1-again">Ulangi Fase 1</button>
      <button class="btn btn-primary" data-go="dashboard">Kembali ke dashboard</button>
    </div>
  </section>`;
}

/* ---------- Render dan pengikatan kejadian ---------- */
function renderBossF1(root) {
  bf1Root = root;
  if (!BF1.eAtoms) bf1Reset();
  const total = bf1Total();
  const body = BF1.stage === 'rakit' ? bf1RakitHTML() : BF1.stage === 'elektron' ? bf1ElekHTML() : bf1SelesaiHTML();
  root.innerHTML = `<div class="view quiz">
    <header class="quiz-head">
      <div><span class="badge gold">Final Boss · Fase 1 dari 3</span><h1>${BF1.stage === 'selesai' ? 'Fase 1 selesai' : 'Rakit Senyawa dan Elektron'}</h1></div>
      <div class="score-pill"><b>${total}</b><span>dari 30</span></div>
    </header>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${total}"><i style="width:${Math.round(total / 30 * 100)}%"></i></div>
    ${body}
  </div>`;
  bf1Bind(root);
}

function bf1Render() { if (bf1Root) renderBossF1(bf1Root); }

function bf1Bind(root) {
  const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => el.addEventListener('click', e => { if (bf1JustDragged) return; fn(el, e); }));
  const byId = (id, fn) => { const el = root.querySelector('#' + id); if (el) el.addEventListener('click', fn); };

  /* Bagian A */
  root.querySelectorAll('.ion-card').forEach(el => {
    bf1Drag(el, under => { if (under.closest('[data-tray]')) bf1Add(el.dataset.card); });
  });
  on('.ion-card', el => bf1Add(el.dataset.card));
  on('[data-remove]', el => {
    const id = el.dataset.remove; BF1.tray[id]--; if (BF1.tray[id] <= 0) delete BF1.tray[id];
    BF1.rFb = null; bf1Render();
  });
  byId('r-check', () => bf1Check());
  byId('r-clear', () => { BF1.tray = {}; BF1.rFb = null; bf1Render(); });
  byId('r-hint', () => { BF1.rHint = !BF1.rHint; bf1Render(); });
  byId('f1-next', () => {
    BF1.rFinished = false; BF1.rFb = null; BF1.rHint = false; BF1.rWrong = 0; BF1.tray = {};
    if (BF1.ri < 3) BF1.ri++;
    else BF1.stage = 'elektron';
    bf1Render();
  });

  /* Bagian B */
  root.querySelectorAll('.e-token').forEach(el => {
    bf1Drag(el, under => {
      const t = under.closest('[data-atom]');
      if (t) bf1Move(el.dataset.from, t.dataset.atom);
    });
  });
  on('[data-atom]', el => bf1AtomTap(el.dataset.atom));
  root.querySelectorAll('[data-atom]').forEach(el => el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bf1AtomTap(el.dataset.atom); }
  }));
  byId('e-hint', () => { BF1.eHint = !BF1.eHint; bf1Render(); });
  byId('e-next', () => {
    if (BF1.ei < 1) {
      BF1.ei++;
      BF1.eAtoms = BOSS_F1.newElek(BOSS_F1.ELEK_TASKS[BF1.ei]);
      Object.assign(BF1, { eWrong: 0, eSel: null, eFb: null, eHint: false, eFinished: false });
    } else {
      BF1.stage = 'selesai';
      const total = bf1Total(), prev = (Store.get().bossF1 || {}).best || 0;
      Store.update(s => { s.bossF1 = { best: Math.max(prev, total), updatedAt: Date.now() }; });
      Sound.play('win');
    }
    bf1Render();
  });

  /* Ringkasan */
  byId('f1-again', () => { bf1Reset(); bf1Render(); });
}

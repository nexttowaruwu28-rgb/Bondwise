/* views/misi.js – mesin kuis untuk misi ion, kovalen, dan logam.
   Sesi (soal, jawaban, posisi) disimpan di localStorage sehingga bisa dilanjutkan setelah refresh. */
const LETTERS = ['A', 'B', 'C', 'D'];

function renderMisi(root, ctx, id) {
  const mission = id === 'boss' ? BOSS_META : MISSIONS.find(m => m.id === id);
  const indLabel = q => q.custom ? (q.topic || 'Soal dari guru') : (q.src ? MISSIONS.find(m => m.id === q.src) : mission).indicators[q.ind];
  if (id === 'boss' && !MISSIONS.every(m => missionStatus(m.id).done)) {
    root.innerHTML = `<div class="view"><section class="card placeholder"><span class="badge gold">Terkunci</span><h2>Final Boss belum terbuka</h2>
      <p>Selesaikan ketiga misi lebih dulu: ikatan ion, kovalen, dan logam.</p>
      <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="dashboard">Ke dashboard misi</button></div></section></div>`;
    return;
  }
  if (id !== 'boss' && REQUIRE_MATERI && !(Store.get().materi || {})[id] && !(Store.get().sessions || {})[id] && !(Store.get().missions[id] || {}).done) {
    root.innerHTML = `<div class="view"><section class="card placeholder"><span class="badge gold">Baca materi dulu</span><h2>${mission.title}</h2>
      <p>Sebelum mengerjakan soal, baca materi ikatan ini dan tandai sudah dibaca. Soal-soal misi ini diambil dari materi tersebut.</p>
      <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="materi-${id}">Buka materi</button><button class="btn btn-ghost" data-go="dashboard">Kembali</button></div></section></div>`;
    return;
  }
  let sess = (Store.get().sessions || {})[id];
  let waiting = false;
  if (!sess) {
    const fresh = () => ({ qs: buildQuizFromConfig(id, Store.get().classCfg), idx: 0, picks: [], recorded: false });
    if (Store.role() === 'siswa') {   // siswa: ambil pengaturan soal terbaru dari kelas dulu
      waiting = true;
      root.innerHTML = '<div class="view"><section class="card placeholder"><h2>Menyiapkan soal…</h2><p>Mengambil pengaturan soal dari kelasmu.</p></section></div>';
      ClassSync.refresh().finally(() => { if ((location.hash || '').slice(1) !== id) return; sess = fresh(); persist(); draw(); });
    } else { sess = fresh(); persist(); }
  }

  function persist() { Store.update(s => { s.sessions = s.sessions || {}; s.sessions[id] = sess; }); }
  const scoreNow = () => sess.picks.reduce((t, p, i) => t + (p === sess.qs[i].correct ? POINTS_PER_QUESTION : 0), 0);
  function restart(ask) {
    if (ask && !confirm('Ulangi dengan soal baru? Jawaban saat ini akan dihapus.')) return;
    Store.update(s => { delete s.sessions[id]; });
    renderMisi(root, ctx, id); window.scrollTo(0, 0);
  }

  function drawQuestion() {
    const total = sess.qs.length, q = sess.qs[sess.idx], picked = sess.picks[sess.idx];
    const answered = picked !== undefined, ok = answered && picked === q.correct, last = sess.idx === total - 1;
    const vis = answered && q.after ? q.after : q.visual;
    const visBlock = vis ? `<div class="vis">${vis}</div>` : '';
    const hits = sess.picks.filter((p, i) => p === sess.qs[i].correct).length;
    const hpBlock = id === 'boss' ? `<div class="hp"><span>HP Boss</span><div class="bar hp-bar"><i style="width:${100 - hits * 100 / total}%"></i></div></div>` : '';
    root.innerHTML = `
    <div class="view quiz">
      <header class="quiz-head">
        <div><span class="badge gold">${mission.title}</span><h1>Soal ${sess.idx + 1} dari ${total}</h1></div>
        <div class="score-pill"><b>${scoreNow()}</b><span>skor</span></div>
      </header>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${sess.picks.length}"><i style="width:${Math.round(sess.picks.length / total * 100)}%"></i></div>
      ${hpBlock}
      <section class="card q-card">
        <p class="q-ind">${indLabel(q)}</p>
        <h2 class="q-text">${q.text}</h2>
        ${visBlock}
        <div class="opts${q.imgs ? ' has-img' : ''}">${q.options.map((o, i) => {
          let cls = 'opt'; if (answered) { if (i === q.correct) cls += ' correct'; else if (i === picked) cls += ' wrong'; }
          return `<button class="${cls}" data-i="${i}" ${answered ? 'disabled' : ''}><span class="ltr">${LETTERS[i]}</span><span class="obody">${q.imgs ? `<span class="oimg">${q.imgs[i]}</span>` : ''}<span>${o}</span></span></button>`;
        }).join('')}</div>
        ${answered ? `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? `Tepat! +${POINTS_PER_QUESTION} poin` : `Belum tepat. Jawaban benar: ${LETTERS[q.correct]}`}</b><p>${q.explain}</p></div>` : ''}
      </section>
      <div class="btn-row">
        ${answered ? `<button class="btn btn-primary" id="next">${last ? 'Lihat hasil' : 'Soal berikutnya'}</button>` : ''}
        <button class="btn btn-ghost" id="restart">Ulangi misi</button>
      </div>
    </div>`;
    root.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      if (sess.picks[sess.idx] !== undefined) return;
      const right = +b.dataset.i === q.correct;
      sess.picks[sess.idx] = +b.dataset.i; persist();
      Sound.play(right ? 'correct' : 'wrong'); drawQuestion();
      showPop(right, () => { const f = root.querySelector('.feedback'); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    }));
    const next = root.querySelector('#next');
    if (next) next.addEventListener('click', () => { sess.idx++; persist(); draw(); window.scrollTo(0, 0); });
    root.querySelector('#restart').addEventListener('click', () => restart(true));
  }

  function drawResult() {
    const total = sess.qs.length, max = total * POINTS_PER_QUESTION, score = scoreNow(), boss = id === 'boss';
    const weak = [...new Set(sess.qs.filter((q, i) => sess.picks[i] !== q.correct).map(indLabel))];
    if (!sess.recorded) {
      sess.recorded = true;
      if (score >= BADGE_MIN_SCORE) Sound.play('win');
      Store.update(s => {
        const m = s.missions[id] || {};
        s.missions[id] = { done: true, attempts: (m.attempts || 0) + 1, best: Math.max(m.best || 0, score), last: score, weak };
        s.sessions[id] = sess;
      });
      ClassSync.submit(id, Store.get().missions[id]);
    }
    const best = Store.get().missions[id].best;
    const tier = boss
      ? (score >= BADGE_MIN_SCORE ? ['Final Boss dikalahkan!', 'Kamu menguasai ikatan ion, kovalen, dan logam. Lihat ringkasan hasil dan isi refleksimu.']
        : score >= 60 ? ['Boss hampir tumbang!', 'Baca pembahasan soal yang salah, lalu serang lagi untuk meraih badge Boss Slayer.']
        : ['Boss masih berdiri.', 'Ulangi misi yang masih lemah, lalu hadapi Final Boss sekali lagi. Kamu pasti bisa!'])
      : (score >= BADGE_MIN_SCORE ? ['Misi tuntas dengan gemilang!', 'Konsepmu sudah kuat. Lanjutkan ke misi berikutnya.']
        : score >= 60 ? ['Bagus, tinggal sedikit lagi.', 'Baca ulang pembahasan soal yang salah, lalu coba lagi untuk meraih badge.']
        : ['Jangan menyerah, agen!', 'Pelajari pembahasan di bawah, lalu ulangi misi. Soal yang muncul akan berbeda.']);
    const review = sess.qs.map((q, i) => {
      const good = sess.picks[i] === q.correct;
      return `<details class="rev"><summary><span class="mark ${good ? 'ok' : 'bad'}">${good ? '✓' : '✗'}</span> Soal ${i + 1}: ${indLabel(q)}</summary>
        <p class="rq">${q.text}</p>
        <p><b>Jawabanmu:</b> ${LETTERS[sess.picks[i]]}. ${q.options[sess.picks[i]]}</p>
        <p><b>Jawaban benar:</b> ${LETTERS[q.correct]}. ${q.options[q.correct]}</p>
        <p class="expl">${q.explain}</p></details>`;
    }).join('');
    root.innerHTML = `
    <div class="view quiz">
      <section class="card result-card">
        <span class="badge ${score >= BADGE_MIN_SCORE ? 'gold' : ''}">${score >= BADGE_MIN_SCORE ? 'Badge diraih' : mission.title}</span>
        <div class="big-score">${score}<small>/${max}</small></div>
        <h2>${tier[0]}</h2><p>${tier[1]}</p>
        <p class="best">Skor terbaik: <b>${best}</b></p>
        ${weak.length ? `<div class="weak"><b>Indikator yang perlu diulang</b><ul>${weak.map(w => `<li>${w}</li>`).join('')}</ul></div>` : ''}
        <div class="btn-row" style="justify-content:center">
          <button class="btn btn-primary" id="again">${boss ? 'Ulangi Final Boss' : 'Ulangi misi'}</button>
          ${boss ? '<button class="btn btn-ghost" data-go="hasil">Lihat hasil dan refleksi</button>' : '<button class="btn btn-ghost" data-go="dashboard">Ke dashboard</button>'}
        </div>
      </section>
      <h3 class="rev-title">Pembahasan</h3>${review}
    </div>`;
    root.querySelector('#again').addEventListener('click', () => restart(false));
  }

  function draw() { sess.idx >= sess.qs.length ? drawResult() : drawQuestion(); }
  if (!waiting) draw();
}

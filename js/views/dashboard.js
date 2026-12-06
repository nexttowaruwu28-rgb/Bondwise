/* views/dashboard.js – dashboard tiga misi + gerbang Final Boss */
const MISSION_ICONS = {
  ion:`<svg viewBox="0 0 64 40"><circle cx="18" cy="20" r="13" fill="#198B70"/><circle cx="46" cy="20" r="15" fill="#F4C95D"/><text x="18" y="25" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Poppins">+</text><text x="46" y="26" text-anchor="middle" font-size="18" font-weight="700" fill="#123C35" font-family="Poppins">−</text></svg>`,
  kovalen:`<svg viewBox="0 0 64 40"><circle cx="24" cy="20" r="16" fill="#F4C95D" opacity=".9"/><circle cx="40" cy="20" r="16" fill="#198B70" opacity=".85"/><circle cx="32" cy="14" r="2.6" fill="#123C35"/><circle cx="32" cy="26" r="2.6" fill="#123C35"/></svg>`,
  logam:`<svg viewBox="0 0 64 40"><g fill="#E76F51"><circle cx="12" cy="10" r="6"/><circle cx="32" cy="10" r="6"/><circle cx="52" cy="10" r="6"/><circle cx="22" cy="30" r="6"/><circle cx="42" cy="30" r="6"/></g><g fill="#123C35"><circle cx="22" cy="20" r="2"/><circle cx="42" cy="20" r="2"/><circle cx="32" cy="22" r="2"/></g></svg>`
};

function missionStatus(id) {
  const m = Store.get().missions[id];
  return m && m.done ? { done:true, best:m.best || 0, attempts:m.attempts || 0 } : { done:false, best:0, attempts:0 };
}

function renderDashboard(root, ctx) {
  const p = Store.get().profile;
  const coreDone = MISSIONS.filter(m => missionStatus(m.id).done).length;
  const bossOpen = coreDone === MISSIONS.length;
  const bossDone = missionStatus('boss').done;
  const bossPhaseRow = (key, max, title, route, open) => {
    const r = Store.get()[key] || {};
    const label = r.attempts ? 'Ulangi' : 'Mulai';
    return `<li><span>${title}</span> <span class="muted">${r.best || 0}/${max}</span>
      <button class="btn btn-ghost" data-go="${route}" ${open ? '' : 'disabled'}>${label}</button></li>`;
  };
  const pct = Math.round(Store.completedCount() / 4 * 100);

  const cards = MISSIONS.map(m => {
    const s = missionStatus(m.id);
    const run = (Store.get().sessions || {})[m.id];
    const running = run && !run.recorded;
    const needRead = REQUIRE_MATERI && !((Store.get().materi || {})[m.id]) && !run && !s.done;
    const label = needRead ? 'Baca materi dulu' : running ? 'Lanjutkan misi' : s.done ? 'Lihat hasil' : 'Mulai misi';
    const target = needRead ? 'materi-' + m.id : m.id;
    return `
    <article class="card mission tone-${m.tone}">
      <div class="m-icon">${MISSION_ICONS[m.id]}</div>
      <h3>${m.title}</h3>
      <p class="m-desc">${m.desc}</p>
      <ul class="ind">${m.indicators.map(i => `<li>${i}</li>`).join('')}</ul>
      <button class="link-btn" data-go="materi-${m.id}">Buka materi ikatan ini</button>
      <div class="m-foot">
        ${s.done
          ? `<span class="badge ${s.best >= BADGE_MIN_SCORE ? 'gold' : ''}">Skor terbaik ${s.best}</span>`
          : `<span class="badge">Belum dimulai</span>`}
        <button class="btn ${s.done && !running ? 'btn-ghost' : 'btn-primary'}" data-go="${target}">${label}</button>
      </div>
    </article>`;
  }).join('');

  const boss = `
    <article class="card boss ${bossOpen ? '' : 'is-locked'}">
      <div>
        <span class="badge gold">${bossOpen ? 'Terbuka' : 'Terkunci'}</span>
        <h3>Final Boss</h3>
        <p>${bossOpen
          ? 'Tiga fase berurutan. Skor Final Boss (maks. 100) adalah jumlah skor terbaik tiap fase.'
          : `Selesaikan ${MISSIONS.length - coreDone} misi lagi untuk membuka Final Boss.`}</p>
        <ul class="plain f1-list">
          ${bossPhaseRow('bossF1', 30, 'Fase 1: Rakit Senyawa dan Elektron', 'boss-f1', bossOpen)}
          ${bossPhaseRow('bossF2', 35, 'Fase 2: Struktur Lewis dan Kepolaran', 'boss-f2', bossOpen)}
          ${bossPhaseRow('bossF3', 35, 'Fase 3: Detektif Zat dan Urutkan', 'boss-f3', bossOpen)}
        </ul>
        <p class="vis-cap">Skor Final Boss: <b>${['bossF1', 'bossF2', 'bossF3'].reduce((t, k) => t + ((Store.get()[k] || {}).best || 0), 0)}</b> / 100</p>
      </div>
    </article>`;

  root.innerHTML = `
  <div class="view">
    <header class="page-head">
      <span class="badge gold">Dashboard misi</span>
      <h1>Pusat komando ${esc(p.nama.split(' ')[0])}</h1>
    </header>
    <section class="card progress-card" aria-label="Progres keseluruhan">
      <div class="prog-top"><b>Progres keseluruhan</b><span>${Store.completedCount()} dari 4 tugas selesai</span></div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
      <div class="stats">
        <div class="stat"><b>${Store.totalScore()}</b><span>Total skor</span></div>
        <div class="stat"><b>${Store.badgeCount()}</b><span>Badge</span></div>
        <div class="stat"><b>${pct}%</b><span>Progres</span></div>
      </div>
    </section>
    <div class="grid-3 missions">${cards}</div>
    ${boss}
  </div>`;
}

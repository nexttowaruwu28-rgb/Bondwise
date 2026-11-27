/* views/guruhasil.js – Guru: peringkat siswa per kelas. Siswa: papan peringkat kelas di halaman Hasil. */
const csvCell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };

function renderGuruHasil(root, ctx) {
  const p = Store.get().profile;
  root.innerHTML = '<div class="view"><section class="card placeholder"><h2>Memuat hasil…</h2></section></div>';
  Api.call('listClasses', { token: p.token }).then(lr => {
    if (!lr.ok) { if (lr.error === 'auth') return authLost(); root.innerHTML = `<div class="view"><section class="card placeholder"><h2>${esc(lr.error)}</h2></section></div>`; return; }
    if (!lr.classes.length) { root.innerHTML = '<div class="view"><section class="card placeholder"><h2>Belum ada kelas</h2><p>Buat kelas dulu di Beranda.</p><div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="beranda">Ke Beranda</button></div></section></div>'; return; }
    let code = Store.get().selClass; if (!lr.classes.some(c => c.code === code)) code = lr.classes[0].code;
    Store.update(s => { s.selClass = code; });
    const load = async () => {
      const r = await Api.call('leaderboard', { token: p.token, code });
      if ((location.hash || '').slice(1) !== 'hasil') return;
      if (!r.ok) { if (r.error === 'auth') return authLost(); root.innerHTML = `<div class="view"><section class="card placeholder"><h2>${esc(r.error)}</h2></section></div>`; return; }
      draw(r.rows);
    };
    function draw(rows) {
      const avg = rows.length ? Math.round(rows.reduce((t, r) => t + r.total, 0) / rows.length) : 0, all = rows.filter(r => r.done === 4).length;
      root.innerHTML = `<div class="view"><header class="page-head"><span class="badge gold">Hasil kelas</span><h1>Peringkat siswa</h1></header>
        <section class="card"><div class="toolbar"><label class="sel"><span>Kelas</span><select id="cls">${lr.classes.map(c => `<option value="${c.code}" ${c.code === code ? 'selected' : ''}>${esc(c.name)} (${c.code})</option>`).join('')}</select></label>
          <button class="btn btn-ghost" id="reload">Muat ulang</button><button class="btn btn-ghost" id="csv" ${rows.length ? '' : 'disabled'}>Unduh CSV</button></div>
          <div class="stats"><div class="stat"><b>${rows.length}</b><span>Siswa</span></div><div class="stat"><b>${avg}</b><span>Rata-rata skor</span></div><div class="stat"><b>${all}</b><span>Selesai semua</span></div></div>
          ${rows.length ? `<div class="tbl-wrap"><table class="board"><thead><tr><th>#</th><th>Nama</th><th>Ion</th><th>Kovalen</th><th>Logam</th><th>Boss</th><th>Total</th><th>Badge</th></tr></thead><tbody>${rows.map(r =>
            `<tr class="rk${r.rank <= 3 ? r.rank : ''}"><td><b>${r.rank}</b></td><td>${esc(r.name)}${r.absen ? ` <span class="muted">(${esc(r.absen)})</span>` : ''}</td>${['ion', 'kovalen', 'logam', 'boss'].map(k => `<td>${r.m[k] == null ? '–' : r.m[k]}</td>`).join('')}<td><b>${r.total}</b></td><td>${r.badges}</td></tr>`).join('')}</tbody></table></div>`
            : `<p>Belum ada siswa yang bergabung. Bagikan kode kelas <b>${code}</b>.</p>`}
          <p class="vis-cap">Skor total adalah jumlah skor terbaik dari Misi Ion, Kovalen, Logam, dan Final Boss (maksimal 400). Tanda – berarti belum dikerjakan.</p></section></div>`;
      const sel = root.querySelector('#cls');
      if (sel) sel.addEventListener('change', () => { Store.update(s => { s.selClass = sel.value; }); renderGuruHasil(root, ctx); });
      const rl = root.querySelector('#reload'); if (rl) rl.addEventListener('click', load);
      const cv = root.querySelector('#csv');
      if (cv) cv.addEventListener('click', () => {
        const head = ['Peringkat', 'Nama', 'No Absen', 'Ion', 'Kovalen', 'Logam', 'Boss', 'Total', 'Badge', 'Percobaan'];
        const lines = [head.map(csvCell).join(',')].concat(rows.map(r => [r.rank, r.name, r.absen, r.m.ion, r.m.kovalen, r.m.logam, r.m.boss, r.total, r.badges, Object.values(r.at).reduce((a, b) => a + b, 0)].map(csvCell).join(',')));
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = `hasil-${code}.csv`; a.click();
      });
    }
    load();
  });
}

async function fillStudentBoard(el) {
  const p = Store.get().profile; if (!el || p.role !== 'siswa') return;
  const head = '<h3>Peringkat di kelas</h3>';
  el.innerHTML = head + '<p class="vis-cap">Memuat…</p>';
  await ClassSync.flush();
  const r = await Api.call('leaderboard', { code: p.classCode, sid: p.sid });
  if (!r.ok) { el.innerHTML = head + `<p class="vis-cap">${esc(r.error)}</p>`; return; }
  const me = r.me, rows = r.rows;
  const li = x => `<li class="${x.me ? 'me' : ''}"><span class="rk">${x.rank}</span><span class="nm">${esc(x.name)}${x.me ? ' (kamu)' : ''}</span><span class="pt">${x.total}</span></li>`;
  const crown = '<svg class="pod-crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" fill="#F4C95D" stroke="#123C35" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  /* Podium: tiga teratas (urutan kiri-tengah-kanan = peringkat 2, 1, 3). Tinggi dan warna mengikuti nomor peringkat. */
  const slot = (x, pos, want) => x
    ? `<div class="pod ${pos} r${Math.min(x.rank, 3)}${x.me ? ' me' : ''}">${x.rank === 1 ? crown : ''}<div class="pod-av">${esc((String(x.name).trim()[0] || '?').toUpperCase())}</div><div class="pod-nm">${esc(x.name)}${x.me ? ' (kamu)' : ''}</div><div class="pod-pt">${x.total} poin</div><div class="pod-bar"><b>${x.rank}</b></div></div>`
    : `<div class="pod ${pos} r${want} empty"><div class="pod-av">–</div><div class="pod-nm">belum ada</div><div class="pod-bar"><b>${want}</b></div></div>`;
  const podium = `<div class="podium" role="group" aria-label="Tiga peringkat teratas">${slot(rows[1], 'left', 2)}${slot(rows[0], 'mid', 1)}${slot(rows[2], 'right', 3)}</div>`;
  /* Peringkat 4 dan seterusnya tetap berupa daftar */
  const rest = rows.slice(3, 15), meListed = rows.slice(0, 15).some(x => x.me);
  const list = rest.length || !meListed ? `<ol class="board-list">${rest.map(li).join('')}${meListed ? '' : '<li class="gap">…</li>' + li(me)}</ol>` : '';
  el.innerHTML = head + `<div class="rank-hero"><b>#${me.rank}</b><span>dari ${r.count} siswa · total ${me.total} poin</span></div>` +
    (r.showBoard ? podium + list : '<p class="vis-cap">Gurumu menyembunyikan daftar peringkat. Hanya peringkatmu yang ditampilkan.</p>');
}

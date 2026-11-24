/* views/hasil.js – ringkasan hasil belajar dan refleksi */
const BADGE_NAMES = { ion:'Ion Breaker', kovalen:'Covalent Linker', logam:'Metal Master', boss:'Boss Slayer' };
const LEVELS = [
  { min:90, t:'Master Bondwise',   d:'Pemahamanmu tentang ikatan ion, kovalen, dan logam sangat kuat. Kamu siap membantu temanmu belajar.' },
  { min:75, t:'Ahli Ikatan Kimia', d:'Pemahamanmu sudah baik. Perkuat indikator yang masih salah agar nilaimu semakin sempurna.' },
  { min:60, t:'Agen Terampil',     d:'Kamu sudah menguasai dasar-dasarnya. Ulangi misi yang skornya masih rendah untuk menguatkan konsep.' },
  { min:0,  t:'Agen Pemula',       d:'Ini baru permulaan. Pelajari pembahasan tiap soal, lalu ulangi misi satu per satu.' }
];
const STAR = on => `<svg viewBox="0 0 24 24" width="44" height="44"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${on ? '#F4C95D' : '#d5e5dc'}" stroke="${on ? '#123C35' : '#b9cfc5'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

function renderHasil(root, ctx) {
  const S = Store.get(), p = S.profile;
  const rows = [...MISSIONS.map(m => ({ id:m.id, title:m.title })), { id:'boss', title:'Final Boss' }];
  const info = id => (S.missions[id] && S.missions[id].done) ? S.missions[id] : null;
  const doneN = rows.filter(r => info(r.id)).length;
  const total = Store.totalScore(), max = rows.length * POINTS_PER_QUESTION * 5, pct = Math.round(total / max * 100);
  const lvl = doneN === rows.length ? LEVELS.find(l => pct >= l.min) : null;
  const R = S.reflection || {};

  if (!doneN) {
    root.innerHTML = `<div class="view"><section class="card placeholder"><span class="badge gold">Hasil dan refleksi</span>
      <h2>Belum ada hasil</h2><p>Selesaikan minimal satu misi untuk melihat ringkasan belajarmu.</p>
      <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="dashboard">Ke dashboard misi</button></div></section></div>`;
    return;
  }

  const weakRows = rows.filter(r => info(r.id) && (info(r.id).weak || []).length)
    .map(r => `<li><b>${r.title}</b>: ${info(r.id).weak.join('; ')}</li>`).join('');

  root.innerHTML = `
  <div class="view">
    <header class="page-head">
      <span class="badge gold">Hasil dan refleksi</span>
      <h1>${esc(p.nama)}</h1>
      <p>${esc(p.kelas)}${p.absen ? ' · No. ' + esc(p.absen) : ''}${p.sekolah ? ' · ' + esc(p.sekolah) : ''}</p>
    </header>

    <section class="card lvl-card">
      <p class="lvl-k">${lvl ? 'Tingkat pencapaian' : 'Dalam perjalanan'}</p>
      <h2>${lvl ? lvl.t : `${doneN} dari ${rows.length} tugas selesai`}</h2>
      <div class="big-score">${total}<small>/${max}</small></div>
      <p>${lvl ? lvl.d : 'Selesaikan semua misi dan Final Boss untuk mendapatkan tingkat pencapaianmu.'}</p>
    </section>

    <div class="grid-3 hasil-grid">
      <section class="card">
        <h3>Skor tiap tugas</h3>
        ${rows.map(r => { const m = info(r.id); return `<div class="mrow">
          <div class="mrow-top"><b>${r.title}</b><span>${m ? `${m.best}/100 · ${m.attempts}x percobaan` : 'Belum dikerjakan'}</span></div>
          <div class="bar"><i style="width:${m ? m.best : 0}%"></i></div></div>`; }).join('')}
      </section>
      <section class="card">
        <h3>Badge</h3>
        <div class="badges">${rows.map(r => { const m = info(r.id), on = m && m.best >= BADGE_MIN_SCORE;
          return `<div class="bdg ${on ? 'on' : ''}">${STAR(on)}<b>${BADGE_NAMES[r.id]}</b><span>${on ? 'Diraih' : `Butuh skor ${BADGE_MIN_SCORE}+`}</span></div>`; }).join('')}</div>
      </section>
      <section class="card">
        <h3>Perlu diperkuat</h3>
        ${weakRows ? `<ul class="plain">${weakRows}</ul><p class="vis-cap">Berdasarkan percobaan terakhir tiap tugas.</p>`
                   : '<p>Tidak ada indikator yang salah pada percobaan terakhirmu. Pertahankan!</p>'}
      </section>
    </div>

    ${p.role === 'siswa' ? '<section class="card" id="board" style="margin-top:16px"></section>' : ''}
    <form class="card" id="refl" novalidate style="margin-top:16px">
      <h3>Refleksi belajar</h3>
      <div class="field"><label for="r1">1. Konsep ikatan kimia apa yang paling kamu pahami sekarang?</label>
        <textarea id="r1" name="r1" maxlength="400">${esc(R.r1 || '')}</textarea></div>
      <div class="field"><label for="r2">2. Bagian mana yang masih membingungkan atau ingin kamu pelajari lagi?</label>
        <textarea id="r2" name="r2" maxlength="400">${esc(R.r2 || '')}</textarea></div>
      <div class="field"><label for="r3">3. Apa rencanamu agar pemahamanmu semakin kuat?</label>
        <textarea id="r3" name="r3" maxlength="400">${esc(R.r3 || '')}</textarea></div>
      <fieldset class="field conf"><legend>4. Seberapa yakin kamu memahami ikatan kimia? (1 = belum yakin, 5 = sangat yakin)</legend>
        <div class="pills">${[1,2,3,4,5].map(n => `<label class="pill"><input type="radio" name="conf" value="${n}" ${R.conf == n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
      <div class="btn-row"><button class="btn btn-primary" type="submit">Simpan refleksi</button></div>
      <p class="saved" id="saved" role="status">${R.savedAt ? 'Refleksi tersimpan.' : ''}</p>
    </form>

    <div class="btn-row no-print">
      <button class="btn btn-ghost" id="print">Cetak atau simpan PDF</button>
      <button class="btn btn-ghost" data-go="dashboard">Kembali ke dashboard</button>
      <button class="btn btn-danger" id="wipe">Hapus data dan mulai ulang</button>
    </div>
  </div>`;

  if (p.role === 'siswa') fillStudentBoard(root.querySelector('#board'));
  const form = root.querySelector('#refl');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    Store.update(s => { s.reflection = { r1:(f.get('r1') || '').trim(), r2:(f.get('r2') || '').trim(), r3:(f.get('r3') || '').trim(), conf:f.get('conf') || '', savedAt:Date.now() }; });
    Sound.play('correct');
    root.querySelector('#saved').textContent = 'Refleksi tersimpan. Terima kasih sudah merenung, agen!';
  });
  const pr = root.querySelector('#print'); if (pr) pr.addEventListener('click', () => window.print());
  const wipe = root.querySelector('#wipe');
  if (wipe) wipe.addEventListener('click', () => {
    if (confirm('Hapus identitas, skor, dan refleksi di perangkat ini? Tindakan ini tidak dapat dibatalkan.')) { Store.reset(); ctx.navigate('beranda', true); }
  });
}

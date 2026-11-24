/* views/beranda.js – Beranda: pilih peran (Guru, Siswa, Tamu) dan halaman awal tiap peran */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const moleculeSVG = `
<svg class="hero-art" viewBox="0 0 350 220" role="img" aria-label="Ilustrasi atom natrium memberikan elektron kepada atom klorin">
  <circle cx="80" cy="110" r="52" fill="#198B70"/>
  <circle cx="80" cy="110" r="70" fill="none" stroke="#A8DCC8" stroke-width="2" stroke-dasharray="4 8" class="orbit"/>
  <text x="80" y="118" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="26" fill="#F5F8F3">Na</text>
  <circle cx="262" cy="110" r="62" fill="#F4C95D"/>
  <circle cx="262" cy="110" r="82" fill="none" stroke="#A8DCC8" stroke-width="2" stroke-dasharray="4 8" class="orbit"/>
  <text x="262" y="118" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="26" fill="#123C35">Cl</text>
  <circle cx="134" cy="72" r="9" fill="#E76F51" class="electron"/>
  <text x="170" y="206" text-anchor="middle" font-family="Inter" font-size="13" fill="#A8DCC8">e⁻ berpindah → Na⁺ dan Cl⁻</text>
</svg>`;
const heroHTML = () => `
  <section class="hero">
    <div>
      <div class="chips"><span class="badge gold">E-LKPD Kimia Kelas XI</span><span class="badge">Ikatan Kimia</span></div>
      <h1>BOND<span>WISE</span><br>Chemistry Bond Mission</h1>
      <p>Selesaikan tiga misi ikatan ion, kovalen, dan logam, lalu hadapi Final Boss untuk membuktikan pemahamanmu.</p>
    </div>${moleculeSVG}
  </section>`;

const ROLE_INFO = {
  guru:  { t:'Guru',  d:'Buat kelas, atur soal, lihat peringkat', icon:'<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10.5V15c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5"/>' },
  siswa: { t:'Siswa', d:'Gabung dengan kode kelas dari guru',     icon:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>' },
  tamu:  { t:'Tamu',  d:'Coba tanpa kelas, dengan soal acak',      icon:'<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z"/>' }
};
let berandaRole = 'siswa';

const LOCAL_HINT = 'Kode kelas tidak ditemukan di browser ini. Mode perangkat ini hanya mengenali kelas yang dibuat di browser dan alamat yang sama (127.0.0.1 berbeda dengan localhost, dan jendela InPrivate atau browser lain terpisah). Agar kode berlaku di semua perangkat, jalankan node server.js.';
const modeNoteHTML = chk => chk.mode === 'local'
  ? '<div class="key note"><b>Mode perangkat ini</b><p>Server kelas tidak terdeteksi, jadi data kelas dan peringkat hanya tersimpan di browser ini. Untuk kelas lintas perangkat, jalankan <code>node server.js</code> atau pasang server cloud (lihat PANDUAN-PUBLIKASI.md).</p></div>'
  : chk.ok ? `<p class="vis-cap">Terhubung ke server kelas${chk.mode === 'cloud' ? ' (Google)' : ''}. Kode kelas berlaku di semua perangkat.</p>`
  : `<div class="key note"><b>Server kelas tidak terjangkau</b><p>Periksa koneksi internet. ${chk.mode === 'cloud' ? 'Jika baru dipasang, pastikan alamat di js/config.js benar dan penerapan (deploy) Apps Script diatur untuk "Siapa saja".' : 'Pastikan server.js masih berjalan.'}</p></div>`;

function authLost() {
  Store.reset();
  if (typeof toast === 'function') toast('Sesi guru berakhir. Silakan masuk lagi.');
  location.hash = 'beranda'; route();
}

function roleForm(role) {
  const nama = (id, label) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="nama" autocomplete="name" maxlength="60"><div class="err" id="e-nama"></div></div>`;
  if (role === 'guru') return `<form id="f-role" novalidate>${nama('g-nama', 'Nama guru')}
    <div class="field"><label for="g-pin">PIN (4 sampai 8 angka)</label><input id="g-pin" name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8"><div class="err" id="e-pin"></div></div>
    <div class="field"><label for="g-kode">Kode pendaftaran guru <small style="font-weight:400;color:var(--muted)">(hanya untuk akun baru, jika diminta)</small></label><input id="g-kode" name="secret" autocomplete="off" maxlength="40"><div class="err" id="e-secret"></div></div>
    <p class="vis-cap">Pertama kali masuk dengan nama dan PIN ini, akun dibuat otomatis. Ingat PIN-nya untuk masuk lagi.</p>
    <div class="err" id="e-form"></div><button class="btn btn-primary" type="submit">Masuk sebagai guru</button></form>`;
  if (role === 'siswa') return `<form id="f-role" novalidate>${nama('s-nama', 'Nama lengkap')}
    <div class="row-2"><div class="field"><label for="s-kode">Kode kelas</label><input id="s-kode" name="kode" maxlength="8" autocapitalize="characters" autocomplete="off" class="code-input"><div class="err" id="e-kode"></div></div>
    <div class="field"><label for="s-absen">No. absen</label><input id="s-absen" name="absen" inputmode="numeric" maxlength="3"></div></div>
    <div class="err" id="e-form"></div><button class="btn btn-primary" type="submit">Gabung kelas</button></form>`;
  return `<form id="f-role" novalidate>${nama('t-nama', 'Nama')}
    <div class="row-2"><div class="field"><label for="t-kelas">Kelas</label><input id="t-kelas" name="kelas" value="XI" maxlength="12"></div>
    <div class="field"><label for="t-sekolah">Sekolah</label><input id="t-sekolah" name="sekolah" maxlength="60"></div></div>
    <p class="vis-cap">Sebagai tamu, skormu hanya tersimpan di perangkat ini dan tidak masuk peringkat kelas.</p>
    <button class="btn btn-primary" type="submit">Mulai petualangan</button></form>`;
}

function bindRoleForm(root, ctx) {
  const f = root.querySelector('#f-role'); if (!f) return;
  const setErr = (id, m) => { const e = root.querySelector('#' + id); if (e) e.textContent = m || ''; };
  f.addEventListener('submit', async e => {
    e.preventDefault();
    ['e-nama', 'e-pin', 'e-kode', 'e-secret', 'e-form'].forEach(i => setErr(i, ''));
    const v = Object.fromEntries(new FormData(f).entries()), nama = (v.nama || '').trim();
    if (nama.length < 2) { setErr('e-nama', 'Isi nama, minimal 2 huruf.'); return; }
    if (berandaRole === 'tamu') {
      Store.setProfile({ role:'tamu', nama, kelas:(v.kelas || 'XI').trim(), absen:'', sekolah:(v.sekolah || '').trim() });
      ctx.navigate('petunjuk'); return;
    }
    const btn = f.querySelector('button[type=submit]'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    if (berandaRole === 'guru') {
      const r = await Api.call('teacherLogin', { name: nama, pin: v.pin || '', secret: v.secret || '' });
      if (r.ok) { Store.setProfile({ role:'guru', nama:r.teacher.name, token:r.token, kelas:'', absen:'', sekolah:'' }); Store.update(s => { s.selClass = ''; }); ctx.navigate('beranda', true); return; }
      setErr(/Kode pendaftaran/.test(r.error || '') ? 'e-secret' : /PIN/.test(r.error || '') ? 'e-pin' : 'e-form', r.error);
    } else {
      const kode = (v.kode || '').trim().toUpperCase();
      if (kode.length < 4) setErr('e-kode', 'Isi kode kelas dari gurumu.');
      else {
        const r = await Api.call('joinClass', { code: kode, name: nama, absen: v.absen || '' });
        if (r.ok) { Store.setProfile({ role:'siswa', nama, kelas:r.cls.name, absen:(v.absen || '').trim(), sekolah:'', classCode:r.cls.code, sid:r.sid }); Store.update(s => { s.classCfg = r.cls; }); ctx.navigate('petunjuk'); return; }
        setErr('e-form', Api.mode() === 'local' && /tidak ditemukan/.test(r.error || '') ? LOCAL_HINT : r.error);
      }
    }
    btn.disabled = false; btn.textContent = label;
  });
}

function renderPicker(root, ctx) {
  root.innerHTML = `<div class="view">${heroHTML()}
    <section class="card role-card" style="margin-top:20px">
      <h2>Masuk sebagai</h2>
      <div class="roles" role="group" aria-label="Pilih peran">${Object.entries(ROLE_INFO).map(([k, r]) =>
        `<button type="button" class="role-btn" data-role="${k}" aria-pressed="${k === berandaRole}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${r.icon}</svg><b>${r.t}</b><span>${r.d}</span></button>`).join('')}</div>
      <div id="mode-note"></div><div id="role-form" class="role-form"></div>
    </section></div>`;
  const show = () => {
    root.querySelector('#role-form').innerHTML = roleForm(berandaRole); bindRoleForm(root, ctx);
    root.querySelectorAll('.role-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.role === berandaRole)));
  };
  root.querySelectorAll('.role-btn').forEach(b => b.addEventListener('click', () => { berandaRole = b.dataset.role; show(); }));
  show();
  Api.check().then(chk => { const n = root.querySelector('#mode-note'); if (n && berandaRole !== 'tamu') n.innerHTML = modeNoteHTML(chk); });
}

function renderWelcome(root, ctx) {
  const p = Store.get().profile, cfg = Store.get().classCfg, siswa = p.role === 'siswa', done = Store.completedCount();
  root.innerHTML = `<div class="view">${heroHTML()}
    <div class="grid-2">
      <section class="card form-card">
        <span class="badge ${siswa ? 'gold' : ''}">${siswa ? 'Siswa' : 'Tamu'}</span>
        <h2 style="margin-top:8px">Selamat datang, ${esc(p.nama)}!</h2>
        <p class="sub">${siswa ? `Kelas ${esc(p.kelas)} · kode ${esc(p.classCode)}` : `${esc(p.kelas || 'XI')}${p.sekolah ? ' · ' + esc(p.sekolah) : ''}`}</p>
        ${siswa && cfg ? `<p class="vis-cap">Soal kelasmu: ${MODE_LABEL[cfg.mode] || ''}</p>` : ''}
        <div class="stats">
          <div class="stat"><b>${done}/4</b><span>Misi selesai</span></div>
          <div class="stat"><b>${Store.totalScore()}</b><span>Total skor</span></div>
          <div class="stat"><b>${Store.badgeCount()}</b><span>Badge</span></div>
        </div>
        <div class="btn-row"><button class="btn btn-primary" data-go="${done ? 'dashboard' : 'petunjuk'}">${done ? 'Lanjutkan misi' : 'Mulai dari petunjuk'}</button>
          <button class="btn btn-danger" id="btn-reset">Keluar</button></div>
      </section>
      <aside class="card"><h3>${siswa ? 'Terhubung ke kelas' : 'Mode tamu'}</h3>
        <p style="margin-top:8px;color:var(--muted)">${siswa
          ? 'Skor terbaikmu dikirim otomatis ke gurumu. Lihat peringkatmu di kelas pada halaman Hasil.'
          : 'Soal diacak dari bank soal dan skor tersimpan di perangkat ini. Skor tamu tidak masuk peringkat kelas.'}</p>
        <p style="margin-top:8px;color:var(--muted)">Tiga misi, masing-masing 5 soal pilihan ganda, lalu Final Boss. Baca materi dulu sebelum mengerjakan misi.</p>
      </aside>
    </div></div>`;
  const reset = root.querySelector('#btn-reset');
  if (reset) reset.addEventListener('click', () => {
    if (confirm(siswa ? 'Keluar akan menghapus progres di perangkat ini. Skor yang sudah terkirim ke kelas tetap tersimpan.' : 'Keluar akan menghapus identitas dan progres di perangkat ini.')) { Store.reset(); ctx.navigate('beranda', true); }
  });
  if (siswa) { ClassSync.refresh(); ClassSync.flush(); }
}

function renderGuruHome(root, ctx) {
  const p = Store.get().profile;
  root.innerHTML = `<div class="view">
    <header class="page-head"><span class="badge gold">Guru</span><h1>Halo, ${esc(p.nama)}</h1>
      <p>Buat kelas, bagikan kodenya, atur soal, lalu pantau peringkat siswa.</p></header>
    <div class="grid-2">
      <form class="card form-card" id="f-class" novalidate><h2>Buat kelas baru</h2><p class="sub">Contoh nama: XI IPA 1</p>
        <div class="field"><label for="c-nama">Nama kelas</label><input id="c-nama" name="nama" maxlength="40"><div class="err" id="e-class"></div></div>
        <button class="btn btn-primary" type="submit">Buat kelas</button></form>
      <section class="card"><h2 style="font-size:1.3rem;margin-bottom:8px">Kelas saya</h2><div id="class-list"><p class="vis-cap">Memuat…</p></div></section>
    </div>
    <div id="mode-note" style="margin-top:16px"></div>
    <div class="btn-row"><button class="btn btn-danger" id="btn-out">Keluar</button></div></div>`;

  const load = async () => {
    const r = await Api.call('listClasses', { token: p.token }), el = root.querySelector('#class-list'); if (!el) return;
    if (!r.ok) { if (r.error === 'auth') return authLost(); el.innerHTML = `<p class="err">${esc(r.error)}</p>`; return; }
    el.innerHTML = r.classes.length ? r.classes.map(c => `<div class="crow"><div><b>${esc(c.name)}</b> <span class="badge">${c.code}</span>
        <p class="vis-cap">${c.count} siswa · ${MODE_LABEL[c.mode]}</p></div>
        <div class="crow-btns"><button class="btn btn-ghost" data-open="${c.code}" data-to="kelas">Kelola</button><button class="btn btn-ghost" data-open="${c.code}" data-to="hasil">Hasil</button></div></div>`).join('')
      : '<p>Belum ada kelas. Buat kelas pertamamu di samping.</p>';
    el.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { Store.update(s => { s.selClass = b.dataset.open; }); ctx.navigate(b.dataset.to); }));
  };
  load();
  const f = root.querySelector('#f-class');
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault();
    const name = (f.elements.nama.value || '').trim(), err = root.querySelector('#e-class');
    const r = await Api.call('createClass', { token: p.token, name });
    if (!r.ok) { if (r.error === 'auth') return authLost(); err.textContent = r.error; return; }
    Store.update(s => { s.selClass = r.cls.code; }); ctx.navigate('kelas');
  });
  const out = root.querySelector('#btn-out');
  if (out) out.addEventListener('click', () => { if (confirm('Keluar dari akun guru? Kelas Anda tetap tersimpan.')) { Store.reset(); ctx.navigate('beranda', true); } });
  Api.check().then(chk => { const n = root.querySelector('#mode-note'); if (n) n.innerHTML = modeNoteHTML(chk); });
}

function renderBeranda(root, ctx) {
  const p = Store.get().profile;
  if (!p) return renderPicker(root, ctx);
  if (p.role === 'guru') return renderGuruHome(root, ctx);
  return renderWelcome(root, ctx);
}

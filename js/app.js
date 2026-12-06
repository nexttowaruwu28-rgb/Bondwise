/* app.js – router berbasis hash, navigasi responsif, penjaga halaman */
const ICONS = {
  kelas:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5a5 5 0 0 1 4.5 5"/>',
  beranda:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  materi:'<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 0 2 2h12"/>',
  petunjuk:'<circle cx="12" cy="12" r="9"/><path d="M12 8v.01M12 11v5"/>',
  dashboard:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  boss:'<path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z"/>',
  hasil:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
};
const NAV_ALL = [
  { id:'beranda',   label:'Beranda',  needsProfile:false },
  { id:'petunjuk',  label:'Petunjuk', needsProfile:true },
  { id:'materi',    label:'Materi',   needsProfile:true },
  { id:'dashboard', label:'Misi',     needsProfile:true },
  { id:'boss',      label:'Boss',     needsProfile:true },
  { id:'hasil',     label:'Hasil',    needsProfile:true }
];
/* Rute selain NAV (halaman misi) ikut menandai menu "Misi" aktif */
NAV_ALL.push({ id:'kelas', label:'Kelas', needsProfile:true });
/* Menu dan halaman yang boleh dibuka tiap peran */
const TEACHER_NAV = ['beranda', 'kelas', 'materi', 'hasil'];
const TEACHER_OK = [...TEACHER_NAV, 'materi-ion', 'materi-kovalen', 'materi-logam'];
const allowed = id => Store.role() === 'guru' ? TEACHER_OK.includes(id) : id !== 'kelas';
const navList = () => Store.role() === 'guru' ? TEACHER_NAV.map(id => NAV_ALL.find(n => n.id === id)) : NAV_ALL.filter(n => n.id !== 'kelas');
const SUB_ROUTES = { ion:'dashboard', kovalen:'dashboard', logam:'dashboard', 'materi-ion':'materi', 'materi-kovalen':'materi', 'materi-logam':'materi' };

/* Peta halaman. Tahap berikutnya hanya perlu menambah fungsi render di sini. */
const VIEWS = {
  beranda: renderBeranda,
  petunjuk: renderPetunjuk,
  materi: renderMateriList,
  'materi-ion': (r, c) => renderMateri(r, c, 'ion'),
  'materi-kovalen': (r, c) => renderMateri(r, c, 'kovalen'),
  'materi-logam': (r, c) => renderMateri(r, c, 'logam'),
  dashboard: renderDashboard,
  ion: (r, c) => renderMisi(r, c, 'ion'),
  kovalen: (r, c) => renderMisi(r, c, 'kovalen'),
  logam: (r, c) => renderMisi(r, c, 'logam'),
  boss: (r, c) => renderMisi(r, c, 'boss'),
  'boss-f1': renderBossF1,
  'boss-f2': renderBossF2,
  'boss-f3': renderBossF3,
  hasil: (r, c) => Store.role() === 'guru' ? renderGuruHasil(r, c) : renderHasil(r, c),
  kelas: renderKelas
};
const STAGE = {};
const TITLES = { petunjuk:'Petunjuk permainan', dashboard:'Dashboard misi', ion:'Misi ikatan ion', kovalen:'Misi ikatan kovalen', logam:'Misi ikatan logam', boss:'Final Boss', hasil:'Hasil dan refleksi', 'boss-f1':'Final Boss · Fase 1', 'boss-f2':'Final Boss · Fase 2', 'boss-f3':'Final Boss · Fase 3' };

const root = document.getElementById('view');
let currentId = 'beranda';
const appEl = document.querySelector('.app');
function setSide(closed) {
  appEl.classList.toggle('side-collapsed', closed);
  try { localStorage.setItem('bondwise_side', closed ? 'closed' : 'open'); } catch {}
}
try { setSide(localStorage.getItem('bondwise_side') === 'closed'); } catch {}
const ctx = { navigate };

function navBtn(n, current) {
  const locked = n.needsProfile && !Store.get().profile;
  return `<button class="nav-btn ${locked ? 'locked' : ''}" data-go="${n.id}" ${current === n.id ? 'aria-current="page"' : ''}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.id]}</svg>
    <span>${n.label}</span></button>`;
}

function soundBtn() {
  const on = Sound.isOn();
  return `<button class="nav-btn" data-sound aria-pressed="${on}" aria-label="${on ? 'Matikan suara' : 'Nyalakan suara'}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4z"/>${on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>' : '<path d="M16 9l5 6M21 9l-5 6"/>'}</svg>
    <span>${on ? 'Suara' : 'Senyap'}</span></button>`;
}

function renderNav(current) {
  const active = SUB_ROUTES[current] || current;
  document.getElementById('bottomnav').innerHTML = navList().map(n => navBtn(n, active)).join('') + soundBtn();
  document.getElementById('sidebar').innerHTML = `
    <button class="side-close" data-side-toggle aria-label="Sembunyikan menu samping" title="Sembunyikan menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
    <div class="brand"><span class="brand-mark"><svg width="26" height="26" viewBox="0 0 24 24" fill="#123C35"><circle cx="7" cy="12" r="4"/><circle cx="17" cy="7" r="3"/><circle cx="17" cy="17" r="3"/></svg></span>
      <span>BONDWISE<small>Chemistry Bond Mission</small></span></div>
    ${navList().map(n => navBtn(n, active)).join('')}
    <div class="spacer"></div>${soundBtn()}`;
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2600);
}

function navigate(id, force) {
  if (location.hash === '#' + id && !force) return route();
  location.hash = id;
  if (force) route();
}

function route() {
  let id = (location.hash || '#beranda').slice(1);
  const known = VIEWS[id] || STAGE[id];
  if (!known) id = 'beranda';

  const nav = NAV_ALL.find(n => n.id === id);
  if ((nav ? nav.needsProfile : id !== 'beranda') && !Store.get().profile) {
    toast('Isi identitas dulu di Beranda.');
    id = 'beranda';
    history.replaceState(null, '', '#beranda');
  }

  if (Store.get().profile && !allowed(id)) { id = 'beranda'; history.replaceState(null, '', '#beranda'); }
  root.onclick = root.onchange = root.onsubmit = root.onfocusin = null;
  currentId = id;
  renderNav(id);
  if (VIEWS[id]) VIEWS[id](root, ctx);
  else root.innerHTML = `<div class="view"><section class="card placeholder">
      <span class="badge gold">Tahap ${STAGE[id]}</span><h2>${TITLES[id]}</h2>
      <p>Halaman ini dibangun pada tahap ${STAGE[id]}. Kerangka navigasinya sudah siap.</p>
      <div class="btn-row" style="justify-content:center"><button class="btn btn-ghost" data-go="beranda">Kembali ke Beranda</button></div></section></div>`;
  window.scrollTo(0, 0);
}

/* Satu delegasi klik untuk semua tombol [data-go] */
document.addEventListener('click', e => {
  if (e.target.closest('[data-side-toggle]')) { setSide(!appEl.classList.contains('side-collapsed')); return; }
  if (e.target.closest('[data-sound]')) { Sound.toggle(); renderNav(currentId); return; }
  if (!e.target.closest('.opt') && e.target.closest('button, summary')) Sound.play('tap');
  const b = e.target.closest('[data-go]');
  if (b) navigate(b.dataset.go);
});
window.addEventListener('hashchange', route);
route();

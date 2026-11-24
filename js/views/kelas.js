/* views/kelas.js – Guru: kelola kelas (kode, mode soal, pilih soal dari bank, buat soal sendiri) */
const TAB_NAMES = { ion:'Misi Ion', kovalen:'Misi Kovalen', logam:'Misi Logam', boss:'Final Boss' };
const MODE_ORDER = ['bank', 'random', 'custom'];
const MODE_TITLE = { bank:'Pilih dari bank soal', random:'Acak dari bank soal', custom:'Buat soal sendiri' };
const MODE_INFO = {
  bank:   'Anda memilih sendiri jenis soal dari bank soal. Minimal 5 jenis soal per bagian.',
  random: 'Setiap siswa mendapat soal acak dari bank soal. Tidak ada pengaturan tambahan.',
  custom: 'Anda menulis soal, opsi jawaban, dan kunci jawaban sendiri. Minimal 5 soal per bagian.'
};
const CHARS = ['₀','₁','₂','₃','₄','₅','₆','₇','₈','₉','⁺','⁻','²','³','→','°','×','±'];
const kUI = { tab:'ion', draft:{}, fixed:{}, edit:null, note:'', ok:'', last:null, warned:'' };

function showModal(html) {
  const el = document.createElement('div'); el.className = 'modal-back'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="modal-card">${html}<div class="btn-row"><button class="btn btn-primary" data-close>Tutup</button></div></div>`;
  const onKey = e => { if (e.key === 'Escape') close(); };
  const close = () => { document.removeEventListener('keydown', onKey); el.remove(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey); document.body.appendChild(el);
  return el;
}
const previewHTML = q => `<h3>Pratinjau soal</h3>${q.visual ? `<div class="vis">${q.visual}</div>` : ''}<p class="q-text">${q.text}</p>
  <div class="opts${q.imgs ? ' has-img' : ''}">${q.options.map((o, i) => `<div class="opt${i === q.correct ? ' correct' : ''}"><span class="ltr">${LETTERS[i]}</span><span class="obody">${q.imgs ? `<span class="oimg">${q.imgs[i]}</span>` : ''}<span>${o}</span></span></div>`).join('')}</div>
  <div class="feedback ok"><b>Kunci jawaban: ${LETTERS[q.correct]}</b><p>${q.explain}</p></div>`;
const wc = s => String(s).trim().split(/\s+/).length;

function renderKelas(root, ctx) {
  const p = Store.get().profile, code = Store.get().selClass;
  if (!code) { root.innerHTML = `<div class="view"><section class="card placeholder"><h2>Pilih kelas dulu</h2><p>Buka Beranda, lalu tekan Kelola pada salah satu kelas.</p><div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="beranda">Ke Beranda</button></div></section></div>`; return; }
  root.innerHTML = '<div class="view"><section class="card placeholder"><h2>Memuat kelas…</h2></section></div>';
  Api.call('getClass', { token: p.token, code }).then(r => {
    if (!r.ok) { if (r.error === 'auth') return authLost(); root.innerHTML = `<div class="view"><section class="card placeholder"><h2>${esc(r.error)}</h2><div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="beranda">Ke Beranda</button></div></section></div>`; return; }
    if ((location.hash || '').slice(1) !== 'kelas') return;
    mountKelas(root, ctx, r.cls, p);
  });
}

function mountKelas(root, ctx, cls, p) {
  const cnt = t => cls.mode === 'bank' ? ((cls.selection || {})[t] ? cls.selection[t].items.length : 0) : ((cls.custom || {})[t] || []).length;
  const union3 = () => ['ion', 'kovalen', 'logam'].reduce((n, t) => n + ((cls.custom || {})[t] || []).length, 0);
  const save = async patch => {
    const r = await Api.call('updateClass', { token: p.token, code: cls.code, patch });
    if (!r.ok) { if (r.error === 'auth') { authLost(); return false; } kUI.note = r.error; kUI.ok = ''; draw(); return false; }
    cls = r.cls; kUI.note = ''; return true;
  };
  const tabsHTML = () => `<div class="toc">${['ion', 'kovalen', 'logam', 'boss'].map(t => `<button class="chip ${kUI.tab === t ? 'on' : ''}" data-act="tab" data-tab="${t}">${TAB_NAMES[t]} (${cnt(t)})</button>`).join('')}</div>`;
  const statusHTML = () => `<section class="card"><h3>Kesiapan soal</h3><ul class="plain">${['ion', 'kovalen', 'logam', 'boss'].map(t => {
      const n = cnt(t), okk = n >= 5 || (cls.mode === 'custom' && t === 'boss' && union3() >= 5);
      return `<li><b>${TAB_NAMES[t]}</b>: ${n} soal. ${okk ? (n >= 5 ? 'Siap.' : 'Siap, memakai gabungan soal ketiga misi.') : 'Belum lengkap, siswa mendapat soal acak dari bank.'}</li>`; }).join('')}</ul></section>`;

  function bankPanel() {
    const tab = kUI.tab, sel = (cls.selection || {})[tab];
    if (!kUI.draft[tab]) { kUI.draft[tab] = new Set((sel ? sel.items : []).map(i => `${i.src}:${i.ind}:${i.g}`)); kUI.fixed[tab] = !!(sel && sel.fixed); }
    const srcs = tab === 'boss' ? ['ion', 'kovalen', 'logam'] : [tab];
    const groups = srcs.map(src => [0, 1, 2].map(ind => `<div class="grp"><h4>${tab === 'boss' ? TAB_NAMES[src] + ': ' : ''}${MISSIONS.find(m => m.id === src).indicators[ind]}</h4>${BANK_LABELS[src][ind].map((lb, g) => {
      const k = `${src}:${ind}:${g}`;
      return `<div class="pick"><label class="check"><input type="checkbox" data-key="${k}" ${kUI.draft[tab].has(k) ? 'checked' : ''}> ${lb}</label><button type="button" class="link-btn" data-act="prev" data-key="${k}">Pratinjau</button></div>`; }).join('')}</div>`).join('')).join('');
    return `<section class="card"><h3>Pilih soal dari bank</h3>${tabsHTML()}
      <p class="vis-cap">Bagian: <b>${TAB_NAMES[tab]}</b>. Centang minimal 5 jenis soal. Jika lebih dari 5, tiap siswa mendapat 5 soal yang dipilih acak dari centangan Anda.</p>${groups}
      <label class="check"><input type="checkbox" data-act="fixed" ${kUI.fixed[tab] ? 'checked' : ''}> Tetapkan soal yang sama untuk semua siswa (tanpa variasi angka dan unsur)</label>
      <p class="vis-cap" id="cnt">${kUI.draft[tab].size} jenis soal dipilih</p>
      <div class="btn-row"><button class="btn btn-primary" data-act="savesel">Simpan pilihan</button></div></section>`;
  }

  function customPanel() {
    const tab = kUI.tab, list = (cls.custom || {})[tab] || [], ed = kUI.edit ? list.find(q => q.id === kUI.edit) : null, v = (x, d = '') => esc(ed ? ed[x] : d);
    return `<section class="card"><h3>Buat soal sendiri</h3>${tabsHTML()}
      <p class="vis-cap">Bagian: <b>${TAB_NAMES[tab]}</b>. Tulis minimal 5 soal. Jika lebih dari 5, tiap siswa mendapat 5 soal acak. Urutan opsi diacak untuk tiap siswa.${tab === 'boss' ? ` Jika soal Final Boss kurang dari 5, siswa mendapat soal dari gabungan ketiga misi (saat ini ${union3()} soal).` : ''}</p>
      ${list.length ? `<ol class="qlist">${list.map((q, i) => `<li class="qrow"><div><b>${esc(q.text)}</b><p class="vis-cap">Kunci: ${LETTERS[q.correct]}. ${esc(q.options[q.correct])}${q.topic ? ' · ' + esc(q.topic) : ''}</p></div>
        <div class="crow-btns"><button class="link-btn" data-act="qedit" data-id="${q.id}">Ubah</button><button class="link-btn" data-act="qdel" data-id="${q.id}">Hapus</button></div></li>`).join('')}</ol>` : '<p class="vis-cap">Belum ada soal pada bagian ini.</p>'}
      <form id="qform" novalidate><h4>${ed ? 'Ubah soal' : 'Tambah soal'}</h4>
        <div class="field"><label for="q-text">Pertanyaan</label><textarea id="q-text" name="text" maxlength="600">${v('text')}</textarea></div>
        <p class="vis-cap">Pilih lingkaran huruf untuk menandai kunci jawaban.</p>
        ${[0, 1, 2, 3].map(i => `<div class="opt-edit"><label class="pill"><input type="radio" name="correct" value="${i}" ${ed && ed.correct === i ? 'checked' : ''} aria-label="Kunci jawaban ${LETTERS[i]}"><span>${LETTERS[i]}</span></label><input type="text" name="o${i}" maxlength="300" aria-label="Opsi ${LETTERS[i]}" value="${ed ? esc(ed.options[i]) : ''}"></div>`).join('')}
        <div class="field"><label for="q-exp">Pembahasan (opsional)</label><textarea id="q-exp" name="explain" maxlength="800">${v('explain')}</textarea></div>
        <div class="field"><label for="q-topic">Topik atau indikator (opsional)</label><input id="q-topic" type="text" name="topic" maxlength="80" value="${v('topic')}"></div>
        <div class="chars" aria-label="Karakter kimia">${CHARS.map(c => `<button type="button" class="chip" data-act="ins" data-ch="${c}">${c}</button>`).join('')}</div>
        <div class="err" id="e-q"></div><div class="warn" id="w-q"></div>
        <div class="btn-row"><button class="btn btn-primary" type="submit">${ed ? 'Simpan perubahan' : 'Tambah soal'}</button>${ed ? '<button type="button" class="btn btn-ghost" data-act="qcancel">Batal</button>' : ''}</div></form></section>`;
  }

  function draw() {
    const n = Object.keys(cls.students || {}).length;
    root.innerHTML = `<div class="view kelas-page">
      <header class="page-head"><span class="badge gold">Kelola kelas</span><h1>${esc(cls.name)}</h1></header>
      ${kUI.note ? `<div class="key note"><b>Perhatian</b><p>${esc(kUI.note)}</p></div>` : ''}${kUI.ok ? `<div class="key"><b>Tersimpan</b><p>${esc(kUI.ok)}</p></div>` : ''}
      <section class="card code-card"><p class="vis-cap">Kode kelas</p><div class="code" aria-label="Kode kelas">${cls.code}</div>
        <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-act="copy">Salin kode</button><button class="btn btn-ghost" data-go="hasil">Lihat hasil</button></div>
        <p class="vis-cap">${n} siswa sudah bergabung. Bagikan kode ini. Siswa memilih "Siswa" di Beranda, lalu memasukkan kode.</p></section>
      <section class="card"><h3>Mode soal untuk siswa</h3>
        <div class="modes">${MODE_ORDER.map((m, i) => `<button class="mode-card ${cls.mode === m ? 'on' : ''}" data-act="mode" data-mode="${m}" aria-pressed="${cls.mode === m}"><b>Pilihan ${i + 1}: ${MODE_TITLE[m]}</b><span>${MODE_INFO[m]}</span></button>`).join('')}</div>
        <label class="check"><input type="checkbox" data-act="board" ${cls.showBoard ? 'checked' : ''}> Tampilkan peringkat kelas kepada siswa</label></section>
      ${cls.mode === 'bank' ? bankPanel() : cls.mode === 'custom' ? customPanel() : `<section class="card"><h3>Soal acak dari bank</h3><p>Setiap siswa mendapat 5 soal acak untuk tiap misi dan Final Boss. Variasi unsur, senyawa, dan molekul berbeda untuk tiap siswa. Tidak ada pengaturan tambahan.</p></section>`}
      ${cls.mode !== 'random' ? statusHTML() : ''}
      <section class="card"><h3>Hapus kelas</h3><p class="vis-cap">Menghapus kelas juga menghapus daftar siswa dan skornya.</p><button class="btn btn-danger" data-act="del">Hapus kelas ini</button></section></div>`;
    kUI.ok = '';
  }

  root.onfocusin = e => { if (e.target && e.target.matches && e.target.matches('#qform input[type=text], #qform textarea')) kUI.last = e.target; };
  root.onclick = async e => {
    const el = e.target.closest('[data-act]'); if (!el) return; const act = el.dataset.act;
    if (act === 'copy') { try { await navigator.clipboard.writeText(cls.code); toast('Kode disalin: ' + cls.code); } catch { toast('Salin manual: ' + cls.code); } }
    else if (act === 'mode') { if (cls.mode !== el.dataset.mode && await save({ mode: el.dataset.mode })) { kUI.edit = null; draw(); } }
    else if (act === 'tab') { kUI.tab = el.dataset.tab; kUI.edit = null; draw(); }
    else if (act === 'prev') { const [src, ind, g] = el.dataset.key.split(':'), fn = BANK[src][+ind][+g];
      const m = showModal(`<div class="pv">${previewHTML(fn())}</div><div class="btn-row"><button class="btn btn-ghost" id="pv-again">Pratinjau variasi lain</button></div>`);
      m.querySelector('#pv-again').addEventListener('click', () => { m.querySelector('.pv').innerHTML = previewHTML(fn()); }); }
    else if (act === 'savesel') {
      const tab = kUI.tab, d = kUI.draft[tab], fixed = !!kUI.fixed[tab];
      if (d.size < 5) { kUI.note = `Pilih minimal 5 jenis soal untuk ${TAB_NAMES[tab]} (saat ini ${d.size}).`; kUI.ok = ''; draw(); return; }
      const items = [...d].map(k => { const [src, ind, g] = k.split(':'), it = { src, ind: +ind, g: +g }; if (fixed) it.q = BANK[src][+ind][+g](); return it; });
      if (await save({ selection: { ...(cls.selection || {}), [tab]: { fixed, items } } })) { kUI.ok = `Pilihan soal ${TAB_NAMES[tab]} tersimpan (${items.length} jenis soal${fixed ? ', soal tetap' : ''}).`; draw(); }
    }
    else if (act === 'ins') { const f = kUI.last; if (f) { const s = f.selectionStart, en = f.selectionEnd; f.value = f.value.slice(0, s) + el.dataset.ch + f.value.slice(en); f.focus(); f.setSelectionRange(s + 1, s + 1); } }
    else if (act === 'qedit') { kUI.edit = el.dataset.id; kUI.warned = ''; draw(); }
    else if (act === 'qcancel') { kUI.edit = null; draw(); }
    else if (act === 'qdel') { if (!confirm('Hapus soal ini?')) return; const tab = kUI.tab;
      if (await save({ custom: { ...cls.custom, [tab]: cls.custom[tab].filter(q => q.id !== el.dataset.id) } })) { kUI.edit = null; kUI.ok = 'Soal dihapus.'; draw(); } }
    else if (act === 'del') { if (!confirm(`Hapus kelas "${cls.name}" beserta siswa dan skornya?`)) return;
      const r = await Api.call('deleteClass', { token: p.token, code: cls.code });
      if (r.ok) { Store.update(s => { s.selClass = ''; }); ctx.navigate('beranda'); } else if (r.error === 'auth') authLost(); }
  };
  root.onchange = async e => {
    const el = e.target, act = el.dataset && el.dataset.act;
    if (act === 'board') { if (await save({ showBoard: el.checked })) { kUI.ok = el.checked ? 'Peringkat kelas ditampilkan kepada siswa.' : 'Peringkat kelas disembunyikan dari siswa.'; draw(); } }
    else if (act === 'fixed') kUI.fixed[kUI.tab] = el.checked;
    else if (el.type === 'checkbox' && el.dataset.key) {
      const d = kUI.draft[kUI.tab]; el.checked ? d.add(el.dataset.key) : d.delete(el.dataset.key);
      const c = root.querySelector('#cnt'); if (c) c.textContent = `${d.size} jenis soal dipilih`;
    }
  };
  root.onsubmit = async e => {
    if (e.target.id !== 'qform') return; e.preventDefault();
    const f = e.target, tab = kUI.tab, val = k => (f.elements[k].value || '').trim();
    const chk = f.querySelector('input[name=correct]:checked');
    const q = { id: kUI.edit || 'q' + Date.now().toString(36), text: val('text'), options: [0, 1, 2, 3].map(i => val('o' + i)), correct: chk ? +chk.value : -1, explain: val('explain'), topic: val('topic') };
    const err = root.querySelector('#e-q'), warn = root.querySelector('#w-q');
    const bad = q.text.length < 3 ? 'Tulis pertanyaannya (minimal 3 karakter).' : q.options.some(o => !o) ? 'Isi keempat opsi jawaban.'
      : new Set(q.options.map(o => o.toLowerCase())).size < 4 ? 'Opsi jawaban tidak boleh sama.' : q.correct < 0 ? 'Pilih kunci jawaban (lingkaran huruf).' : '';
    if (bad) { err.textContent = bad; warn.textContent = ''; return; }
    err.textContent = '';
    const w = q.options.map(wc), others = w.filter((_, i) => i !== q.correct), mean = others.reduce((a, b) => a + b, 0) / 3, sig = JSON.stringify([q.text, q.options, q.correct, q.explain, q.topic]);
    if (Math.max(...w) >= 5 && Math.abs(w[q.correct] - mean) > Math.max(3, mean * .4) && kUI.warned !== sig) {
      kUI.warned = sig; warn.textContent = 'Panjang opsi jawaban sangat berbeda, sehingga kunci jawaban mudah ditebak. Samakan panjang opsi, atau tekan tombol sekali lagi untuk tetap menyimpan.'; return;
    }
    const list = (cls.custom || {})[tab] || [], next = kUI.edit ? list.map(x => x.id === q.id ? q : x) : [...list, q];
    if (await save({ custom: { ...cls.custom, [tab]: next } })) { kUI.edit = null; kUI.warned = ''; kUI.ok = 'Soal tersimpan.'; draw(); }
  };
  draw();
}

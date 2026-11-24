/* views/materi.js – daftar materi dan halaman materi per misi */
function blockHTML(b) {
  switch (b.t) {
    case 'p':    return `<p>${b.x}</p>`;
    case 'key':  return `<div class="key"><b>Konsep kunci</b><p>${b.x}</p></div>`;
    case 'note': return `<div class="key note"><b>Catatan</b><p>${b.x}</p></div>`;
    case 'ul':   return `<ul class="plain">${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
    case 'ol':   return `<ol class="steps">${b.items.map(i => `<li>${i}</li>`).join('')}</ol>`;
    case 'vis':  return b.fns.length === 1 ? `<div class="vis">${b.fns[0]()}</div>`
                   : `<div class="vis-row">${b.fns.map(f => `<div class="vis">${f()}</div>`).join('')}</div>`;
    case 'table': return `<div class="tbl-wrap"><table><thead><tr>${b.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${b.rows().map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  return '';
}
const isRead = id => !!(Store.get().materi || {})[id];

function renderMateriList(root) {
  const cards = MISSIONS.map(m => { const t = MATERI[m.id], read = isRead(m.id);
    return `<article class="card mission tone-${m.tone}">
      <h3>${t.title}</h3><p class="m-desc">${t.intro}</p>
      <ul class="ind">${t.sections.map(s => `<li>${s.title}</li>`).join('')}</ul>
      <div class="m-foot"><span class="badge ${read ? 'gold' : ''}">${read ? 'Sudah dibaca' : 'Belum dibaca'}</span>
      <button class="btn ${read ? 'btn-ghost' : 'btn-primary'}" data-go="materi-${m.id}">${read ? 'Baca ulang' : 'Baca materi'}</button></div></article>`; }).join('');
  root.innerHTML = `<div class="view materi">
    <header class="page-head"><span class="badge gold">Materi</span><h1>Pelajari dulu, baru berpetualang</h1>
      <p>Setiap misi punya materi sendiri. Soal-soal misi diambil dari materi ini.</p></header>
    <div class="grid-3">${cards}</div>
    <section class="card" style="margin-top:16px"><h3>Perbandingan tiga jenis ikatan</h3>
      <div class="tbl-wrap"><table><thead><tr><th></th><th>Ikatan ion</th><th>Ikatan kovalen</th><th>Ikatan logam</th></tr></thead><tbody>
        <tr><td><b>Partikel</b></td><td>Kation dan anion</td><td>Atom nonlogam dalam molekul</td><td>Kation logam dan elektron bebas</td></tr>
        <tr><td><b>Terbentuk karena</b></td><td>Serah-terima elektron</td><td>Pemakaian bersama pasangan elektron</td><td>Elektron valensi terdelokalisasi</td></tr>
        <tr><td><b>Contoh</b></td><td>NaCl, MgO</td><td>H₂O, CO₂, CH₄</td><td>Na, Mg, Al</td></tr>
        <tr><td><b>Hantaran listrik</b></td><td>Tidak saat padat; ya saat lebur atau larut</td><td>Umumnya tidak (zat murni)</td><td>Ya, saat padat maupun lebur</td></tr>
        <tr><td><b>Sifat khas</b></td><td>Keras tetapi rapuh, titik leleh tinggi</td><td>Titik didih dan leleh umumnya rendah</td><td>Dapat ditempa, mengilap</td></tr>
      </tbody></table></div></section></div>`;
}

function renderMateri(root, ctx, id) {
  const m = MATERI[id], mis = MISSIONS.find(x => x.id === id), read = isRead(id);
  const secs = m.sections.map((s, i) => `<section class="card materi-sec" id="${s.id}">
      <span class="badge">Indikator ${i + 1}</span><h2>${s.title}</h2>${s.blocks.map(blockHTML).join('')}</section>`).join('');
  root.innerHTML = `<div class="view materi">
    <header class="page-head"><span class="badge gold">Materi</span><h1>${m.title}</h1><p>${m.intro}</p></header>
    <nav class="toc" aria-label="Daftar isi">${m.sections.map((s, i) => `<button class="chip" data-scroll="${s.id}">${i + 1}. ${s.short}</button>`).join('')}</nav>
    <section class="card"><h3>Kaitan dengan soal</h3><p>Soal pada ${mis.title} menguji tiga indikator berikut, dan semuanya dibahas di materi ini:</p>
      <ul class="plain">${mis.indicators.map(i => `<li>${i}</li>`).join('')}</ul></section>
    ${secs}
    <section class="card"><h3>Ringkasan</h3><ul class="plain">${m.summary.map(s => `<li>${s}</li>`).join('')}</ul></section>
    <section class="card refs"><h3>Sumber rujukan</h3><ol>${m.refs.map(r => `<li>${r}</li>`).join('')}</ol>
      <p class="vis-cap">Materi disusun ulang dengan bahasa sendiri untuk E-LKPD ini. Untuk uraian lengkap, rujuk buku di atas atau buku paket yang dipakai di sekolahmu (nomor bab dan halaman dapat berbeda pada edisi lain).</p></section>
    <section class="card done-card">${Store.role() === 'guru' ? '<h3>Mode guru</h3><p>Anda membaca materi ini sebagai referensi.</p><div class="btn-row" style="justify-content:center"><button class="btn btn-ghost" data-go="materi">Daftar materi</button></div>' : read
      ? `<h3>Materi sudah ditandai selesai dibaca</h3><p>Kamu siap mengerjakan misi.</p>
         <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" data-go="${id}">Mulai misi</button><button class="btn btn-ghost" data-go="materi">Daftar materi</button></div>`
      : `<h3>Sudah selesai membaca?</h3><p>Tandai materi ini agar ${mis.title} terbuka.</p>
         <div class="btn-row" style="justify-content:center"><button class="btn btn-primary" id="mark">Saya sudah membaca materi ini</button></div>`}</section>
  </div>`;
  root.querySelectorAll('[data-scroll]').forEach(b => b.addEventListener('click', () => {
    const t = document.getElementById(b.dataset.scroll); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  const mark = root.querySelector('#mark');
  if (mark) mark.addEventListener('click', () => {
    Store.update(s => { s.materi = s.materi || {}; s.materi[id] = Date.now(); });
    Sound.play('correct'); renderMateri(root, ctx, id);
    window.scrollTo(0, document.body.scrollHeight);
  });
}

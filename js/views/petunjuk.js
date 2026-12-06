/* views/petunjuk.js – petunjuk permainan */
function renderPetunjuk(root) {
  const p = Store.get().profile;
  root.innerHTML = `
  <div class="view">
    <header class="page-head">
      <span class="badge gold">Petunjuk permainan</span>
      <h1>Siap bertugas, ${esc(p.nama.split(' ')[0])}?</h1>
      <p>Baca aturan singkat ini sebelum memulai misi pertamamu.</p>
    </header>
    <div class="grid-3">
      <section class="card">
        <h3>Alur permainan</h3>
        <ol class="steps">
          <li>Buka <b>Materi</b>, baca materi ikatan yang akan kamu kerjakan, lalu tandai sudah dibaca.</li>
          <li>Buka <b>Misi</b> dan pilih salah satu dari tiga misi ikatan kimia.</li>
          <li>Jawab 5 soal pilihan ganda. Setelah memilih, kamu langsung melihat pembahasannya.</li>
          <li>Selesaikan ketiga misi untuk membuka <b>Final Boss</b>.</li>
          <li>Final Boss terdiri dari tiga fase berurutan: <b>Fase 1</b> Rakit Senyawa, <b>Fase 2</b> Struktur Lewis dan Kepolaran, <b>Fase 3</b> Detektif Zat dan Urutkan. Setiap fase punya tombol <b>Petunjuk</b>, dan memakainya tidak mengurangi skor.</li>
          <li>Setelah selesai, isi refleksi di halaman <b>Hasil</b>.</li>
        </ol>
      </section>
      <section class="card">
        <h3>Skor dan badge</h3>
        <ul class="plain">
          <li>Tiap jawaban benar bernilai <b>${POINTS_PER_QUESTION} poin</b>, jadi skor maksimal tiap misi adalah <b>${POINTS_PER_QUESTION * 5}</b>.</li>
          <li>Skor minimal <b>${BADGE_MIN_SCORE}</b> memberimu badge misi.</li>
          <li>Misi boleh diulang. Soal yang muncul berbeda, tetapi indikatornya sama.</li>
          <li>Yang dihitung adalah skor terbaikmu. Final Boss bernilai 100: Fase 1 maks 30, Fase 2 dan Fase 3 masing-masing maks 35.</li>
        </ul>
      </section>
      <section class="card">
        <h3>Tips agar sukses</h3>
        <ul class="plain">
          <li>Baca pembahasan, termasuk saat jawabanmu sudah benar.</li>
          <li>Jika kamu masuk lewat kode kelas, skor terbaikmu dikirim otomatis ke guru dan peringkat kelas muncul di halaman Hasil.</li>
          <li>Gambarkan konfigurasi elektron di kertas coret-coretan.</li>
          <li>Progres tersimpan otomatis di perangkat ini. Pakai perangkat yang sama untuk melanjutkan.</li>
        </ul>
      </section>
    </div>
    <div class="btn-row"><button class="btn btn-primary" data-go="dashboard">Ke dashboard misi</button></div>
  </div>`;
}

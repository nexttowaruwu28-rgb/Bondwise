# BONDWISE – Chemistry Bond Mission (E-LKPD Ikatan Kimia kelas XI)

HTML, CSS, dan JavaScript murni. Ada dua cara menjalankan.

## Cara 1 – Demo di satu perangkat (VS Code Live Server)
1. Buka folder `bondwise` di VS Code, klik kanan `index.html`, pilih **Open with Live Server**.
2. Mode ini cocok untuk mencoba semua fitur. Data kelas (guru, kode kelas, siswa, skor) hanya tersimpan di
   browser yang sama, jadi guru dan siswa harus memakai browser yang sama.

## Cara 2 – Kelas sungguhan (server, semua perangkat berbagi kode kelas)
1. Pasang Node.js (versi 18 atau lebih baru) di laptop guru.
2. Di folder `bondwise`, jalankan: `node server.js` (atau `npm start`).
3. Terminal menampilkan alamat, misalnya `http://192.168.1.10:3000`. Siswa membuka alamat itu di HP/laptop
   mereka (harus satu Wi-Fi). Guru membuka `http://localhost:3000`.
4. Data kelas disimpan di `data/bondwise-db.json`. Hentikan server dengan Ctrl+C. Data tetap ada saat dijalankan lagi.
5. Untuk dipakai lintas rumah (internet), jalankan `server.js` di layanan hosting Node mana pun. Aplikasi mendeteksi
   server secara otomatis.

## Cara 3 – Dipakai siswa dari rumah, gratis (GitHub Pages + Google Apps Script)
Lihat **PANDUAN-PUBLIKASI.md** untuk langkah lengkap. Singkatnya: tempel `apps-script/Code.gs` ke Google Apps Script,
terapkan sebagai web app, tempel alamatnya di `js/config.js`, lalu tayangkan folder ini di GitHub Pages.

## Peran
- **Guru**: masuk dengan nama + PIN (4–8 angka), buat banyak kelas (tiap kelas punya kode 6 karakter), pilih mode soal
  (1 pilih dari bank, 2 acak dari bank, 3 buat soal sendiri), lihat peringkat siswa di menu Hasil, unduh CSV.
- **Siswa**: masuk dengan nama + kode kelas, lalu melihat peringkatnya di halaman Hasil.
- **Tamu**: masuk dengan nama, soal acak, hasil hanya di perangkat sendiri.

## Fungsi tiap file
| File | Fungsi |
|---|---|
| `index.html` | Kerangka halaman dan urutan pemuatan skrip |
| `server.js` | Server kelas (Node, tanpa library): API `/api/*`, menyajikan aplikasi, menyimpan data ke file |
| `package.json` | Perintah `npm start` |
| `css/style.css` | Seluruh tampilan, responsif (sidebar desktop, navigasi bawah HP) |
| `js/dbcore.js` | Logika data kelas: akun guru, kelas, siswa, skor, peringkat. Dipakai server dan browser |
| `js/config.js` | Alamat server cloud (Google Apps Script) untuk siswa dari rumah |
| `apps-script/Code.gs` | Server cloud: tempel ke Google Apps Script (dibuat otomatis dari `js/dbcore.js` + `apps-script/wrapper.js` oleh `node apps-script/build.js`) |
| `PANDUAN-PUBLIKASI.md` | Panduan menayangkan aplikasi untuk guru dan siswa |
| `js/api.js` | Memilih mode cloud, server, atau perangkat; `ClassSync` mengirim skor dan mengambil pengaturan soal |
| `js/storage.js` | Penyimpanan progres peserta di localStorage |
| `js/classquiz.js` | Merakit 5 soal sesuai mode kelas |
| `js/sound.js`, `js/fx.js` | Efek suara dan layar selamat/semangat |
| `js/app.js` | Router, menu per peran, sidebar yang bisa disembunyikan |
| `js/data/missions.js` | Judul, indikator, dan aturan skor tiap misi |
| `js/data/bank.js` | Bank soal berbasis generator (soal berbeda untuk tiap siswa) |
| `js/data/labels.js` | Nama tiap jenis soal untuk pilihan guru |
| `js/data/visuals.js` | Pembuat gambar SVG |
| `js/data/materi.js` | Isi materi dan sumber rujukan |
| `js/views/*.js` | Halaman: beranda, petunjuk, materi, dashboard, misi/boss, hasil, kelas (guru), hasil kelas (guru) |

## Catatan keamanan (jujur)
Ini aplikasi kelas, bukan sistem ujian berisiko tinggi. PIN guru disimpan sebagai hash di server (SHA-256 dengan garam),
tetapi soal dan kunci jawaban dikirim ke perangkat siswa agar kuis bisa berjalan tanpa server, sehingga siswa yang
mahir membuka alat pengembang dapat melihatnya. Mode perangkat ini memakai hash sederhana dan tidak aman.
Gunakan Wi-Fi sekolah/kelas untuk mode server.

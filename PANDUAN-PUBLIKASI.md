# Panduan: BONDWISE untuk guru dan siswa, dari rumah, gratis

Rancangannya:
- **Tampilan aplikasi** ditayangkan di **GitHub Pages** (gratis, alamat `https://NAMAANDA.github.io/bondwise/`).
- **Data kelas** (kode kelas, siswa, skor, soal buatan guru) disimpan di **Google Drive milik guru** lewat **Google Apps Script** (gratis, tanpa kartu kredit).
- Laptop guru **tidak perlu menyala** dan **tidak perlu Node.js**.

Yang dibutuhkan: akun Google (Gmail) milik guru dan akun GitHub. Total sekitar 20–30 menit untuk pertama kali.

---

## Bagian A – Pasang penyimpanan di Google (Apps Script)

1. Buka **https://script.google.com** dan masuk dengan Gmail guru. Klik **Proyek baru / New project**.
2. Di editor ada berkas `Code.gs` berisi beberapa baris contoh. **Hapus semua isinya.**
3. Buka berkas **`apps-script/Code.gs`** dari folder bondwise (di VS Code atau Notepad), **salin seluruh isinya**, lalu **tempel** ke editor Apps Script.
4. *(Opsional, disarankan)* Di bagian atas bagian kedua kode ada baris `const KODE_PENDAFTARAN_GURU = '';`. Isi dengan kode rahasia pilihan Anda, misalnya `'guru-kimia-2026'`. Setelah itu, hanya orang yang tahu kode ini yang bisa membuat akun guru baru. Ini mencegah orang iseng mendaftar sebagai guru.
5. Tekan **Ctrl+S** untuk menyimpan. Beri nama proyek (klik "Untitled project"), misalnya `BONDWISE`.
6. **Beri izin sekali:** di bilah atas pilih fungsi **`setup`** pada menu pilihan fungsi, lalu klik **Jalankan / Run**.
   - Muncul "Authorization required / Perlu otorisasi" → klik **Review permissions**, pilih akun Anda.
   - Muncul "Google hasn't verified this app" → ini **normal** karena skrip ini milik Anda sendiri. Klik **Advanced / Lanjutan** → **Go to BONDWISE (unsafe) / Buka BONDWISE** → **Allow / Izinkan**.
   - Setelah selesai, di panel **Execution log** muncul tulisan `Siap. Berkas data: ...`. Itu tanda berhasil, dan berkas `bondwise-db.json` dibuat di Google Drive Anda.
7. **Terapkan sebagai web app:** klik **Deploy / Terapkan** → **New deployment / Penerapan baru** → klik ikon roda gigi di samping "Select type" → pilih **Web app / Aplikasi web**. Isi:
   - **Execute as / Jalankan sebagai:** **Me / Saya**
   - **Who has access / Yang memiliki akses:** **Anyone / Siapa saja** (bukan "Anyone with Google account")
   - Klik **Deploy**.
8. **Salin "Web app URL"** yang muncul (berakhiran `/exec`). Simpan, karena dipakai di Bagian B.
9. **Uji:** tempel alamat itu di tab browser baru. Harus tampil teks seperti `{"ok":true,"server":true,"kind":"apps-script",...}`. Jika yang muncul halaman login Google, berarti langkah 7 salah pilih akses. Ulangi dan pilih **Anyone**.

> **Setiap kali Anda mengubah kode Apps Script**, buat versi baru: Deploy → **Manage deployments / Kelola penerapan** → ikon pensil → **Version: New version** → Deploy. Alamatnya tetap sama.

---

## Bagian B – Tempel alamat di aplikasi

Buka berkas **`js/config.js`**, lalu isi:

```js
const BW_CONFIG = {
  cloudUrl: 'https://script.google.com/macros/s/XXXXXXXX/exec'
};
```

Ganti isi dalam tanda kutip dengan alamat dari langkah A8. Simpan.

---

## Bagian C – Tayangkan di GitHub Pages

1. Buka **https://github.com**, buat akun bila belum punya, lalu klik **New repository**. Nama: `bondwise`, pilih **Public**, klik **Create repository**.
2. Di halaman repositori, klik **uploading an existing file** (atau Add file → Upload files).
3. Dari folder bondwise di komputer, **seret ISI folder** (`index.html`, folder `css`, folder `js`, folder `apps-script`, dan berkas lain) ke halaman GitHub. Pastikan **`index.html` berada langsung di halaman utama repositori**, bukan di dalam folder bondwise lagi.
4. Klik **Commit changes**.
5. Buka **Settings → Pages**. Pada **Build and deployment**, pilih **Source: Deploy from a branch**, **Branch: main**, folder **/(root)**, lalu **Save**.
6. Tunggu 1–3 menit. Alamat aplikasi muncul di halaman itu: `https://NAMAANDA.github.io/bondwise/`.

Anda bisa mengubah `js/config.js` langsung di GitHub (buka berkas → ikon pensil → ubah → Commit). Halaman akan diperbarui dalam 1–2 menit.

---

## Bagian D – Cara memakai

- **Guru:** buka alamat GitHub Pages → **Guru** → masukkan nama, PIN, dan kode pendaftaran guru (bila Anda mengisinya) → buat kelas → bagikan **kode kelas** ke siswa (grup WhatsApp, dan lain-lain).
- **Siswa:** buka alamat yang sama dari HP atau laptop mana pun → **Siswa** → nama + kode kelas.
- Di Beranda akan tertulis **"Terhubung ke server kelas (Google)"** bila semuanya benar.

---

## Hal yang perlu diketahui

- **Kecepatan:** panggilan pertama setelah lama tidak dipakai bisa lambat 2–5 detik karena Google "membangunkan" skripnya. Itu normal.
- **Batas Google:** satu akun Google hanya boleh menjalankan **30 eksekusi bersamaan**, dan Google menyatakan batas ini bisa berubah tanpa pemberitahuan. Aplikasi sudah mencoba ulang otomatis, dan skor yang gagal terkirim diantre lalu dikirim saat siswa membuka aplikasi lagi. Untuk kelas besar, sebaiknya siswa tidak menekan "Gabung" atau menyelesaikan misi tepat serentak di detik yang sama.
- **Cadangan:** unduh **CSV** dari menu Hasil secara berkala. Data lengkap ada di berkas `bondwise-db.json` di Google Drive Anda (boleh disalin sebagai cadangan).
- **Data siswa:** nama, nomor absen, dan skor disimpan di Google Drive guru. Ikuti kebijakan sekolah tentang data siswa. Jika perlu, minta siswa memakai nama depan atau inisial.
- **Keamanan:** repositori GitHub yang publik berarti kode, soal bank, dan kunci jawaban bisa dibaca siapa pun. Soal buatan guru dikirim ke perangkat siswa saat mengerjakan, jadi siswa yang mahir membuka alat pengembang bisa melihatnya. Cocok untuk latihan, bukan ujian. Akun guru dilindungi PIN dan (opsional) kode pendaftaran. Alamat Apps Script bersifat publik, tetapi semua fitur guru membutuhkan sesi login.

## Jika ada masalah

| Gejala | Penyebab dan cara memperbaiki |
|---|---|
| Beranda menulis "Server kelas tidak terjangkau" | Alamat di `js/config.js` salah/terpotong, atau Anda belum menekan Deploy. Salin ulang alamat berakhiran `/exec`. |
| Tab baru berisi halaman login Google saat membuka alamat `/exec` | Akses web app bukan **Anyone**. Atur ulang di Manage deployments. |
| Beranda menulis "Mode perangkat ini" | `cloudUrl` di `js/config.js` masih kosong, atau berkas lama masih tersimpan di browser. Muat ulang dengan Ctrl+F5. |
| "Kode kelas tidak ditemukan" padahal benar | Pastikan siswa membuka alamat GitHub Pages yang sama dengan guru, dan guru sudah membuat kelas di versi cloud (bukan versi demo di laptop). |
| Perubahan kode Apps Script tidak berpengaruh | Buat **New version** pada deployment yang sama (lihat catatan di Bagian A). |
| Muncul pesan "Server sedang sibuk" | Terlalu banyak permintaan bersamaan. Tunggu beberapa detik, aplikasi mencoba ulang sendiri. |
| Kesalahan CORS di konsol browser | Deploy ulang web app dengan "Execute as: Me" dan "Who has access: Anyone". |

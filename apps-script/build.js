/* Membuat apps-script/Code.gs (satu berkas untuk ditempel) dari js/dbcore.js + wrapper.js.
   Jalankan:  node apps-script/build.js   (hanya perlu bila js/dbcore.js diubah) */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const head = '/* BONDWISE – Google Apps Script. Tempel SELURUH isi berkas ini ke Code.gs (lihat PANDUAN-PUBLIKASI.md).\n   Bagian pertama adalah js/dbcore.js (logika kelas), bagian kedua penyimpanan Google Drive. */\n\n';
fs.writeFileSync(path.join(__dirname, 'Code.gs'), head + fs.readFileSync(path.join(root, 'js', 'dbcore.js'), 'utf8') + fs.readFileSync(path.join(__dirname, 'wrapper.js'), 'utf8'));
console.log('apps-script/Code.gs dibuat');

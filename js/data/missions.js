/* data/missions.js – metadata misi (tampilan dashboard). Soal ada di Tahap 3. */
const MISSIONS = [
  { id:'ion', title:'Misi Ikatan Ion', tone:'emerald',
    desc:'Telusuri serah-terima elektron antara logam dan nonmetal.',
    indicators:['Pembentukan ion dan kestabilan konfigurasi elektron','Rumus dan struktur Lewis senyawa ion','Sifat fisik senyawa ion'] },
  { id:'kovalen', title:'Misi Ikatan Kovalen', tone:'gold',
    desc:'Pelajari pemakaian pasangan elektron bersama antaratom nonmetal.',
    indicators:['Struktur Lewis, PEI, dan PEB','Ikatan kovalen tunggal, rangkap, dan koordinasi','Kepolaran dan sifat senyawa kovalen'] },
  { id:'logam', title:'Misi Ikatan Logam', tone:'coral',
    desc:'Pahami lautan elektron yang membuat logam mengilap dan menghantar listrik.',
    indicators:['Model lautan elektron','Sifat logam: konduktor, dapat ditempa, mengilap','Faktor kekuatan ikatan logam'] }
];
const BOSS_META = { id:'boss', title:'Final Boss', tone:'coral', indicators:[] };
const REQUIRE_MATERI = true;   // true: misi baru terbuka setelah materi ditandai dibaca
const POINTS_PER_QUESTION = 20;   // 5 soal x 20 = 100
const BADGE_MIN_SCORE = 80;       // skor minimal untuk mendapat badge

const assert = require('assert');
const B = require('../js/data/boss.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const rakit = (c, a) => B.makeRakitTask(c, a);
const elek = (d, a) => B.makeElekTask(d, a);
/* generator acak berbasis seed agar hasil uji bisa diulang */
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

console.log('Rakit senyawa (satu kesempatan)');
t('MgCl2 benar -> 5 poin', () => {
  const T = rakit('Mg', 'Cl'); assert.strictEqual(T.target, 'MgCl₂');
  const r = B.evalRakit(T, { Mg: 1, Cl: 2 });
  assert.strictEqual(r.status, 'benar'); assert.strictEqual(B.scoreRakit(r.status), 5);
});
t('MgCl2 salah (muatan +1) -> hangus, 0 poin', () => {
  const r = B.evalRakit(rakit('Mg', 'Cl'), { Mg: 1, Cl: 1 });
  assert.strictEqual(r.status, 'salah'); assert.strictEqual(B.scoreRakit(r.status), 0);
});
t('MgCl2 netral tetapi belum paling sederhana -> hampir, 2 poin', () => {
  const r = B.evalRakit(rakit('Mg', 'Cl'), { Mg: 2, Cl: 4 });
  assert.strictEqual(r.status, 'hampir'); assert.strictEqual(B.scoreRakit(r.status), 2);
});
t('ion yang tidak dibutuhkan -> salah', () => {
  assert.strictEqual(B.evalRakit(rakit('Mg', 'Cl'), { Mg: 1, Cl: 2, Na: 1 }).status, 'salah');
});
t('hanya satu jenis ion -> kurang (belum dihitung jawaban)', () => {
  assert.strictEqual(B.evalRakit(rakit('Mg', 'Cl'), { Mg: 1 }).status, 'kurang');
});
t('Al2O3: 2 Al3+ dan 3 O2- benar, penjelasan memuat rumus', () => {
  const T = rakit('Al', 'O'); assert.strictEqual(T.target, 'Al₂O₃');
  const r = B.evalRakit(T, { Al: 2, O: 3 });
  assert.strictEqual(r.status, 'benar'); assert.ok(r.msg.includes('Al₂O₃'));
});
t('Na2O, CaF2, AlCl3, MgO: rumus benar', () => {
  assert.strictEqual(B.evalRakit(rakit('Na', 'O'), { Na: 2, O: 1 }).status, 'benar');
  assert.strictEqual(B.evalRakit(rakit('Ca', 'F'), { Ca: 1, F: 2 }).status, 'benar');
  assert.strictEqual(rakit('Al', 'Cl').target, 'AlCl₃');
  assert.strictEqual(rakit('Mg', 'O').target, 'MgO');
});

console.log('Pindah elektron (satu kesempatan)');
t('Mg ke 2 Cl: selesai tanpa salah -> 5 poin, ion Mg2+ dan Cl-', () => {
  const T = elek('Mg', 'Cl'); assert.strictEqual(T.nC, 1); assert.strictEqual(T.nA, 2);
  const a = B.newElek(T);
  assert.strictEqual(B.moveElek(a, 'Mg1', 'Cl1').status, 'benar');
  assert.strictEqual(B.moveElek(a, 'Mg1', 'Cl2').status, 'benar');
  assert.strictEqual(B.eleDone(a), true);
  assert.strictEqual(B.atomCharge(a[0]), 2);
  assert.strictEqual(B.atomCharge(a[1]), -1);
  assert.strictEqual(B.scoreElek(0), 5);
});
t('langkah tidak valid (nonlogam sebagai sumber) -> salah, soal hangus', () => {
  const a = B.newElek(elek('Mg', 'Cl'));
  assert.strictEqual(B.moveElek(a, 'Cl1', 'Mg1').status, 'salah');
  assert.strictEqual(B.scoreElek(1), 0);
});
t('Cl yang sudah oktet menolak elektron tambahan', () => {
  const a = B.newElek(elek('Mg', 'Cl'));
  B.moveElek(a, 'Mg1', 'Cl1');
  assert.strictEqual(B.moveElek(a, 'Mg1', 'Cl1').status, 'salah');
});
t('Na ke O (2 Na, 1 O): O2- dan dua Na+', () => {
  const T = elek('Na', 'O'); assert.strictEqual(T.nC, 2); assert.strictEqual(T.nA, 1);
  const a = B.newElek(T);
  B.moveElek(a, 'Na1', 'O1'); B.moveElek(a, 'Na2', 'O1');
  assert.strictEqual(B.eleDone(a), true);
  assert.strictEqual(B.atomCharge(a[2]), -2);
  assert.strictEqual(B.atomCharge(a[0]), 1);
});
t('logam ke logam diabaikan (bukan langkah)', () => {
  const a = B.newElek(elek('Na', 'O'));
  assert.strictEqual(B.moveElek(a, 'Na1', 'Na1').status, 'abaikan');
});

console.log('Pengacakan soal');
t('kumpulan rakit berisi 15 kombinasi, elektron 12 kombinasi (maks. 2 atom per sisi)', () => {
  assert.strictEqual(B.rakitPool().length, 15);
  assert.strictEqual(B.electronPool().length, 12);
});
t('satu sesi berisi 4 soal rakit dan 2 soal elektron, tanpa soal kembar', () => {
  const s = B.buildSet(seeded(7));
  assert.strictEqual(s.rakit.length, 4); assert.strictEqual(s.elek.length, 2);
  assert.strictEqual(new Set(s.rakit.map(x => x.target)).size, 4);
  assert.notStrictEqual(s.elek[0].title, s.elek[1].title);
});
t('siswa berbeda (seed berbeda) mendapat kumpulan soal berbeda', () => {
  const key = s => s.rakit.map(x => x.target).join(',') + '|' + s.elek.map(x => x.title).join(',');
  const keys = new Set([1, 2, 3, 4, 5].map(k => key(B.buildSet(seeded(k)))));
  assert.ok(keys.size > 1, 'semua siswa mendapat soal yang sama');
});
t('ulangi Fase 1 (seed baru) juga menghasilkan soal baru', () => {
  const a = B.buildSet(seeded(11)), b = B.buildSet(seeded(12));
  assert.notStrictEqual(a.rakit.map(x => x.target).join(), b.rakit.map(x => x.target).join());
});

console.log('\nSemua ' + n + ' pengujian lolos.');
assert.strictEqual(B.MAX_RAKIT + B.MAX_ELEK, 30);
console.log('Maksimum Fase 1 = rakit ' + B.MAX_RAKIT + ' + elektron ' + B.MAX_ELEK + ' = 30');

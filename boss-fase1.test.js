const assert = require('assert');
const B = require('../js/data/boss.js');
const T = id => B.RAKIT_TASKS.find(t => t.id === id);
const E = id => B.ELEK_TASKS.find(t => t.id === id);
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };

console.log('Rakit senyawa');
t('MgCl2: 1 Mg2+ + 2 Cl- benar tanpa salah -> 5 poin', () => {
  const r = B.evalRakit(T('r1'), { Mg: 1, Cl: 2 });
  assert.strictEqual(r.status, 'benar'); assert.strictEqual(B.scoreRakit('benar', 0), 5);
});
t('MgCl2: setelah salah dulu, benar -> 3 poin', () => {
  assert.strictEqual(B.scoreRakit('benar', 1), 3);
});
t('MgCl2: 2 Mg2+ + 4 Cl- netral tetapi belum paling sederhana -> hampir, 2 poin', () => {
  const r = B.evalRakit(T('r1'), { Mg: 2, Cl: 4 });
  assert.strictEqual(r.status, 'hampir'); assert.strictEqual(B.scoreRakit('hampir'), 2);
});
t('MgCl2: 1 Mg2+ + 1 Cl- muatan +1 -> salah', () => {
  const r = B.evalRakit(T('r1'), { Mg: 1, Cl: 1 });
  assert.strictEqual(r.status, 'salah'); assert.strictEqual(r.net, 1);
});
t('MgCl2: ada Na+ yang tidak dibutuhkan -> salah', () => {
  assert.strictEqual(B.evalRakit(T('r1'), { Mg: 1, Cl: 2, Na: 1 }).status, 'salah');
});
t('MgCl2: hanya Mg2+ -> kurang (tidak dihitung salah)', () => {
  assert.strictEqual(B.evalRakit(T('r1'), { Mg: 1 }).status, 'kurang');
});
t('Al2O3: 2 Al3+ + 3 O2- benar (contoh brief)', () => {
  const r = B.evalRakit(T('r2'), { Al: 2, O: 3 });
  assert.strictEqual(r.status, 'benar'); assert.ok(r.msg.includes('Al₂O₃'));
});
t('Al2O3: 3 Al3+ + 2 O2- salah (muatan +3)', () => {
  const r = B.evalRakit(T('r2'), { Al: 3, O: 2 });
  assert.strictEqual(r.status, 'salah'); assert.strictEqual(r.net, 5);
});
t('Al2O3: 6 Al3+ + 9 O2- netral tetapi belum sederhana -> hampir', () => {
  assert.strictEqual(B.evalRakit(T('r2'), { Al: 6, O: 9 }).status, 'hampir');
});
t('Na2O: 2 Na+ + 1 O2- benar; 1 Na+ + 1 O2- salah', () => {
  assert.strictEqual(B.evalRakit(T('r3'), { Na: 2, O: 1 }).status, 'benar');
  assert.strictEqual(B.evalRakit(T('r3'), { Na: 1, O: 1 }).status, 'salah');
});
t('CaF2: 1 Ca2+ + 2 F- benar; 2 Ca2+ + 4 F- hampir', () => {
  assert.strictEqual(B.evalRakit(T('r4'), { Ca: 1, F: 2 }).status, 'benar');
  assert.strictEqual(B.evalRakit(T('r4'), { Ca: 2, F: 4 }).status, 'hampir');
});

console.log('Pindah elektron');
t('e1: Mg melepas 2 elektron ke 2 Cl -> semua selesai, ion Mg2+ dan Cl-', () => {
  const a = B.newElek(E('e1'));
  assert.strictEqual(B.moveElek(a, 'Mg', 'Cl1').status, 'benar');
  assert.strictEqual(B.eleDone(a), false);
  assert.strictEqual(B.moveElek(a, 'Mg', 'Cl2').status, 'benar');
  assert.strictEqual(B.eleDone(a), true);
  assert.strictEqual(B.atomCharge(a[0]), 2);     // Mg2+
  assert.strictEqual(B.atomCharge(a[1]), -1);    // Cl-
  assert.strictEqual(B.ionLabel('Mg', 2), 'Mg²⁺');
});
t('e1: Cl tidak boleh melepas elektron ke Mg (nonlogam sebagai sumber)', () => {
  const a = B.newElek(E('e1'));
  assert.strictEqual(B.moveElek(a, 'Cl1', 'Mg').status, 'salah');
});
t('e1: Cl yang sudah oktet menolak elektron tambahan', () => {
  const a = B.newElek(E('e1'));
  B.moveElek(a, 'Mg', 'Cl1');
  assert.strictEqual(B.moveElek(a, 'Mg', 'Cl1').status, 'salah');
});
t('e1: Mg yang sudah kehilangan 2 elektron tidak bisa melepas lagi', () => {
  const a = B.newElek(E('e1'));
  B.moveElek(a, 'Mg', 'Cl1'); B.moveElek(a, 'Mg', 'Cl2');
  assert.strictEqual(B.moveElek(a, 'Mg', 'Cl1').status, 'salah');
});
t('e1: logam ke logam ditolak', () => {
  const a = B.newElek(E('e1'));
  assert.strictEqual(B.moveElek(a, 'Mg', 'Mg').status, 'abaikan');
});
t('e2: Na melepas 1 elektron ke O dua kali -> O2- dan dua Na+', () => {
  const a = B.newElek(E('e2'));
  B.moveElek(a, 'Na1', 'O'); assert.strictEqual(B.eleDone(a), false);
  B.moveElek(a, 'Na2', 'O'); assert.strictEqual(B.eleDone(a), true);
  assert.strictEqual(B.atomCharge(a[2]), -2);
  assert.strictEqual(B.atomCharge(a[0]), 1);
});
t('skor elektron: 0 salah -> 5, 1 salah -> 3, lebih -> 1', () => {
  assert.strictEqual(B.scoreElek(0), 5);
  assert.strictEqual(B.scoreElek(1), 3);
  assert.strictEqual(B.scoreElek(2), 1);
});

console.log('\nSemua ' + n + ' pengujian lolos.');
console.log('Maksimum Fase 1 = rakit ' + B.MAX_RAKIT + ' + elektron ' + B.MAX_ELEK + ' = ' + (B.MAX_RAKIT + B.MAX_ELEK));
assert.strictEqual(B.MAX_RAKIT + B.MAX_ELEK, 30);

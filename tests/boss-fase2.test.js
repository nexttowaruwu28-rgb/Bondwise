const assert = require('assert');
const B = require('../js/data/boss2.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const lewis = id => B.LEWIS.find(m => m.id === id);
const lab = id => B.LAB.find(m => m.id === id);
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const allLone = m => Object.fromEntries(m.lone.map(l => [l.id, true]));
/* jawaban benar untuk Lewis: semua ikatan, dan pasangan bebas sesuai kebutuhan tiap atom */
function solveLewis(m) {
  const lone = {}, need = B.needLone(m);
  m.atoms.forEach((a, i) => {
    const slots = m.lone.filter(l => l.atom === i);
    for (let k = 0; k < need[i].pairs; k++) lone[slots[k].id] = true;
  });
  return { bonds: m.bonds.map(() => 1), lone };
}
function solveLab(m) { return m.bonds.map((_, k) => B.correctArrow(m, k)); }

console.log('Struktur Lewis');
t('H2O benar -> 5 poin (2 PEI, 2 PEB)', () => {
  const m = lewis('H2O'); assert.strictEqual(B.expectedPei(m), 2); assert.strictEqual(B.expectedPeb(m), 2);
  const r = B.evalLewis(m, solveLewis(m)); assert.strictEqual(r.score, 5); assert.ok(r.full);
});
t('NH3 benar -> 5 poin (3 PEI, 1 PEB)', () => {
  const m = lewis('NH3'); assert.strictEqual(B.expectedPeb(m), 1);
  assert.strictEqual(B.evalLewis(m, solveLewis(m)).score, 5);
});
t('CH4 benar -> 5 poin (4 PEI, 0 PEB)', () => {
  const m = lewis('CH4'); assert.strictEqual(B.expectedPeb(m), 0);
  assert.strictEqual(B.evalLewis(m, solveLewis(m)).score, 5);
});
t('HCl benar -> 5 poin (1 PEI, 3 PEB)', () => {
  const m = lewis('HCl'); assert.strictEqual(B.expectedPeb(m), 3);
  assert.strictEqual(B.evalLewis(m, solveLewis(m)).score, 5);
});
t('H2O kurang satu PEB -> skor parsial (bukan 0)', () => {
  const m = lewis('H2O'); const st = solveLewis(m); delete st.lone[m.lone[0].id];
  const r = B.evalLewis(m, st); assert.ok(r.score > 0 && r.score < 5, 'skor ' + r.score);
});
t('H2O hanya satu ikatan -> skor parsial dihitung per atom', () => {
  const m = lewis('H2O'); const r = B.evalLewis(m, { bonds: [1, 0], lone: { O1: true, O2: true } });
  assert.strictEqual(r.score, 1);
  assert.strictEqual(r.atomRows.filter(x => x.ok).length, 1);
});
t('tidak menaruh apa pun -> 0 poin (hangus)', () => {
  const m = lewis('NH3'); assert.strictEqual(B.evalLewis(m, { bonds: [0, 0, 0], lone: {} }).score, 0);
});
t('total elektron valensi: H2O 8, NH3 8, CH4 8, HCl 8', () => {
  ['H2O', 'NH3', 'CH4', 'HCl'].forEach(id => assert.strictEqual(B.totalValence(lewis(id)), 8, id));
});

console.log('Laboratorium kepolaran');
t('H2O: panah menuju O dan keputusan polar -> 5 poin', () => {
  const m = lab('H2O'); const r = B.evalLab(m, solveLab(m), 'polar');
  assert.strictEqual(r.score, 5); assert.strictEqual(r.cancels, false);
});
t('CO2: panah menuju O saling meniadakan, nonpolar -> 5 poin', () => {
  const m = lab('CO2'); const r = B.evalLab(m, solveLab(m), 'nonpolar');
  assert.strictEqual(r.score, 5); assert.strictEqual(r.cancels, true);
});
t('BF3: nonpolar dengan panah benar -> 5 poin', () => {
  const m = lab('BF3'); assert.strictEqual(B.evalLab(m, solveLab(m), 'nonpolar').score, 5);
});
t('NH3: polar dengan panah benar -> 5 poin; memilih nonpolar -> 3 poin', () => {
  const m = lab('NH3');
  assert.strictEqual(B.evalLab(m, solveLab(m), 'polar').score, 5);
  assert.strictEqual(B.evalLab(m, solveLab(m), 'nonpolar').score, 3);
});
t('CO2 dengan keputusan salah dan panah searah -> skor parsial', () => {
  const m = lab('CO2'); const r = B.evalLab(m, [1, 1], 'polar');
  assert.ok(r.score < 5 && r.score >= 0);
});
t('panah menuju atom yang lebih elektronegatif (O > C pada CO2)', () => {
  const m = lab('CO2');
  // panah 2 = menuju atom kedua pada pasangan ikatan; pada CO2 kedua ikatan menuju O
  assert.strictEqual(B.correctArrow(m, 0), 2);   // bond [C, O] (indeks 0 -> O)
  assert.strictEqual(B.correctArrow(m, 1), 2);   // bond [C, O] (indeks 2 -> O)
});

console.log('Pengacakan');
t('sesi berisi 4 soal Lewis dan 3 soal laboratorium dari 4 molekul', () => {
  const s = B.buildSet(seeded(3));
  assert.strictEqual(s.lewis.length, 4); assert.strictEqual(s.lab.length, 3);
  assert.strictEqual(new Set(s.lab.map(m => m.id)).size, 3);
});
t('urutan soal berbeda untuk siswa yang berbeda', () => {
  const keys = new Set([1, 2, 3, 4, 5, 6].map(k => B.buildSet(seeded(k)).lewis.map(m => m.id).join()));
  assert.ok(keys.size > 1);
});

console.log('\nSemua ' + n + ' pengujian Fase 2 lolos.');
console.log('Maksimum Fase 2 = Lewis ' + B.MAX_LEWIS + ' + kepolaran ' + B.MAX_LAB + ' = ' + (B.MAX_LEWIS + B.MAX_LAB));
assert.strictEqual(B.MAX_LEWIS + B.MAX_LAB, 35);

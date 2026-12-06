const assert = require('assert');
const B = require('../js/data/boss3.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const caseOK = c => ({ cls: c.answer, reason: c.ok });

console.log('Bagian A: Detektif Zat Misterius');
t('bank berisi 7 kasus dengan id unik dan jenis yang valid', () => {
  assert.strictEqual(B.CASES.length, 7);
  assert.strictEqual(new Set(B.CASES.map(c => c.id)).size, 7);
  B.CASES.forEach(c => assert.ok(['ion', 'kovalen', 'logam'].includes(c.answer), c.id));
  B.CASES.forEach(c => assert.ok(c.reasons.length === 3 && c.ok >= 0 && c.ok < 3, c.id));
});
t('jawaban kelas dan alasan benar -> 5 poin', () => {
  B.CASES.forEach(c => assert.strictEqual(B.evalCase(c, caseOK(c)).score, 5, c.id));
});
t('kelas benar, alasan salah -> 3 poin', () => {
  B.CASES.forEach(c => {
    const wrong = c.reasons.findIndex((_, i) => i !== c.ok);
    assert.strictEqual(B.evalCase(c, { cls: c.answer, reason: wrong }).score, 3, c.id);
  });
});
t('kelas salah -> 0 poin (hangus), walau alasannya benar', () => {
  B.CASES.forEach(c => {
    const wrong = Object.keys(B.CLASS).find(k => k !== c.answer);
    const r = B.evalCase(c, { cls: wrong, reason: c.ok });
    assert.strictEqual(r.score, 0, c.id); assert.ok(r.hangus);
  });
});

console.log('Bagian B: Urutkan dan Pasangkan');
t('jawaban urutan dihitung dari nilai titik leleh dengan arah yang benar', () => {
  const s1 = B.SORTS.find(x => x.id === 's1'); assert.deepStrictEqual(s1.answer, ['Li', 'Na', 'K']);
  const s2 = B.SORTS.find(x => x.id === 's2'); assert.deepStrictEqual(s2.answer, ['Na', 'Mg', 'Al']);
  const s3 = B.SORTS.find(x => x.id === 's3'); assert.deepStrictEqual(s3.answer, ['MgO', 'NaCl', 'Na']);
  const s4 = B.SORTS.find(x => x.id === 's4'); assert.deepStrictEqual(s4.answer, ['K', 'Na', 'Li']);
});
t('urutan benar -> 5 poin; dua posisi benar dari tiga -> 3 poin; nol benar -> 0', () => {
  const s1 = B.SORTS[0];
  assert.strictEqual(B.evalSort(s1, [...s1.answer]).score, 5);
  assert.strictEqual(B.evalSort(s1, [s1.answer[0], s1.answer[2], s1.answer[1]]).score, 1); // hanya posisi 1 benar
  const twoOk = B.evalSort(s1, [s1.answer[0], s1.answer[1], s1.answer[1]]);
  assert.strictEqual(twoOk.correct, 2); assert.strictEqual(twoOk.score, 3);
  assert.strictEqual(B.evalSort(s1, ['K', 'Li', 'Na']).score, 0);
});
t('pasangan benar -> 5 poin; dua dari tiga -> 3 poin; nol -> 0', () => {
  const p = B.PAIRS[0];
  const good = Object.fromEntries(p.pairs.map(([f, j]) => [f, j]));
  assert.strictEqual(B.evalPair(p, good).score, 5);
  const two = { ...good, Mg: 'ion' };
  assert.strictEqual(B.evalPair(p, two).correct, 2); assert.strictEqual(B.evalPair(p, two).score, 3);
  assert.strictEqual(B.evalPair(p, {}).score, 0);
});
t('setiap pasangan memakai jenis yang ada di pilihan', () => {
  B.PAIRS.forEach(p => p.pairs.forEach(([, j]) => assert.ok(['ion', 'kovalen', 'logam'].includes(j), p.id)));
});

console.log('Pengacakan dan skor');
t('sesi berisi 4 kasus dan 3 soal Bagian B', () => {
  for (let k = 1; k <= 30; k++) {
    const s = B.buildSet(seeded(k));
    assert.strictEqual(s.cases.length, B.N_CASE);
    assert.strictEqual(s.tasks.length, B.N_TASK);
    assert.strictEqual(new Set(s.cases.map(c => c.id)).size, B.N_CASE);
  }
});
t('kolom kanan pasangan diacak tetapi memuat jenis yang sama', () => {
  const s = B.buildSet(seeded(9));
  s.tasks.filter(x => x.kind === 'pair').forEach(x => {
    assert.deepStrictEqual([...x.rightShown].sort(), x.pairs.map(p => p[1]).sort());
  });
});
t('semua kasus dan soal Bagian B muncul dalam banyak sesi', () => {
  const sc = new Set(), st = new Set();
  for (let k = 1; k <= 300; k++) { const s = B.buildSet(seeded(k)); s.cases.forEach(c => sc.add(c.id)); s.tasks.forEach(x => st.add(x.id)); }
  assert.strictEqual(sc.size, B.CASES.length);
  assert.strictEqual(st.size, B.SORTS.length + B.PAIRS.length);
});
t('skor maksimum Fase 3 tetap 35', () => {
  assert.strictEqual(B.MAX_A + B.MAX_B, 35);
  assert.strictEqual(B.N_CASE * 5, B.MAX_A);
  assert.strictEqual(B.N_TASK * 5, B.MAX_B);
});

console.log('\nSemua ' + n + ' pengujian Fase 3 lolos.');

const assert = require('assert');
const B = require('../js/data/boss2.js');
let n = 0;
const t = (name, fn) => { fn(); n++; console.log('  ok  ' + name); };
const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

/* jawaban benar untuk Lewis: semua ikatan, dan pasangan bebas sesuai kebutuhan tiap atom */
function solveLewis(m) {
  const lone = {}, need = B.needLone(m);
  m.atoms.forEach((a, i) => {
    const slots = m.lone.filter(l => l.atom === i);
    for (let k = 0; k < need[i].pairs; k++) lone[slots[k].id] = true;
  });
  return { bonds: m.bonds.map(() => 1), lone };
}
const solveLab = m => m.bonds.map((_, k) => B.correctArrow(m, k));

console.log('Bank Struktur Lewis');
t('bank berisi 8 molekul Lewis dengan id unik', () => {
  assert.strictEqual(B.LEWIS.length, 8);
  assert.strictEqual(new Set(B.LEWIS.map(m => m.id)).size, 8);
});
t('setiap molekul Lewis bisa mencapai skor penuh 5 bila jawabannya benar', () => {
  B.LEWIS.forEach(m => {
    const r = B.evalLewis(m, solveLewis(m));
    assert.ok(r.full, m.id + ' skor ' + r.score + ' valOk ' + r.valOk + ' peiOk ' + r.peiOk + ' pebOk ' + r.pebOk);
  });
});
t('setiap molekul Lewis: semua ruang pasangan bebas punya atom induk yang valid', () => {
  B.LEWIS.forEach(m => m.lone.forEach(l => assert.ok(m.atoms[l.atom], m.id + ' ' + l.id)));
});
t('setiap molekul Lewis: jumlah ruang pasangan bebas cukup untuk tiap atom', () => {
  B.LEWIS.forEach(m => {
    const need = B.needLone(m);
    m.atoms.forEach((a, i) => {
      const slots = m.lone.filter(l => l.atom === i).length;
      assert.ok(slots >= need[i].pairs, m.id + ' atom ' + a.s + ' butuh ' + need[i].pairs + ' ruang, tersedia ' + slots);
    });
  });
});
t('elektron valensi dan PEI/PEB konsisten untuk semua molekul Lewis', () => {
  B.LEWIS.forEach(m => {
    const pairs = B.expectedPei(m) + B.expectedPeb(m);
    assert.strictEqual(2 * pairs, B.totalValence(m), m.id);
  });
});
t('jawaban kosong tetap 0 poin untuk semua molekul Lewis', () => {
  B.LEWIS.forEach(m => assert.strictEqual(B.evalLewis(m, { bonds: m.bonds.map(() => 0), lone: {} }).score, 0, m.id));
});

console.log('Bank Laboratorium Kepolaran');
t('bank berisi 10 molekul laboratorium dengan id unik', () => {
  assert.strictEqual(B.LAB.length, 10);
  assert.strictEqual(new Set(B.LAB.map(m => m.id)).size, 10);
});
t('setiap molekul laboratorium: panah benar dan keputusan benar -> skor 5', () => {
  B.LAB.forEach(m => {
    const r = B.evalLab(m, solveLab(m), m.polar ? 'polar' : 'nonpolar');
    assert.strictEqual(r.score, 5, m.id);
  });
});
t('setiap molekul laboratorium: resultan panah benar sesuai label polar/nonpolar', () => {
  B.LAB.forEach(m => {
    const r = B.evalLab(m, solveLab(m), m.polar ? 'polar' : 'nonpolar');
    assert.strictEqual(r.cancels, !m.polar, m.id + ' resultan ' + r.resultantMag.toFixed(3));
  });
});
t('setiap molekul laboratorium: keputusan salah tetap memberi 3 poin dari panah', () => {
  B.LAB.forEach(m => {
    const wrong = m.polar ? 'nonpolar' : 'polar';
    assert.strictEqual(B.evalLab(m, solveLab(m), wrong).score, 3, m.id);
  });
});
t('panah menuju atom yang kurang elektronegatif tidak lolos pada molekul simetris', () => {
  B.LAB.filter(m => !m.polar && m.bonds.length > 1).forEach(m => {
    const arrows = m.bonds.map((_, k) => { const c = B.correctArrow(m, k); return c === 0 ? 0 : (c === 1 ? 2 : 1); });
    const r = B.evalLab(m, arrows, 'nonpolar');
    assert.ok(r.score < 5, m.id);
  });
});
t('panah pada ikatan antar atom yang sama EN (Cl2) harus kosong', () => {
  const m = B.LAB.find(x => x.id === 'Cl2');
  assert.strictEqual(B.correctArrow(m, 0), 0);
});

console.log('Pengacakan dari bank');
t('setiap sesi mengambil 4 Lewis dan 3 laboratorium yang berbeda', () => {
  for (let k = 1; k <= 50; k++) {
    const s = B.buildSet(seeded(k));
    assert.strictEqual(s.lewis.length, B.N_LEWIS);
    assert.strictEqual(s.lab.length, B.N_LAB);
    assert.strictEqual(new Set(s.lewis.map(m => m.id)).size, B.N_LEWIS);
    assert.strictEqual(new Set(s.lab.map(m => m.id)).size, B.N_LAB);
  }
});
t('dengan banyak sesi, semua molekul Lewis dan laboratorium muncul', () => {
  const seenL = new Set(), seenA = new Set();
  for (let k = 1; k <= 400; k++) {
    const s = B.buildSet(seeded(k));
    s.lewis.forEach(m => seenL.add(m.id));
    s.lab.forEach(m => seenA.add(m.id));
  }
  assert.strictEqual(seenL.size, B.LEWIS.length, 'Lewis muncul: ' + [...seenL].join(','));
  assert.strictEqual(seenA.size, B.LAB.length, 'Lab muncul: ' + [...seenA].join(','));
});
t('dua sesi berbeda biasanya menghasilkan urutan soal yang berbeda', () => {
  const keys = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(k => B.buildSet(seeded(k)).lewis.map(m => m.id).join()));
  assert.ok(keys.size > 4, 'hanya ' + keys.size + ' urutan');
});
t('skor maksimum Fase 2 tetap 35', () => {
  assert.strictEqual(B.MAX_LEWIS + B.MAX_LAB, 35);
  assert.strictEqual(B.N_LEWIS * 5, B.MAX_LEWIS);
  assert.strictEqual(B.N_LAB * 5, B.MAX_LAB);
});

console.log('\nSemua ' + n + ' pengujian bank soal Fase 2 lolos.');

/* data/boss3.js – Final Boss Fase 3 (Selidiki): Detektif Zat Misterius (Bagian A) dan Urutkan dan Pasangkan (Bagian B).
   Data dan penilaian murni tanpa DOM, sehingga bisa diuji dengan Node.
   Aturan sama dengan Fase 1 dan 2: satu kali periksa per soal. Jawaban yang diperiksa langsung ditutup (hangus bila 0 poin).
   Semua data (sifat zat, titik leleh, ikatan) berasal dari materi.
   Skor Fase 3 maksimal 35: Detektif 4 kasus x 5 = 20, Urutkan dan Pasangkan 3 soal x 5 = 15. */
const BOSS_F3 = (() => {
  const N_CASE = 4, N_TASK = 3;
  const MAX_A = 20, MAX_B = 15;
  const CLASS = { ion:'Senyawa ion', kovalen:'Senyawa kovalen', logam:'Logam' };

  /* Bagian A: kasus. clues = sifat yang diamati. reasons: tiga alasan, ok = indeks alasan yang tepat. */
  const CASES = [
    { id:'k1', clues:['Padat keras tetapi rapuh.', 'Titik leleh tinggi, ± 801 °C.', 'Padat tidak menghantarkan listrik, tetapi lelehannya menghantarkan listrik.'],
      answer:'ion', reasons:['ion-ion terikat kuat dalam kisi dan bebas bergerak saat dilelehkan', 'atom-atom netral berbagi pasangan elektron sehingga tidak ada muatan', 'elektron bebas dalam padatan dapat bergerak dan membawa arus'], ok:0,
      explain:'Kristal ion tersusun dari ion yang terikat kuat. Dalam padatan ion tidak bergerak bebas, tetapi saat melebur ion bebas membawa muatan.' },
    { id:'k2', clues:['Padat keras dan rapuh.', 'Titik leleh sangat tinggi, ± 2.850 °C.', 'Lelehannya menghantarkan listrik.'],
      answer:'ion', reasons:['gaya tarik antarion sangat kuat, sehingga diperlukan suhu tinggi untuk melelehkannya', 'molekul netral hanya tarik-menarik lemah sehingga mudah mendidih', 'lapisan logam dapat bergeser tanpa memutus ikatan'], ok:0,
      explain:'Titik leleh tinggi berasal dari gaya tarik antarion yang kuat dalam kisi.' },
    { id:'k3', clues:['Berwujud cair pada suhu kamar.', 'Titik didih rendah.', 'Tidak menghantarkan listrik dalam wujud apa pun.'],
      answer:'kovalen', reasons:['gaya antarmolekul yang lemah mudah diatasi saat mendidih, dan tidak ada ion atau elektron bebas', 'ion-ion bebas bergerak dalam cairan sehingga mudah mendidih', 'elektron valensi dapat berpindah bebas antaratom'], ok:0,
      explain:'Senyawa kovalen sederhana bertitik didih rendah karena gaya antarmolekulnya lemah. Tidak ada partikel bermuatan yang membawa arus.' },
    { id:'k4', clues:['Mengilap dan dapat ditempa.', 'Dapat ditarik menjadi kawat.', 'Menghantarkan listrik dengan baik dalam wujud padat.'],
      answer:'logam', reasons:['lautan elektron bebas dapat bergerak sehingga menghantarkan listrik dalam wujud padat', 'ion-ion bebas bergerak dalam padatan sehingga menghantarkan listrik', 'atom saling berbagi pasangan elektron dalam kisi yang kaku'], ok:0,
      explain:'Logam memiliki elektron bebas yang tersebar di antara kation. Elektron itulah yang menghantarkan listrik.' },
    { id:'k5', clues:['Padat keras dan rapuh.', 'Larut dalam air.', 'Larutannya menghantarkan listrik.'],
      answer:'ion', reasons:['molekul air menarik ion sehingga gaya antarion dalam kisi teratasi dan ion bebas bergerak', 'air memberikan elektron bebas kepada zat sehingga terjadi arus', 'zat terurai menjadi molekul netral yang menghantarkan listrik'], ok:0,
      explain:'Ujung-ujung molekul air yang polar menarik ion dari kisi. Ion yang bebas bergerak dalam larutan membawa arus.' },
    { id:'k6', clues:['Titik leleh rendah dan mudah menguap.', 'Larutannya dalam air tidak menghantarkan listrik.', 'Padat tidak menghantarkan listrik.'],
      answer:'kovalen', reasons:['gula dan senyawa kovalen larut sebagai molekul netral tanpa menghasilkan ion', 'ion-ion dalam larutan saling menetralkan muatan', 'air membentuk ikatan logam dengan zat terlarut'], ok:0,
      explain:'Senyawa kovalen larut sebagai molekul utuh yang netral, sehingga tidak ada ion untuk membawa arus.' },
    { id:'k7', clues:['Mengilap dan dapat dibengkokkan.', 'Menghantarkan panas dengan baik.', 'Keras tetapi liat, tidak mudah pecah dipukul.'],
      answer:'logam', reasons:['lapisan kation dapat bergeser tanpa memutus ikatan, sehingga logam liat', 'ion sejenis saling tolak-menolak sehingga logam rapuh', 'gaya antarmolekul yang lemah memungkinkan logam bergeser'], ok:0,
      explain:'Kation logam dapat bergeser dalam lautan elektron tanpa memutus ikatan. Itulah sebabnya logam liat.' }
  ];

  /* Bagian B: urutkan. items = nilai titik leleh dari materi (± °C). dir 'tertinggi' atau 'terendah'. */
  const SORTS = [
    { id:'s1', kind:'sort', title:'Urutkan dari titik leleh tertinggi: logam golongan 1',
      dir:'tertinggi', items:[{ k:'Li', v:181 }, { k:'Na', v:98 }, { k:'K', v:63 }],
      explain:'Dari Li ke K jari-jari atom bertambah, sehingga ikatan logam melemah dan titik leleh turun.' },
    { id:'s2', kind:'sort', title:'Urutkan dari titik leleh terendah: logam periode 3',
      dir:'terendah', items:[{ k:'Al', v:660 }, { k:'Mg', v:650 }, { k:'Na', v:98 }],
      explain:'Dari Na ke Al elektron valensi bertambah dan jari-jari mengecil, sehingga ikatan logam menguat.' },
    { id:'s3', kind:'sort', title:'Urutkan dari titik leleh tertinggi: ion dan logam',
      dir:'tertinggi', items:[{ k:'NaCl', v:801 }, { k:'MgO', v:2850 }, { k:'Na', v:98 }],
      explain:'MgO memiliki muatan ion lebih besar sehingga gaya tarik antarion lebih kuat. Na logam memiliki titik leleh terendah di antara ketiganya.' },
    { id:'s4', kind:'sort', title:'Urutkan dari titik leleh terendah: logam golongan 1',
      dir:'terendah', items:[{ k:'Li', v:181 }, { k:'K', v:63 }, { k:'Na', v:98 }],
      explain:'K memiliki titik leleh terendah, diikuti Na, lalu Li.' }
  ];
  /* urutan jawaban benar dihitung dari nilai, supaya tidak salah tulis */
  SORTS.forEach(t => {
    t.answer = [...t.items].sort((a, b) => (t.dir === 'tertinggi' ? b.v - a.v : a.v - b.v)).map(x => x.k);
  });

  /* Pasangkan rumus dengan jenis zat. pairs = [rumus, jenis] */
  const PAIRS = [
    { id:'p1', kind:'pair', title:'Pasangkan setiap zat dengan jenisnya',
      pairs:[['NaCl', 'ion'], ['CH₄', 'kovalen'], ['Mg', 'logam']],
      explain:'NaCl terdiri dari ion. CH₄ adalah molekul kovalen. Mg adalah logam.' },
    { id:'p2', kind:'pair', title:'Pasangkan setiap zat dengan jenisnya',
      pairs:[['MgO', 'ion'], ['CCl₄', 'kovalen'], ['Al', 'logam']],
      explain:'MgO terdiri dari ion Mg²⁺ dan O²⁻. CCl₄ adalah molekul kovalen. Al adalah logam.' }
  ];

  const shuffle = (a, rng) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  /* Satu sesi: N_CASE kasus acak dan N_TASK soal Bagian B acak. Urutan item dan kolom kanan pasangan juga diacak. */
  function buildSet(rng = Math.random) {
    const tasks = shuffle([...SORTS, ...PAIRS], rng).slice(0, N_TASK).map(t => {
      if (t.kind === 'sort') return { ...t, shown: shuffle(t.items.map(x => x.k), rng) };
      return { ...t, leftShown: t.pairs.map(p => p[0]), rightShown: shuffle(t.pairs.map(p => p[1]), rng) };
    });
    return { cases: shuffle(CASES, rng).slice(0, N_CASE), tasks };
  }

  /* Bagian A: kasus. pick = { cls, reason }. Jawaban kelas benar 3 poin, alasan benar tambahan 2 poin (hanya bila kelasnya benar).
     Skor 5 jika keduanya benar, 3 jika hanya kelas benar, 0 jika kelas salah (hangus). */
  function evalCase(c, pick) {
    const clsOk = pick.cls === c.answer;
    const reasonOk = pick.reason === c.ok;
    const score = clsOk ? (reasonOk ? 5 : 3) : 0;
    return { score, full: score === 5, clsOk, reasonOk, hangus: score === 0 };
  }

  /* Urutkan: order = item yang sudah disusun siswa (k). Poin 5 jika semua posisi benar.
     Jika tidak, floor(5 x posisi benar / jumlah item), maks. 4. Posisi kosong dihitung salah. */
  function evalSort(t, order) {
    const rows = t.answer.map((ans, i) => ({ ok: order[i] === ans, got: order[i] || null, want: ans }));
    const correct = rows.filter(r => r.ok).length;
    const full = correct === t.answer.length;
    const score = full ? 5 : Math.min(4, Math.floor(5 * correct / t.answer.length));
    return { score, full, correct, rows, hangus: score === 0 };
  }

  /* Pasangkan: map = { rumus: jenis }. Poin 5 jika semua pasangan benar.
     Jika tidak, floor(5 x pasangan benar / jumlah pasangan), maks. 4. */
  function evalPair(t, map) {
    const rows = t.pairs.map(([f, jenis]) => ({ f, want: jenis, got: map[f] || null, ok: map[f] === jenis }));
    const correct = rows.filter(r => r.ok).length;
    const full = correct === t.pairs.length;
    const score = full ? 5 : Math.min(4, Math.floor(5 * correct / t.pairs.length));
    return { score, full, correct, rows, hangus: score === 0 };
  }

  const api = {
    N_CASE, N_TASK, MAX_A, MAX_B, CLASS, CASES, SORTS, PAIRS,
    buildSet, evalCase, evalSort, evalPair
  };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = BOSS_F3;

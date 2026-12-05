/* data/boss2.js – Final Boss Fase 2 (Gambar): Struktur Lewis dan Laboratorium Kepolaran.
   Data dan penilaian murni tanpa DOM, sehingga bisa diuji dengan Node.
   Aturan sama dengan Fase 1: satu kali periksa per soal. Jawaban yang diperiksa langsung ditutup (hangus bila 0 poin).
   Bank soal: 8 molekul Lewis dan 10 molekul laboratorium, semuanya dari materi. Tiap sesi mengambil 4 Lewis dan 3 laboratorium secara acak.
   Skor Fase 2 maksimal 35: Struktur Lewis 4 soal x 5 = 20, Laboratorium Kepolaran 3 soal x 5 = 15. */
const BOSS_F2 = (() => {
  const N_LEWIS = 4, N_LAB = 3;
  const MAX_LEWIS = 20, MAX_LAB = 15;
  const VAL = { H:1, C:4, N:5, O:6, F:7, Cl:7, B:3 };
  const EN  = { H:2.20, C:2.55, N:3.04, O:3.44, F:3.98, Cl:3.16, B:2.04 };
  const SUBD = { '0':'₀', '1':'₁', '2':'₂', '3':'₃', '4':'₄', '5':'₅', '6':'₆', '7':'₇', '8':'₈', '9':'₉' };
  const sub = n => (n > 1 ? String(n).split('').map(d => SUBD[d]).join('') : '');

  /* Ruang pasangan bebas untuk satu halogen yang berikatan ke kiri (atom di x=70 atau 130). Dipakai ulang agar bentuknya seragam. */
  const hal = (i, x, y, dir) => (dir === 'L'
    ? [{ id:`${i}1`, atom:i, x, y:24 }, { id:`${i}2`, atom:i, x, y:136 }, { id:`${i}3`, atom:i, x:x - 48, y:80 }, { id:`${i}4`, atom:i, x:x - 34, y:40 }]
    : [{ id:`${i}1`, atom:i, x, y:24 }, { id:`${i}2`, atom:i, x, y:136 }, { id:`${i}3`, atom:i, x:x + 50, y:80 }, { id:`${i}4`, atom:i, x:x + 36, y:40 }]);

  /* Struktur Lewis. Kerangka sudah disediakan; siswa menaruh PEI (garis) dan PEB (pasangan titik) di ruang sekitar atom.
     lone = ruang kandidat pasangan bebas (PEB) untuk tiap atom. Satu ruang ekstra tiap atom berfungsi sebagai pengecoh. */
  const LEWIS = [
    { id:'H2O', name:'H₂O', center:'O',
      atoms:[{ s:'O', x:100, y:78 }, { s:'H', x:56, y:128 }, { s:'H', x:144, y:128 }],
      bonds:[[0, 1], [0, 2]],
      lone:[{ id:'O1', atom:0, x:100, y:30 }, { id:'O2', atom:0, x:54, y:58 }, { id:'O3', atom:0, x:146, y:58 }, { id:'O4', atom:0, x:100, y:122 }],
      explain:'Oksigen memiliki 2 ikatan dan 2 pasangan bebas, sehingga 2 PEI dan 2 PEB. Oksigen mencapai oktet, dan tiap H mencapai duplet.' },
    { id:'NH3', name:'NH₃', center:'N',
      atoms:[{ s:'N', x:100, y:72 }, { s:'H', x:52, y:126 }, { s:'H', x:100, y:134 }, { s:'H', x:148, y:126 }],
      bonds:[[0, 1], [0, 2], [0, 3]],
      lone:[{ id:'N1', atom:0, x:100, y:24 }, { id:'N2', atom:0, x:60, y:40 }, { id:'N3', atom:0, x:140, y:40 }],
      explain:'Nitrogen memiliki 3 ikatan dan 1 pasangan bebas, sehingga 3 PEI dan 1 PEB. Nitrogen mencapai oktet, dan tiap H mencapai duplet.' },
    { id:'CH4', name:'CH₄', center:'C',
      atoms:[{ s:'C', x:100, y:80 }, { s:'H', x:100, y:22 }, { s:'H', x:100, y:138 }, { s:'H', x:38, y:80 }, { s:'H', x:162, y:80 }],
      bonds:[[0, 1], [0, 2], [0, 3], [0, 4]],
      lone:[],
      explain:'Karbon memiliki 4 ikatan dan tidak punya pasangan bebas, sehingga 4 PEI dan 0 PEB. Karbon mencapai oktet, dan tiap H mencapai duplet.' },
    { id:'HCl', name:'HCl', center:'Cl',
      atoms:[{ s:'H', x:50, y:80 }, { s:'Cl', x:130, y:80 }],
      bonds:[[0, 1]],
      lone:[{ id:'Cl1', atom:1, x:130, y:24 }, { id:'Cl2', atom:1, x:130, y:136 }, { id:'Cl3', atom:1, x:180, y:80 }, { id:'Cl4', atom:1, x:164, y:40 }],
      explain:'Klorin memiliki 1 ikatan dan 3 pasangan bebas, sehingga 1 PEI dan 3 PEB. Klorin mencapai oktet, dan H mencapai duplet.' },
    { id:'HF', name:'HF', center:'F',
      atoms:[{ s:'H', x:50, y:80 }, { s:'F', x:130, y:80 }],
      bonds:[[0, 1]],
      lone:[{ id:'F1', atom:1, x:130, y:24 }, { id:'F2', atom:1, x:130, y:136 }, { id:'F3', atom:1, x:180, y:80 }, { id:'F4', atom:1, x:164, y:40 }],
      explain:'Fluorin memiliki 1 ikatan dan 3 pasangan bebas, sehingga 1 PEI dan 3 PEB. Fluorin mencapai oktet, dan H mencapai duplet.' },
    { id:'H2', name:'H₂', center:'H',
      atoms:[{ s:'H', x:70, y:80 }, { s:'H', x:130, y:80 }],
      bonds:[[0, 1]],
      lone:[],
      explain:'Setiap H berbagi 1 pasangan elektron, sehingga 1 PEI dan 0 PEB. Tiap H mencapai duplet.' },
    { id:'Cl2', name:'Cl₂', center:'Cl',
      atoms:[{ s:'Cl', x:70, y:80 }, { s:'Cl', x:130, y:80 }],
      bonds:[[0, 1]],
      lone:[...hal(0, 70, 80, 'L'), ...hal(1, 130, 80, 'R')],
      explain:'Tiap klorin memiliki 1 ikatan dan 3 pasangan bebas, sehingga 1 PEI dan 3 PEB per atom. Tiap Cl mencapai oktet.' },
    { id:'F2', name:'F₂', center:'F',
      atoms:[{ s:'F', x:70, y:80 }, { s:'F', x:130, y:80 }],
      bonds:[[0, 1]],
      lone:[...hal(0, 70, 80, 'L'), ...hal(1, 130, 80, 'R')],
      explain:'Tiap fluorin memiliki 1 ikatan dan 3 pasangan bebas, sehingga 1 PEI dan 3 PEB per atom. Tiap F mencapai oktet.' }
  ];

  /* Laboratorium kepolaran. bonds: [atomA, atomB]. Panah 1 = menuju atomA, 2 = menuju atomB.
     Semua molekul di bawah berbentuk dari materi. Panah yang benar selalu menuju atom yang lebih elektronegatif. */
  const LAB = [
    { id:'CO2', name:'CO₂', shape:'linear, simetris', polar:false,
      atoms:[{ s:'O', x:28, y:80 }, { s:'C', x:100, y:80 }, { s:'O', x:172, y:80 }],
      bonds:[[1, 0], [1, 2]] },
    { id:'BF3', name:'BF₃', shape:'segitiga datar, simetris', polar:false,
      atoms:[{ s:'B', x:100, y:90 }, { s:'F', x:100, y:24 }, { s:'F', x:42.8, y:123 }, { s:'F', x:157.2, y:123 }],
      bonds:[[0, 1], [0, 2], [0, 3]] },
    { id:'H2O', name:'H₂O', shape:'bentuk V, tidak simetris', polar:true,
      atoms:[{ s:'O', x:100, y:60 }, { s:'H', x:50, y:132 }, { s:'H', x:150, y:132 }],
      bonds:[[0, 1], [0, 2]] },
    { id:'NH3', name:'NH₃', shape:'piramida, tidak simetris', polar:true,
      atoms:[{ s:'N', x:100, y:58 }, { s:'H', x:46, y:126 }, { s:'H', x:100, y:138 }, { s:'H', x:154, y:126 }],
      bonds:[[0, 1], [0, 2], [0, 3]] },
    { id:'HCl', name:'HCl', shape:'linear, tidak simetris', polar:true,
      atoms:[{ s:'H', x:50, y:80 }, { s:'Cl', x:130, y:80 }],
      bonds:[[0, 1]] },
    { id:'HF', name:'HF', shape:'linear, tidak simetris', polar:true,
      atoms:[{ s:'H', x:50, y:80 }, { s:'F', x:130, y:80 }],
      bonds:[[0, 1]] },
    { id:'Cl2', name:'Cl₂', shape:'linear, simetris', polar:false,
      atoms:[{ s:'Cl', x:70, y:80 }, { s:'Cl', x:130, y:80 }],
      bonds:[[0, 1]] },
    { id:'CH4', name:'CH₄', shape:'tetrahedral, simetris', polar:false,
      atoms:[{ s:'C', x:100, y:80 }, { s:'H', x:100, y:22 }, { s:'H', x:100, y:138 }, { s:'H', x:38, y:80 }, { s:'H', x:162, y:80 }],
      bonds:[[0, 1], [0, 2], [0, 3], [0, 4]] },
    { id:'CCl4', name:'CCl₄', shape:'tetrahedral, simetris', polar:false,
      atoms:[{ s:'C', x:100, y:80 }, { s:'Cl', x:100, y:22 }, { s:'Cl', x:100, y:138 }, { s:'Cl', x:38, y:80 }, { s:'Cl', x:162, y:80 }],
      bonds:[[0, 1], [0, 2], [0, 3], [0, 4]] },
    { id:'CHCl3', name:'CHCl₃', shape:'tetrahedral, tidak simetris', polar:true,
      atoms:[{ s:'C', x:100, y:80 }, { s:'H', x:100, y:22 }, { s:'Cl', x:100, y:138 }, { s:'Cl', x:38, y:80 }, { s:'Cl', x:162, y:80 }],
      bonds:[[0, 1], [0, 2], [0, 3], [0, 4]] }
  ];

  const shuffle = (a, rng) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  /* Satu sesi: N_LEWIS soal Lewis dan N_LAB soal laboratorium, semuanya diambil acak dari bank. */
  function buildSet(rng = Math.random) {
    return { lewis: shuffle(LEWIS, rng).slice(0, N_LEWIS), lab: shuffle(LAB, rng).slice(0, N_LAB) };
  }

  /* Pasangan bebas yang dibutuhkan atom: (kebutuhan elektron - 2 x jumlah ikatan) / 2. Kebutuhan: H 2 (duplet), lainnya 8 (oktet). */
  function needLone(mol) {
    return mol.atoms.map((a, i) => {
      const need = a.s === 'H' ? 2 : 8;
      const bondsOn = mol.bonds.filter(b => b.includes(i)).length;
      return { need, pairs: (need - 2 * bondsOn) / 2 };
    });
  }
  /* Total elektron valensi molekul */
  const totalValence = mol => mol.atoms.reduce((s, a) => s + VAL[a.s], 0);

  /* Menilai satu struktur Lewis. state.bonds = [0|1 per ikatan], state.lone = { idRuang: true }.
     Skor: lengkap (semua atom benar dan total elektron sesuai) 5. Jika tidak, 5 x atom benar / jumlah atom, dibulatkan ke bawah, maks. 4. */
  function evalLewis(mol, state) {
    const pei = mol.bonds.reduce((s, _, k) => s + (state.bonds[k] ? 1 : 0), 0);
    const chosenLone = mol.lone.filter(l => state.lone[l.id]);
    const peb = chosenLone.length;
    const placedE = 2 * (pei + peb), valE = totalValence(mol);
    const valOk = placedE === valE;
    const need = needLone(mol);
    const atomRows = mol.atoms.map((a, i) => {
      const bondsOn = mol.bonds.reduce((s, b, k) => s + (state.bonds[k] && b.includes(i) ? 1 : 0), 0);
      const lonePl = chosenLone.filter(l => l.atom === i).length;
      const electrons = 2 * bondsOn + 2 * lonePl;
      const ok = electrons === need[i].need;
      return { sym: a.s, electrons, target: need[i].need, ok, kind: need[i].need === 2 ? 'duplet' : 'oktet' };
    });
    const satisfied = atomRows.filter(r => r.ok).length;
    const peiOk = pei === expectedPei(mol);
    const pebOk = peb === expectedPeb(mol);
    const full = valOk && peiOk && pebOk && satisfied === mol.atoms.length;
    const score = full ? 5 : Math.min(4, Math.floor(5 * satisfied / mol.atoms.length));
    return { score, full, valOk, placedE, valE, pei, peb, peiOk, pebOk, atomRows, satisfied };
  }
  /* Jumlah PEI dan PEB yang benar untuk molekul ini (dari kebutuhan atom). */
  function expectedPei(mol) { return mol.bonds.length; }
  function expectedPeb(mol) { return needLone(mol).reduce((s, r) => s + r.pairs, 0); }

  /* Laboratorium kepolaran. state.arrows = [0|1|2 per ikatan], state.decision = 'polar' | 'nonpolar'.
     Panah yang benar menuju atom yang lebih elektronegatif. Skor: 3 untuk panah benar (dibulatkan ke bawah) + 2 untuk keputusan benar. */
  function correctArrow(mol, k) {
    const [a, b] = mol.bonds[k];
    if (EN[mol.atoms[a].s] === EN[mol.atoms[b].s]) return 0;
    return EN[mol.atoms[a].s] > EN[mol.atoms[b].s] ? 1 : 2;
  }
  /* Resultan dari panah yang digambar siswa (vektor satuan). Mendekati 0 berarti panah saling meniadakan. */
  function resultant(mol, arrows) {
    let x = 0, y = 0;
    mol.bonds.forEach(([a, b], k) => {
      if (!arrows[k]) return;
      const from = arrows[k] === 1 ? mol.atoms[b] : mol.atoms[a];
      const to = arrows[k] === 1 ? mol.atoms[a] : mol.atoms[b];
      const dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy);
      x += dx / L; y += dy / L;
    });
    return Math.hypot(x, y);
  }
  function evalLab(mol, arrows, decision) {
    const rows = mol.bonds.map((_, k) => ({ ok: arrows[k] === correctArrow(mol, k), drawn: arrows[k] }));
    const okCount = rows.filter(r => r.ok).length;
    const arrowPts = Math.floor(3 * okCount / mol.bonds.length);
    const truePolar = mol.polar ? 'polar' : 'nonpolar';
    const decisionOk = decision === truePolar;
    const score = arrowPts + (decisionOk ? 2 : 0);
    const res = resultant(mol, arrows);
    return { score, full: score === 5, rows, okCount, decisionOk, truePolar, resultantMag: res, cancels: res < 0.1 };
  }

  const api = {
    MAX_LEWIS, MAX_LAB, N_LEWIS, N_LAB, VAL, EN, sub, LEWIS, LAB,
    buildSet, needLone, totalValence, evalLewis, expectedPei, expectedPeb,
    correctArrow, resultant, evalLab
  };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = BOSS_F2;

/* data/boss.js – Final Boss Fase 1 (Rakit Senyawa dan Pindahkan Elektron).
   Data dan penilaian murni tanpa DOM, sehingga bisa diuji dengan Node.
   Aturan: tiap soal hanya satu kesempatan. Jawaban salah membuat soal hangus (0 poin).
   Soal dipilih acak dari bank kombinasi ion, setiap kali Fase 1 dimulai atau diulang.
   Skor Fase 1 maksimal 30: Bagian A (rakit) 4 soal x 5 = 20, Bagian B (elektron) 2 soal x 5 = 10. */
const BOSS_F1 = (() => {
  const MAX_RAKIT = 20, MAX_ELEK = 10, PTS_FULL = 5, PTS_PARTIAL = 2;
  const N_RAKIT = 4, N_ELEK = 2;

  /* Kartu ion. id = lambang unsur. charge = muatan ion. */
  const CARDS = [
    { id:'Na', label:'Na⁺',  name:'natrium',   charge: 1 },
    { id:'K',  label:'K⁺',   name:'kalium',    charge: 1 },
    { id:'Mg', label:'Mg²⁺', name:'magnesium', charge: 2 },
    { id:'Ca', label:'Ca²⁺', name:'kalsium',   charge: 2 },
    { id:'Al', label:'Al³⁺', name:'aluminium', charge: 3 },
    { id:'F',  label:'F⁻',   name:'fluorin',   charge: -1 },
    { id:'Cl', label:'Cl⁻',  name:'klorin',    charge: -1 },
    { id:'O',  label:'O²⁻',  name:'oksigen',   charge: -2 }
  ];
  const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));

  /* Data atom untuk Bagian B. valensi = elektron valensi awal. cfgAtom dan cfgIon mengikuti bank.js. */
  const ELEM = {
    Na: { metal:true,  valensi:1, cfgAtom:'2, 8, 1',    cfgIon:'2, 8' },
    K:  { metal:true,  valensi:1, cfgAtom:'2, 8, 8, 1', cfgIon:'2, 8, 8' },
    Mg: { metal:true,  valensi:2, cfgAtom:'2, 8, 2',    cfgIon:'2, 8' },
    Ca: { metal:true,  valensi:2, cfgAtom:'2, 8, 8, 2', cfgIon:'2, 8, 8' },
    Al: { metal:true,  valensi:3, cfgAtom:'2, 8, 3',    cfgIon:'2, 8' },
    F:  { metal:false, valensi:7, cfgAtom:'2, 7',       cfgIon:'2, 8' },
    Cl: { metal:false, valensi:7, cfgAtom:'2, 8, 7',    cfgIon:'2, 8, 8' },
    O:  { metal:false, valensi:6, cfgAtom:'2, 6',       cfgIon:'2, 8' }
  };

  const SUBD = { '0':'₀', '1':'₁', '2':'₂', '3':'₃', '4':'₄', '5':'₅', '6':'₆', '7':'₇', '8':'₈', '9':'₉' };
  const SUP  = { '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '+':'⁺', '−':'⁻' };
  const sub = n => (n > 1 ? String(n).split('').map(d => SUBD[d]).join('') : '');
  const toSup = s => s.split('').map(ch => SUP[ch] || ch).join('');
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fmtCharge = n => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  /* Label ion dengan superskrip, misalnya Mg²⁺ atau Cl⁻ */
  const ionLabel = (sym, n) => sym + toSup((Math.abs(n) > 1 ? String(Math.abs(n)) : '') + (n > 0 ? '+' : '−'));
  const shuffle = (a, rng) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  /* Soal rakit untuk satu pasangan kation dan anion. nC dan nA = jumlah ion pada rumus paling sederhana. */
  function makeRakitTask(cation, anion) {
    const cat = CARD[cation], an = CARD[anion], g = gcd(cat.charge, an.charge);
    const nC = Math.abs(an.charge) / g, nA = Math.abs(cat.charge) / g;
    const target = `${cation}${sub(nC)}${anion}${sub(nA)}`;
    return {
      id: `r-${cation}-${anion}`, cation, anion, nC, nA, target,
      hint: `${cat.label} memberi ${cat.charge} muatan positif, sedangkan ${an.label} memberi ${Math.abs(an.charge)} muatan negatif. Cari jumlah tiap ion sehingga muatan positif dan muatan negatifnya sama besar. Angka kecil di bawah rumus menunjukkan jumlah ion.`,
      explain: `${nC} ${cat.label} (${fmtCharge(nC * cat.charge)}) dinetralkan oleh ${nA} ${an.label} (${fmtCharge(-nA * Math.abs(an.charge))}), sehingga rumusnya ${target}.`
    };
  }

  /* Soal elektron: nC atom logam melepas elektron ke nA atom nonlogam sampai oktet. */
  function makeElekTask(donor, acceptor) {
    const cat = CARD[donor], an = CARD[acceptor], g = gcd(cat.charge, an.charge);
    const nC = Math.abs(an.charge) / g, nA = Math.abs(cat.charge) / g;
    const D = ELEM[donor], A = ELEM[acceptor], c = cat.charge, a = Math.abs(an.charge);
    const atoms = [
      ...Array.from({ length: nC }, (_, i) => ({ id: `${donor}${i + 1}`, el: donor, metal: true, init: D.valensi })),
      ...Array.from({ length: nA }, (_, j) => ({ id: `${acceptor}${j + 1}`, el: acceptor, metal: false, init: A.valensi }))
    ];
    const who = (n, el) => (n > 1 ? `${n} ${el}` : el);
    return {
      id: `e-${donor}-${acceptor}`, donor, acceptor, nC, nA, atoms,
      title: `Pindahkan elektron dari ${who(nC, donor)} ke ${who(nA, acceptor)}`,
      hint: 'Tentukan dulu atom mana yang melepas elektron (logam) dan mana yang menerima (nonlogam). Jumlah elektron yang dilepas harus sama dengan jumlah elektron yang diterima.',
      explain: `Tiap ${donor} melepas ${c} elektron: ${D.cfgAtom} menjadi ${D.cfgIon}, sehingga menjadi ${ionLabel(donor, c)}. ` +
               `Tiap ${acceptor} menerima ${a} elektron: ${A.cfgAtom} menjadi ${A.cfgIon}, sehingga menjadi ${ionLabel(acceptor, -a)}.`
    };
  }

  const METAL_IDS = CARDS.filter(c => c.charge > 0).map(c => c.id);
  const NONMETAL_IDS = CARDS.filter(c => c.charge < 0).map(c => c.id);

  /* Semua kombinasi soal rakit (kation x anion) */
  function rakitPool() { return METAL_IDS.flatMap(k => NONMETAL_IDS.map(a => makeRakitTask(k, a))); }
  /* Kombinasi soal elektron: dibatasi agar jumlah atom tetap mudah dikerjakan di HP (maks. 2 logam dan 2 nonlogam) */
  function electronPool() {
    return METAL_IDS.flatMap(d => NONMETAL_IDS.map(a => makeElekTask(d, a)))
      .filter(t => t.nC <= 2 && t.nA <= 2);
  }

  /* Pilih soal acak untuk satu sesi. rng default Math.random. Tidak ada soal kembar dalam satu sesi. */
  function buildSet(rng = Math.random) {
    return {
      rakit: shuffle(rakitPool(), rng).slice(0, N_RAKIT),
      elek: shuffle(electronPool(), rng).slice(0, N_ELEK)
    };
  }

  /* Menilai isi area rakit. tray = { idIon: jumlah }.
     status: 'benar' (netral dan paling sederhana), 'hampir' (netral, belum paling sederhana),
             'salah' (muatan tidak nol atau ada ion yang tidak dibutuhkan), 'kurang' (belum lengkap). */
  function evalRakit(task, tray) {
    const t = id => tray[id] || 0;
    const net = CARDS.reduce((s, c) => s + t(c.id) * c.charge, 0);
    const extra = CARDS.filter(c => t(c.id) > 0 && c.id !== task.cation && c.id !== task.anion);
    if (!t(task.cation) || !t(task.anion)) {
      const need = !t(task.cation) ? CARD[task.cation].label : CARD[task.anion].label;
      return { status:'kurang', net, msg:`Tambahkan ${need} ke area rakit. Kedua jenis ion harus ada.` };
    }
    if (extra.length) return { status:'salah', net, msg:`Ada ion yang tidak dibutuhkan: ${extra.map(c => c.label).join(', ')}.` };
    if (net !== 0) return { status:'salah', net, msg:`Muatan total ${fmtCharge(net)}. Senyawa ion harus netral, jadi muatan totalnya harus 0.` };
    if (t(task.cation) === task.nC && t(task.anion) === task.nA) return { status:'benar', net, msg: task.explain };
    return { status:'hampir', net, msg:'Muatannya sudah nol, tetapi jumlah ionnya belum paling sederhana.' };
  }

  /* Poin satu soal rakit. Hanya satu kesempatan: benar 5, hampir 2, salah atau hangus 0. */
  const scoreRakit = status => (status === 'benar' ? PTS_FULL : status === 'hampir' ? PTS_PARTIAL : 0);

  /* Atom baru untuk satu soal elektron. out = elektron valensi saat ini. */
  function newElek(task) {
    return task.atoms.map(a => ({ id:a.id, el:a.el, metal:a.metal, init:a.init, out:a.init }));
  }
  /* Muatan atom saat ini: logam kehilangan elektron (+), nonlogam menerima (−) */
  const atomCharge = a => (a.metal ? a.init - a.out : -(a.out - a.init));
  /* Selesai bila semua logam sudah 0 valensi dan semua nonlogam sudah oktet (8) */
  const eleDone = atoms => atoms.every(a => (a.metal ? a.out === 0 : a.out === 8));

  /* Memindahkan satu elektron dari fromId ke toId. Mengubah atoms bila berhasil. */
  function moveElek(atoms, fromId, toId) {
    const f = atoms.find(a => a.id === fromId), t = atoms.find(a => a.id === toId);
    if (!f || !t || f === t) return { status:'abaikan' };
    if (!f.metal) return { status:'salah', msg:`${f.el} adalah nonlogam. Nonlogam menerima elektron, tidak melepaskannya.` };
    if (f.out === 0) return { status:'salah', msg:`${f.el} sudah tidak punya elektron valensi untuk dilepas.` };
    if (t.metal) return { status:'salah', msg:`${t.el} juga logam. Elektron berpindah dari logam ke nonlogam.` };
    if (t.out >= 8) return { status:'salah', msg:`${t.el} sudah oktet (8 elektron valensi) dan tidak bisa menerima lagi.` };
    f.out--; t.out++;
    return { status:'benar', msg:`${f.el} melepas 1 elektron dan ${t.el} menerimanya.` };
  }

  /* Poin satu soal elektron: tanpa langkah salah 5, jika ada langkah salah (hangus) 0. */
  const scoreElek = wrong => (wrong === 0 ? PTS_FULL : 0);

  const api = {
    MAX_RAKIT, MAX_ELEK, PTS_FULL, PTS_PARTIAL, N_RAKIT, N_ELEK,
    CARDS, CARD, ELEM, ionLabel, fmtCharge, sub,
    makeRakitTask, makeElekTask, rakitPool, electronPool, buildSet,
    evalRakit, scoreRakit, newElek, atomCharge, eleDone, moveElek, scoreElek
  };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = BOSS_F1;

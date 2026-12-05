/* data/boss.js – Final Boss Fase 1 (Rakit Senyawa dan Pindahkan Elektron).
   Data dan penilaian murni tanpa DOM, sehingga bisa diuji dengan Node.
   Skor Fase 1 maksimal 30: Bagian A (rakit) 4 tugas x 5 = 20, Bagian B (elektron) 2 tugas x 5 = 10.
   Muatan ion dan konfigurasi elektron mengikuti data di bank.js dan materi.js. */
const BOSS_F1 = (() => {
  const MAX_RAKIT = 20, MAX_ELEK = 10;

  /* Kartu ion yang tersedia di area rakit. charge: muatan ion (+ atau -). */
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

  /* Tugas rakit. Rumus paling sederhana dihitung dari muatan kation dan anion. */
  const RAKIT_TASKS = [
    { id:'r1', cation:'Mg', anion:'Cl', target:'MgCl₂',
      hint:'Mg²⁺ memberi 2 muatan positif, sedangkan Cl⁻ hanya 1 muatan negatif. Berapa ion Cl⁻ yang dibutuhkan agar totalnya nol?',
      explain:'Mg²⁺ (+2) dinetralkan oleh 2 Cl⁻ (−2), sehingga rumusnya MgCl₂.' },
    { id:'r2', cation:'Al', anion:'O', target:'Al₂O₃',
      hint:'Al³⁺ punya 3 muatan positif dan O²⁻ punya 2 muatan negatif. Cari jumlah ion masing-masing agar muatannya sama besar.',
      explain:'2 Al³⁺ (+6) dan 3 O²⁻ (−6) totalnya nol, sehingga rumusnya Al₂O₃.' },
    { id:'r3', cation:'Na', anion:'O', target:'Na₂O',
      hint:'Na⁺ hanya 1 muatan positif, sedangkan O²⁻ 2 muatan negatif. Berapa ion Na⁺ yang dibutuhkan?',
      explain:'2 Na⁺ (+2) dinetralkan oleh 1 O²⁻ (−2), sehingga rumusnya Na₂O.' },
    { id:'r4', cation:'Ca', anion:'F', target:'CaF₂',
      hint:'Ca²⁺ memberi 2 muatan positif, sedangkan F⁻ hanya 1 muatan negatif.',
      explain:'Ca²⁺ (+2) dinetralkan oleh 2 F⁻ (−2), sehingga rumusnya CaF₂.' }
  ];

  /* Tugas pindah elektron. out = elektron valensi saat ini, init = elektron valensi awal.
     Atom logam melepas elektron, atom nonlogam menerimanya sampai oktet (8). */
  const ELEK_TASKS = [
    { id:'e1', title:'Mg butuh 2 Cl: pindahkan elektron',
      atoms:[
        { id:'Mg',  el:'Mg', metal:true,  init:2 },
        { id:'Cl1', el:'Cl', metal:false, init:7 },
        { id:'Cl2', el:'Cl', metal:false, init:7 }
      ],
      hint:'Atom logam melepas elektron valensinya. Atom nonlogam menerima elektron sampai punya 8 elektron valensi.',
      explain:'Mg melepas 2 elektron, konfigurasinya dari 2, 8, 2 menjadi 2, 8, sehingga menjadi Mg²⁺. Tiap Cl menerima 1 elektron, dari 2, 8, 7 menjadi 2, 8, 8, sehingga menjadi Cl⁻.' },
    { id:'e2', title:'Dua Na untuk satu O: pindahkan elektron',
      atoms:[
        { id:'Na1', el:'Na', metal:true,  init:1 },
        { id:'Na2', el:'Na', metal:true,  init:1 },
        { id:'O',   el:'O',  metal:false, init:6 }
      ],
      hint:'Oksigen membutuhkan 2 elektron agar oktet. Setiap Na hanya bisa melepas 1 elektron.',
      explain:'Tiap Na melepas 1 elektron, dari 2, 8, 1 menjadi 2, 8, sehingga menjadi Na⁺. O menerima 2 elektron, dari 2, 6 menjadi 2, 8, sehingga menjadi O²⁻.' }
  ];

  const SUP = { '0':'⁰', '1':'¹', '2':'²', '3':'³', '4':'⁴', '5':'⁵', '6':'⁶', '7':'⁷', '8':'⁸', '9':'⁹', '+':'⁺', '−':'⁻' };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  /* Tulis muatan sebagai teks yang rapi: +2, −1, atau 0 */
  const fmtCharge = n => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  const toSup = s => s.split('').map(ch => SUP[ch] || ch).join('');
  const ionLabel = (sym, n) => sym + toSup((Math.abs(n) > 1 ? String(Math.abs(n)) : '') + (n > 0 ? '+' : '−'));

  /* Jumlah kation dan anion untuk rumus paling sederhana */
  function rakitNeed(task) {
    const cat = CARD[task.cation], an = CARD[task.anion], g = gcd(cat.charge, an.charge);
    return { cat: Math.abs(an.charge) / g, an: Math.abs(cat.charge) / g };
  }

  /* Menilai isi area rakit. tray = { idIon: jumlah }.
     status: 'benar' (netral dan paling sederhana), 'hampir' (netral tetapi belum paling sederhana),
             'salah' (muatan tidak nol atau ada ion yang tidak dibutuhkan), 'kurang' (belum lengkap). */
  function evalRakit(task, tray) {
    const t = id => tray[id] || 0;
    const net = CARDS.reduce((s, c) => s + t(c.id) * c.charge, 0);
    const extra = CARDS.filter(c => t(c.id) > 0 && c.id !== task.cation && c.id !== task.anion);
    if (!t(task.cation) || !t(task.anion)) {
      const need = !t(task.cation) ? CARD[task.cation].label : CARD[task.anion].label;
      return { status:'kurang', net, msg:`Tambahkan ${need} ke area rakit. Kedua jenis ion harus ada.` };
    }
    if (extra.length) return { status:'salah', net, msg:`Ada ion yang tidak dibutuhkan: ${extra.map(c => c.label).join(', ')}. Keluarkan dari area rakit.` };
    if (net !== 0) return { status:'salah', net, msg:`Muatan total ${fmtCharge(net)}. Senyawa ion harus netral, jadi muatan totalnya harus 0.` };
    const need = rakitNeed(task);
    if (t(task.cation) === need.cat && t(task.anion) === need.an) return { status:'benar', net, msg: task.explain };
    return { status:'hampir', net, msg:'Muatannya sudah nol, tetapi jumlah ionnya belum paling sederhana. Coba kurangi jumlah tiap ion dengan pembagi yang sama.' };
  }

  /* Poin satu tugas rakit. wrongBefore = jumlah percobaan salah sebelum ini. */
  function scoreRakit(status, wrongBefore = 0) {
    if (status === 'benar') return wrongBefore === 0 ? 5 : 3;
    if (status === 'hampir') return 2;
    return 0;
  }

  /* Atom baru untuk satu tugas elektron (elektron valensi = init). */
  function newElek(task) {
    return task.atoms.map(a => ({ id:a.id, el:a.el, metal:a.metal, init:a.init, out:a.init }));
  }
  /* Muatan atom saat ini: logam kehilangan elektron (+), nonlogam menerima (−) */
  const atomCharge = a => (a.metal ? a.init - a.out : -(a.out - a.init));
  /* Selesai bila semua logam sudah 0 valensi dan semua nonlogam sudah oktet (8) */
  const eleDone = atoms => atoms.every(a => (a.metal ? a.out === 0 : a.out === 8));

  /* Memindahkan satu elektron dari atom fromId ke atom toId. Mengubah atoms bila berhasil. */
  function moveElek(atoms, fromId, toId) {
    const f = atoms.find(a => a.id === fromId), t = atoms.find(a => a.id === toId);
    if (!f || !t || f === t) return { status:'abaikan' };
    if (!f.metal) return { status:'salah', msg:`${f.el} adalah nonlogam. Nonlogam menerima elektron, tidak melepaskannya. Pilih atom logam sebagai sumber.` };
    if (f.out === 0) return { status:'salah', msg:`${f.el} sudah tidak punya elektron valensi untuk dilepas.` };
    if (t.metal) return { status:'salah', msg:`${t.el} juga logam. Elektron berpindah dari logam ke nonlogam.` };
    if (t.out >= 8) return { status:'salah', msg:`${t.el} sudah oktet (8 elektron valensi) dan tidak bisa menerima lagi.` };
    f.out--; t.out++;
    return { status:'benar', msg:`${f.el} melepas 1 elektron dan ${t.el} menerimanya.` };
  }

  /* Poin satu tugas elektron. wrong = jumlah langkah salah. */
  const scoreElek = wrong => (wrong === 0 ? 5 : wrong === 1 ? 3 : 1);

  const api = {
    MAX_RAKIT, MAX_ELEK, CARDS, CARD, RAKIT_TASKS, ELEK_TASKS,
    fmtCharge, ionLabel, rakitNeed, evalRakit, scoreRakit,
    newElek, atomCharge, eleDone, moveElek, scoreElek
  };
  return api;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = BOSS_F1;

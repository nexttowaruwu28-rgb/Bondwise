/* data/bank.js – bank soal berbasis generator.
   Tiap indikator punya beberapa "generator" yang menghasilkan soal dengan parameter acak
   (unsur, senyawa, molekul, logam), sehingga tiap siswa mendapat soal berbeda
   dengan indikator yang sama. Pilihan jawaban juga diacak. */
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = ['⁰', '¹', '²', '³'];
const sub = n => String(n).split('').map(d => SUBD[d]).join('');
const ionStr = (s, c) => s + (Math.abs(c) > 1 ? SUPD[Math.abs(c)] : '') + (c > 0 ? '⁺' : '⁻');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const permsOf = a => a.length <= 1 ? [a] : a.flatMap((x, i) => permsOf([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));

/* mk: susun soal. Pilihan salah diacak, diambil 3 yang unik dan berbeda dari jawaban benar. */
let VIS = null;
const setV = x => { VIS = x; };
function mk(text, ok, wrong, explain) {
  const x = VIS || {}; VIS = null;
  const w = shuffle([...new Set(wrong)].filter(y => y !== ok)).slice(0, 3);
  const options = shuffle([ok, ...w]);
  return { text, options, correct: options.indexOf(ok), explain,
           visual: x.visual || '', after: x.after || '', imgs: x.imgs ? options.map(o => x.imgs(o)) : null };
}
const st = (text, ok, wrong, explain) => () => {
  const x = STATIC_X.find(p => text.startsWith(p[0])); if (x) setV(x[1]());
  return mk(text, ok, wrong, explain);
};

/* ================= MISI ION ================= */
const IONS = [
  { s:'Li', n:'litium',    z:3,  cfg:'2, 1',      c:1,  icfg:'2',          ng:'He' },
  { s:'Na', n:'natrium',   z:11, cfg:'2, 8, 1',   c:1,  icfg:'2, 8',       ng:'Ne' },
  { s:'K',  n:'kalium',    z:19, cfg:'2, 8, 8, 1',c:1,  icfg:'2, 8, 8',    ng:'Ar' },
  { s:'Mg', n:'magnesium', z:12, cfg:'2, 8, 2',   c:2,  icfg:'2, 8',       ng:'Ne' },
  { s:'Ca', n:'kalsium',   z:20, cfg:'2, 8, 8, 2',c:2,  icfg:'2, 8, 8',    ng:'Ar' },
  { s:'Al', n:'aluminium', z:13, cfg:'2, 8, 3',   c:3,  icfg:'2, 8',       ng:'Ne' },
  { s:'F',  n:'fluorin',   z:9,  cfg:'2, 7',      c:-1, icfg:'2, 8',       ng:'Ne' },
  { s:'Cl', n:'klorin',    z:17, cfg:'2, 8, 7',   c:-1, icfg:'2, 8, 8',    ng:'Ar' },
  { s:'Br', n:'bromin',    z:35, cfg:'2, 8, 18, 7',c:-1,icfg:'2, 8, 18, 8',ng:'Kr' },
  { s:'O',  n:'oksigen',   z:8,  cfg:'2, 6',      c:-2, icfg:'2, 8',       ng:'Ne' },
  { s:'S',  n:'belerang',  z:16, cfg:'2, 8, 6',   c:-2, icfg:'2, 8, 8',    ng:'Ar' },
  { s:'N',  n:'nitrogen',  z:7,  cfg:'2, 5',      c:-3, icfg:'2, 8',       ng:'Ne' }
];
const ionOf = e => ionStr(e.s, e.c);
const valOf = e => +e.cfg.split(', ').pop();
const NG = { He:'Helium (He)', Ne:'Neon (Ne)', Ar:'Argon (Ar)', Kr:'Kripton (Kr)' };
const CAT = [{f:'Na',c:1},{f:'K',c:1},{f:'Li',c:1},{f:'Mg',c:2},{f:'Ca',c:2},{f:'Al',c:3}];
const AN  = [{f:'Cl',c:1},{f:'Br',c:1},{f:'O',c:2},{f:'S',c:2},{f:'N',c:3},
             {f:'OH',c:1,p:1},{f:'NO₃',c:1,p:1},{f:'SO₄',c:2,p:1},{f:'CO₃',c:2,p:1}];
const cnt = (cat, an) => { const g = gcd(cat.c, an.c); return { a: an.c / g, b: cat.c / g }; };
const part = (f, n, p) => n === 1 ? f : (p ? `(${f})${sub(n)}` : f + sub(n));
const formula = (cat, an, a, b) => part(cat.f, a, false) + part(an.f, b, an.p);

const ION_I1 = [
  () => { const e = pick(IONS), k = Math.abs(e.c), ok = ionOf(e);
    setV({ visual: atomSVG(e.cfg, e.s, 0), after: atomSVG(e.icfg, e.s, e.c) });
    return mk(`Atom ${e.n} (${e.s}, nomor atom ${e.z}) berkonfigurasi elektron ${e.cfg}. Ion stabil yang dibentuknya adalah ...`,
      ok, [1,2,3,-1,-2,-3].filter(c => c !== e.c).map(c => ionStr(e.s, c)),
      `Atom ${e.s} ${e.c > 0 ? 'melepas' : 'menerima'} ${k} elektron sehingga konfigurasinya menjadi ${e.icfg}, sama seperti gas mulia ${e.ng}. Muatan ion ${e.c > 0 ? '+' : '−'}${k}, yaitu ${ok}.`); },
  () => { const e = pick(IONS), k = Math.abs(e.c);
    const pool = [...new Set(IONS.flatMap(x => [x.cfg, x.icfg]))].filter(x => x !== e.icfg && x !== e.cfg);
    setV({ visual: atomSVG(e.cfg, e.s, 0), after: atomSVG(e.icfg, e.s, e.c) });
    return mk(`Konfigurasi elektron ion ${ionOf(e)} (nomor atom ${e.z}) adalah ...`, e.icfg, [e.cfg, ...sample(pool, 2)],
      `Atom ${e.s} (${e.cfg}) ${e.c > 0 ? 'melepas' : 'menerima'} ${k} elektron, sehingga ion ${ionOf(e)} berkonfigurasi ${e.icfg}.`); },
  () => { const e = pick(IONS);
    setV({ visual: atomSVG(e.icfg, e.s, e.c) });
    return mk(`Ion ${ionOf(e)} memiliki konfigurasi elektron yang sama dengan gas mulia ...`, NG[e.ng],
      Object.keys(NG).filter(k => k !== e.ng).map(k => NG[k]),
      `Ion ${ionOf(e)} berkonfigurasi ${e.icfg}, identik dengan ${NG[e.ng]}. Konfigurasi gas mulia inilah yang membuat ion stabil.`); },
  () => { const ionic = ['Na dan Cl','Mg dan O','K dan Br','Ca dan F','Al dan O','Li dan S'],
           cov = ['H dan O','C dan Cl','N dan H','S dan O','P dan Cl','C dan H','N dan O'];
    const ok = pick(ionic);
    return mk('Pasangan unsur yang paling mungkin membentuk ikatan ion adalah ...', ok, sample(cov, 3),
      `Ikatan ion terbentuk antara logam (mudah melepas elektron) dan nonlogam (mudah menerima elektron). Pasangan ${ok} terdiri atas logam dan nonlogam, sedangkan pasangan lain hanya terdiri atas nonlogam sehingga membentuk ikatan kovalen.`); }
];

const ION_I2 = [
  () => { const cat = pick(CAT), an = pick(AN), { a, b } = cnt(cat, an), F = formula(cat, an, a, b);
    const cands = [[b,a],[1,1],[cat.c,1],[1,an.c],[2,1],[1,2],[2,3],[3,2],[1,3],[3,1]].map(([x,y]) => formula(cat, an, x, y));
    const cs = ionStr(cat.f, cat.c), as = ionStr(an.f, -an.c);
    setV({ visual: chipsSVG(cs, as, 1, 1, false), after: chipsSVG(cs, as, a, b, true) });
    return mk(`Rumus senyawa yang terbentuk dari ion ${cs} dan ${as} adalah ...`, F, cands,
      `Senyawa harus netral. ${a} ion ${cs} (muatan +${a * cat.c}) memerlukan ${b} ion ${as} (muatan −${b * an.c}), sehingga rumusnya ${F}.`); },
  () => { const cat = pick(CAT), an = pick(AN.filter(x => !x.p)), { a, b } = cnt(cat, an), F = formula(cat, an, a, b);
    const oc = pick(CAT.filter(x => x !== cat)), oa = pick(AN.filter(x => !x.p && x !== an));
    const ions = (c, x) => `${ionStr(c.f, c.c)} dan ${ionStr(x.f, -x.c)}`, ok = ions(cat, an);
    return mk(`Senyawa ${F} tersusun atas ion-ion ...`, ok,
      [`${ionStr(cat.f, b)} dan ${ionStr(an.f, -a)}`, ions(oc, an), ions(cat, oa), ions(oc, oa)],
      `${F} dibentuk oleh ${cat.f} yang melepas ${cat.c} elektron menjadi ${ionStr(cat.f, cat.c)} dan ${an.f} yang menerima ${an.c} elektron menjadi ${ionStr(an.f, -an.c)}. Angka pada rumus menunjukkan jumlah ion, bukan muatannya.`); },
  () => { const e = pick(IONS), v = valOf(e);
    setV({ visual: atomSVG(e.cfg, e.s, 0) });
    return mk(`Berapa jumlah elektron valensi (titik pada lambang Lewis) atom ${e.n} (${e.s}) yang berkonfigurasi ${e.cfg}?`,
      String(v), [1,2,3,4,5,6,7,8].filter(x => x !== v).map(String),
      `Elektron valensi adalah elektron pada kulit terluar. Pada konfigurasi ${e.cfg}, kulit terluar berisi ${v} elektron.`); },
  () => { const cat = pick(CAT), an = pick(AN.filter(x => !x.p)), { a, b } = cnt(cat, an), F = formula(cat, an, a, b);
    return mk(`Pada struktur Lewis ${F}, kation ${ionStr(cat.f, cat.c)} dan anion ${ionStr(an.f, -an.c)} masing-masing digambarkan dengan ... elektron valensi.`,
      '0 dan 8', ['1 dan 7','2 dan 8','8 dan 8','0 dan 7'],
      `Kation telah melepas semua elektron valensinya sehingga ditulis tanpa titik. Anion menerima elektron hingga kulit terluarnya berisi 8 elektron (oktet) dan ditulis dalam tanda kurung dengan muatannya.`); }
];

const ION_I3 = [
  () => { const s = pick(['NaCl','KBr','CaCl₂','MgCl₂','KI']);
    return mk(`Kristal ${s} tidak menghantarkan listrik, tetapi larutan dan lelehannya menghantarkan listrik. Penyebabnya adalah ...`,
      'ion-ion dalam kristal terikat pada posisi tetap, sedangkan dalam larutan atau lelehan ion-ionnya bebas bergerak',
      [`kristal ${s} tidak mengandung ion sama sekali, sedangkan larutan atau lelehannya mengandung elektron yang bebas bergerak`,
       `${s} terdiri atas atom-atom netral, dan atom-atom itu terurai menjadi ion hanya ketika dilarutkan atau dilelehkan`,
       'ion-ion dalam kristal bergerak bebas tetapi saling meniadakan muatannya, sedangkan dalam larutan muatannya muncul kembali'],
      `Kristal ${s} tersusun atas ion yang terikat kuat dalam kisi, sehingga tidak ada partikel bermuatan yang bebas bergerak. Dalam larutan atau lelehan, ion-ion bebas bergerak dan membawa muatan listrik.`); },
  st('Senyawa ion umumnya memiliki titik leleh tinggi karena ...',
    'diperlukan energi besar untuk mengatasi gaya tarik elektrostatik yang kuat antara ion-ion berlawanan muatan dalam kisi kristal',
    ['diperlukan energi besar untuk memutus ikatan kovalen yang sangat kuat antara atom-atom dalam setiap molekul garam',
     'diperlukan energi besar untuk melepaskan elektron bebas yang terikat sangat kuat pada seluruh kation dalam kisi kristal',
     'diperlukan energi besar untuk menggerakkan molekul-molekul berukuran besar yang saling tarik dengan gaya antarmolekul sangat kuat'],
    'Kisi kristal ion disatukan oleh gaya tarik elektrostatik yang kuat. Untuk melelehkannya, gaya tarik itu harus diatasi sehingga dibutuhkan suhu tinggi.'),
  st('Kristal garam pecah saat dipukul dengan keras. Penjelasan yang tepat adalah ...',
    'pergeseran lapisan ion membuat ion-ion sejenis berhadapan sehingga saling tolak-menolak dan kristal terbelah',
    ['pergeseran lapisan ion memutus lautan elektron di antara kation sehingga ikatan logam ikut terputus',
     'pergeseran lapisan ion menarik ion-ion berlawanan semakin dekat sehingga kristal menjadi lebih padat dan kuat',
     'pergeseran lapisan ion memutus ikatan kovalen antarmolekul garam sehingga molekul-molekulnya terlepas dan kristal terbelah'],
    'Saat lapisan ion bergeser, ion bermuatan sama saling berhadapan dan tolak-menolak. Akibatnya kristal ion bersifat keras tetapi rapuh.'),
  st('Titik leleh MgO (± 2.850 °C) jauh lebih tinggi daripada NaCl (± 801 °C). Penyebabnya adalah ...',
    'muatan ion Mg²⁺ dan O²⁻ lebih besar sehingga gaya tarik elektrostatik antarionnya lebih kuat',
    ['MgO membentuk ikatan kovalen sehingga ikatan antaratomnya jauh lebih kuat daripada ikatan ion NaCl',
     'massa rumus MgO lebih besar daripada NaCl sehingga diperlukan lebih banyak energi untuk melelehkannya',
     'MgO memiliki elektron bebas yang lebih banyak sehingga ikatan antarionnya menjadi lebih kuat daripada NaCl'],
    'Gaya tarik elektrostatik makin kuat bila muatan ion makin besar. Ion 2+ dan 2− pada MgO menarik jauh lebih kuat daripada ion 1+ dan 1− pada NaCl.'),
  st('Banyak senyawa ion larut dalam air karena ...',
    'molekul air yang polar menarik ion-ion dari kisi kristal sehingga ion terlepas dan dikelilingi molekul air',
    ['molekul air yang nonpolar menyelinap di antara ion-ion dalam kisi kristal sehingga ion terpisah satu sama lain',
     'molekul air membentuk ikatan kovalen dengan seluruh ion dalam kisi kristal sehingga ion berubah menjadi molekul',
     'gaya tarik antarion dalam kristal sangat lemah sehingga ion-ion mudah terlepas begitu bersentuhan dengan air'],
    'Ujung positif molekul air menarik anion dan ujung negatifnya menarik kation. Tarikan ini mengalahkan gaya antarion dalam kisi, sehingga kristal larut.'),
  st('Zat padat Z keras tetapi rapuh, titik lelehnya tinggi, tidak menghantarkan listrik saat padat, namun lelehannya menghantarkan listrik. Jenis ikatan dalam Z adalah ...',
    'ikatan ion antara kation dan anion',
    ['ikatan logam antara kation dan elektron','ikatan kovalen nonpolar antaratom nonlogam sejenis','ikatan kovalen polar antaratom nonlogam berbeda'],
    'Kombinasi sifat keras-rapuh, titik leleh tinggi, dan lelehan yang menghantarkan listrik adalah ciri senyawa ion. Logam menghantarkan listrik saat padat, sedangkan senyawa kovalen sederhana bertitik leleh rendah.')
];

/* ================= MISI KOVALEN ================= */
const VAL = { H:1, C:4, N:5, O:6, F:7, Cl:7, S:6, P:5, Si:4 };
const MOLS = [
  { f:'H₂O', c:'O',  comp:{H:2,O:1},  pei:2, peb:2 }, { f:'NH₃', c:'N',  comp:{N:1,H:3},  pei:3, peb:1 },
  { f:'CH₄', c:'C',  comp:{C:1,H:4},  pei:4, peb:0 }, { f:'HCl', c:'Cl', comp:{H:1,Cl:1}, pei:1, peb:3 },
  { f:'H₂S', c:'S',  comp:{H:2,S:1},  pei:2, peb:2 }, { f:'PH₃', c:'P',  comp:{P:1,H:3},  pei:3, peb:1 },
  { f:'CCl₄',c:'C',  comp:{C:1,Cl:4}, pei:4, peb:0 }, { f:'NF₃', c:'N',  comp:{N:1,F:3},  pei:3, peb:1 },
  { f:'HF',  c:'F',  comp:{H:1,F:1},  pei:1, peb:3 }, { f:'OF₂', c:'O',  comp:{O:1,F:2},  pei:2, peb:2 },
  { f:'SiH₄',c:'Si', comp:{Si:1,H:4}, pei:4, peb:0 }, { f:'PCl₃',c:'P',  comp:{P:1,Cl:3}, pei:3, peb:1 }
];
const numOpts = (v, max) => [0,1,2,3,4,5,6].filter(x => x <= max && x !== v).map(String);
const BONDS = [
  { mol:'H₂', pair:'H dan H', t:'tunggal', n:1 },     { mol:'Cl₂', pair:'Cl dan Cl', t:'tunggal', n:1 },
  { mol:'HCl', pair:'H dan Cl', t:'tunggal', n:1 },   { mol:'O₂', pair:'O dan O', t:'rangkap dua', n:2 },
  { mol:'CO₂', pair:'C dan O', t:'rangkap dua', n:2 },{ mol:'C₂H₄', pair:'C dan C', t:'rangkap dua', n:2 },
  { mol:'N₂', pair:'N dan N', t:'rangkap tiga', n:3 },{ mol:'C₂H₂', pair:'C dan C', t:'rangkap tiga', n:3 },
  { mol:'HCN', pair:'C dan N', t:'rangkap tiga', n:3 }
];
const COORD = [ { prod:'NH₄⁺', base:'NH₃', x:'N' }, { prod:'H₃O⁺', base:'H₂O', x:'O' } ];
const POLAR = [
  { f:'H₂O', why:'berbentuk V (bengkok) sehingga momen dipol ikatan O–H tidak saling meniadakan' },
  { f:'NH₃', why:'berbentuk piramida trigonal dengan satu PEB sehingga momen dipol ikatannya tidak saling meniadakan' },
  { f:'HCl', why:'terdiri atas dua atom yang keelektronegatifannya berbeda, sehingga elektron ikatan tertarik lebih kuat ke Cl' },
  { f:'HF',  why:'terdiri atas dua atom yang keelektronegatifannya berbeda, sehingga elektron ikatan tertarik lebih kuat ke F' },
  { f:'SO₂', why:'berbentuk V sehingga momen dipol ikatan S–O tidak saling meniadakan' },
  { f:'CHCl₃', why:'berbentuk tetrahedral tidak simetris karena atom pusat mengikat atom H dan atom Cl' }
];
const NONPOLAR = [
  { f:'CO₂', why:'berbentuk linear simetris sehingga momen dipol kedua ikatan C=O saling meniadakan' },
  { f:'CH₄', why:'berbentuk tetrahedral simetris sehingga momen dipol ikatannya saling meniadakan' },
  { f:'CCl₄', why:'berbentuk tetrahedral simetris sehingga momen dipol ikatan C–Cl saling meniadakan' },
  { f:'BF₃', why:'berbentuk segitiga planar simetris sehingga momen dipol ikatan B–F saling meniadakan' },
  { f:'Cl₂', why:'tersusun atas dua atom sejenis sehingga tidak ada perbedaan keelektronegatifan' },
  { f:'N₂',  why:'tersusun atas dua atom sejenis sehingga tidak ada perbedaan keelektronegatifan' }
];

const KOV_I1 = [
  () => { const m = pick(MOLS), v = VAL[m.c];
    setV({ visual: lewisSVG(m, false), after: lewisSVG(m, true) });
    return mk(`Berapa jumlah pasangan elektron bebas (PEB) pada atom ${m.c} dalam molekul ${m.f}?`, String(m.peb), numOpts(m.peb, 4),
      `Atom ${m.c} memiliki ${v} elektron valensi dan membentuk ${m.pei} ikatan tunggal. Sisa ${v - m.pei} elektron membentuk ${m.peb} PEB.`); },
  () => { const m = pick(MOLS);
    setV({ visual: lewisSVG(m, false), after: lewisSVG(m, true) });
    return mk(`Berapa jumlah pasangan elektron ikatan (PEI) pada atom ${m.c} dalam molekul ${m.f}?`, String(m.pei), numOpts(m.pei, 4).filter(x => +x > 0),
      `Dalam ${m.f}, atom ${m.c} berikatan tunggal dengan ${m.pei} atom lain, sehingga memiliki ${m.pei} PEI.`); },
  () => { const m = pick(MOLS), parts = Object.entries(m.comp), tot = parts.reduce((t, [k, n]) => t + VAL[k] * n, 0);
    setV({ visual: lewisSVG(m, false), after: lewisSVG(m, true) });
    return mk(`Berapa jumlah total elektron valensi yang dipakai untuk menggambar struktur Lewis ${m.f}?`, String(tot),
      [tot - 4, tot - 2, tot + 2, tot + 4].filter(x => x > 0).map(String),
      `Jumlahkan elektron valensi tiap atom: ${parts.map(([k, n]) => `${k} (${n} × ${VAL[k]})`).join(' + ')} = ${tot}.`); },
  () => { const m = pick(MOLS), same = x => x.pei === m.pei && x.peb === m.peb;
    return mk(`Atom pusat suatu molekul memiliki ${m.pei} PEI dan ${m.peb} PEB (semua ikatannya tunggal). Molekul yang sesuai adalah ...`, m.f,
      MOLS.filter(x => !same(x)).map(x => x.f),
      `${m.f}: atom ${m.c} (${VAL[m.c]} elektron valensi) membentuk ${m.pei} ikatan tunggal dan menyisakan ${m.peb} PEB. Molekul lain pada pilihan memiliki kombinasi PEI dan PEB yang berbeda.`); }
];
const BOND_TYPES = ['tunggal','rangkap dua','rangkap tiga','koordinasi'];
const KOV_I2 = [
  () => { const b = pick(BONDS);
    setV({ visual: bondSVG(b, false), after: bondSVG(b, true) });
    return mk(`Ikatan antara atom ${b.pair} dalam molekul ${b.mol} merupakan ikatan kovalen ...`, b.t, BOND_TYPES,
      `Atom ${b.pair} menggunakan bersama ${b.n} pasang elektron, sehingga terbentuk ikatan kovalen ${b.t}.`); },
  () => { const b = pick(BONDS);
    setV({ visual: bondSVG(b, false), after: bondSVG(b, true) });
    return mk(`Berapa pasang elektron yang dipakai bersama oleh atom ${b.pair} dalam molekul ${b.mol}?`, String(b.n), ['1','2','3','4'],
      `Ikatan kovalen ${b.t} melibatkan ${b.n} pasang elektron yang dipakai bersama.`); },
  () => { const c = pick(COORD);
    setV({ visual: coordSVG(c, false), after: coordSVG(c, true) });
    return mk(`Ion ${c.prod} terbentuk dari ${c.base} dan H⁺. Ikatan kovalen koordinasi terbentuk karena ...`,
      `atom ${c.x} pada ${c.base} menyumbangkan sepasang elektron bebas (PEB) yang dipakai bersama dengan H⁺`,
      [`ion H⁺ pada ${c.base} menyumbangkan sepasang elektron bebas yang dipakai bersama dengan atom ${c.x}`, `atom ${c.x} dan ion H⁺ masing-masing menyumbangkan satu elektron untuk dipakai bersama sebagai pasangan`, `elektron valensi atom ${c.x} dipindahkan seluruhnya ke H⁺ sehingga terbentuk ion-ion berlawanan muatan`],
      `H⁺ tidak memiliki elektron, sehingga pasangan elektron ikatan berasal dari satu pihak saja, yaitu PEB atom ${c.x}. Itulah ciri ikatan kovalen koordinasi.`); },
  () => { const ok = pick(['NH₄⁺','H₃O⁺']);
    return mk('Spesi berikut yang mengandung ikatan kovalen koordinasi adalah ...', ok, sample(['CH₄','H₂O','HCl','N₂','CO₂','Cl₂'], 3),
      `${ok} terbentuk ketika atom yang memiliki PEB menyumbangkan sepasang elektron kepada H⁺ (kovalen koordinasi). Spesi lain pada pilihan hanya memiliki ikatan kovalen biasa, yang masing-masing atomnya menyumbang elektron.`); }
];
const KOV_I3 = [
  () => { const ok = pick(POLAR);
    setV({ imgs: shapeSVG });
    return mk('Molekul berikut yang bersifat polar adalah ...', ok.f, sample(NONPOLAR, 3).map(x => x.f),
      `${ok.f} bersifat polar karena ${ok.why}.`); },
  () => { const ok = pick(NONPOLAR);
    setV({ imgs: shapeSVG });
    return mk('Molekul berikut yang bersifat nonpolar adalah ...', ok.f, sample(POLAR, 3).map(x => x.f),
      `${ok.f} bersifat nonpolar karena ${ok.why}.`); },
  st('Metana (CH₄) berwujud gas pada suhu kamar karena ...',
    'gaya tarik antarmolekulnya lemah sehingga hanya diperlukan sedikit energi untuk memisahkan molekul-molekulnya',
    ['ikatan kovalen di dalam molekulnya sangat lemah sehingga mudah putus pada suhu rendah',
     'molekulnya mengandung ion-ion bebas yang bergerak cepat sehingga zat mudah menguap pada suhu kamar',
     'atom-atomnya membentuk kisi raksasa yang lemah sehingga hanya perlu sedikit energi untuk meruntuhkannya'],
    'Saat zat kovalen sederhana mendidih, yang diatasi adalah gaya antarmolekul, bukan ikatan kovalen di dalam molekul. Gaya antarmolekul yang lemah membuat titik didihnya rendah.'),
  st('Larutan gula (C₁₂H₂₂O₁₁) tidak menghantarkan listrik karena ...',
    'gula larut sebagai molekul netral dan tidak menghasilkan ion bebas',
    ['gula tidak larut dalam air sehingga tidak ada partikel yang menyebar',
     'gula terionisasi sebagian menjadi atom karbon, hidrogen, dan oksigen',
     'gula larut sebagai ion yang saling menetralkan muatan satu sama lain'],
    'Gula adalah senyawa kovalen. Dalam air, gula larut sebagai molekul utuh yang netral, sehingga tidak ada ion untuk membawa arus listrik.'),
  st('Gas HCl murni tidak menghantarkan listrik, tetapi larutannya dalam air menghantarkan listrik. Penyebabnya adalah ...',
    'HCl yang polar bereaksi dengan air dan terionisasi menjadi ion H⁺ (H₃O⁺) dan Cl⁻',
    ['HCl merupakan senyawa ion sehingga di dalam gasnya sudah ada ion bebas yang bergerak',
     'air memberikan elektron bebas kepada molekul HCl sehingga terbentuk arus listrik dalam larutan',
     'HCl bereaksi dengan air membentuk atom H dan Cl netral yang mudah bergerak dalam larutan'],
    'HCl adalah senyawa kovalen polar. Ion baru terbentuk ketika HCl bereaksi dengan air, dan ion-ion inilah yang membawa arus listrik.'),
  st('Minyak (nonpolar) tidak larut dalam air tetapi larut dalam heksana. Prinsip yang menjelaskan hal ini adalah ...',
    'zat polar larut dalam pelarut polar, sedangkan zat nonpolar larut dalam pelarut nonpolar',
    ['zat nonpolar hanya larut dalam pelarut polar, sedangkan zat polar larut dalam pelarut nonpolar',
     'semua senyawa kovalen larut dalam air, sedangkan semua senyawa ion larut dalam pelarut nonpolar',
     'zat polar dan zat nonpolar sama-sama larut dalam pelarut polar maupun pelarut nonpolar'],
    'Air bersifat polar dan heksana nonpolar. Zat larut baik dalam pelarut yang gaya antarmolekulnya sejenis dengan zat itu sendiri.')
];

/* ================= MISI LOGAM ================= */
const LOGAM = [
  { s:'Na', v:1 }, { s:'K', v:1 }, { s:'Li', v:1 }, { s:'Mg', v:2 }, { s:'Ca', v:2 }, { s:'Al', v:3 }
];
const LG_L1 = [
  st('Menurut model lautan elektron, ikatan logam terjadi karena ...',
    'gaya tarik elektrostatik antara kation logam dan elektron valensi yang bergerak bebas (terdelokalisasi)',
    ['pemakaian bersama pasangan elektron valensi oleh atom-atom logam yang berdekatan satu dengan lainnya',
     'serah-terima elektron valensi dari atom logam kepada atom nonlogam di sekitarnya hingga membentuk ion',
     'gaya tarik antardipol sesaat antara atom-atom logam yang netral dan tidak memiliki muatan'],
    'Atom logam melepas elektron valensi menjadi kation. Elektron tersebut bergerak bebas di seluruh kisi, dan tarikan kation terhadap lautan elektron inilah ikatan logam.'),
  st('Dalam kisi logam, partikel yang menempati posisi tetap dan dikelilingi lautan elektron adalah ...',
    'kation logam', ['anion logam','molekul logam','atom nonlogam'],
    'Kation logam tersusun teratur dalam kisi, sedangkan elektron valensi bergerak bebas di antara kation-kation tersebut.'),
  st('Ikatan logam terbentuk antara ...',
    'atom-atom logam sejenis maupun berbeda',
    ['atom logam dan atom nonlogam','atom-atom nonlogam yang berbeda jenis','molekul-molekul polar yang saling berdekatan'],
    'Ikatan logam hanya ada pada logam dan paduannya, yaitu antaratom logam yang mudah melepas elektron valensi.'),
  () => { const e = pick(LOGAM), v = e.v, ok = `kation ${ionStr(e.s, v)}; ${v} elektron per atom`;
    const wrong = [1,2,3].filter(c => c !== v).map(c => `kation ${ionStr(e.s, c)}; ${c} elektron per atom`);
    setV({ visual: seaSVG(false) });
    return mk(`Atom ${e.s} memiliki ${v} elektron valensi. Pada kisi logam ${e.s}, partikel positif dan jumlah elektron yang disumbangkan tiap atom ke lautan elektron adalah ...`,
      ok, [...wrong, `anion ${ionStr(e.s, -v)}; ${v} elektron per atom`],
      `Atom ${e.s} melepaskan ${v} elektron valensi ke lautan elektron sehingga menjadi kation ${ionStr(e.s, v)}. Logam cenderung melepas, bukan menerima, elektron.`); }
];
const LG_L2 = [
  st('Logam menghantarkan listrik dengan baik dalam wujud padat karena ...',
    'elektron valensi yang terdelokalisasi dapat bergerak bebas di seluruh kisi saat ada beda potensial',
    ['kation logam yang terdelokalisasi dapat bergerak bebas di seluruh kisi saat ada beda potensial',
     'ion negatif dalam logam berpindah dengan mudah dari satu atom ke atom lain saat dialiri listrik',
     'atom-atom logam terionisasi menjadi ion bebas yang mengalir sepanjang kawat saat dialiri arus listrik'],
    'Pembawa muatan pada logam adalah elektron bebas. Kation tetap berada pada kedudukannya dalam kisi.'),
  st('Kawat tembaga dapat ditarik dan lempeng besi dapat ditempa tanpa patah. Hal ini disebabkan oleh ...',
    'lapisan kation dapat bergeser, sementara lautan elektron tetap mengikat kation sehingga ikatan tidak putus',
    ['lapisan kation dapat bergeser, sehingga kation sejenis berhadapan dan saling tolak-menolak lalu logam terbelah',
     'atom-atom logam tersusun dari molekul kecil yang mudah meluncur satu sama lain tanpa memutus ikatan',
     'ikatan kovalen antaratom logam dapat memperbaiki diri secara otomatis setelah lapisan atom bergeser'],
    'Berbeda dengan kristal ion, pergeseran kation pada logam tidak menimbulkan tolakan karena lautan elektron tetap menyelimuti kation. Karena itu logam dapat ditempa dan ditarik.'),
  st('Permukaan logam yang bersih tampak mengilap karena ...',
    'elektron bebas menyerap lalu memancarkan kembali cahaya yang datang',
    ['kation logam memancarkan cahaya sendiri secara terus-menerus di dalam kisi',
     'ikatan logam bersifat polar sehingga cahaya langsung terpantul dari permukaan',
     'warna logam ditentukan oleh anion pembentuknya yang menyerap cahaya'],
    'Elektron bebas pada permukaan logam mudah berinteraksi dengan cahaya tampak dan memantulkannya, sehingga logam tampak berkilau.'),
  st('Panci dibuat dari logam karena logam menghantarkan panas dengan baik. Alasannya adalah ...',
    'elektron bebas dapat memindahkan energi kinetik dengan cepat ke seluruh bagian logam',
    ['kation logam berpindah membawa kalor dari bagian panas ke seluruh bagian logam',
     'logam memiliki titik leleh rendah sehingga kalor langsung merambat ke seluruh bagian',
     'molekul logam menyerap kalor tanpa bergetar sehingga panas menyebar ke seluruh bagian'],
    'Elektron bebas yang bergerak cepat memindahkan energi dari bagian panas ke bagian dingin, sehingga panas merambat cepat.'),
  st('Sifat berikut yang umumnya TIDAK dimiliki logam adalah ...',
    'rapuh dan mudah pecah bila dipukul',
    ['dapat menghantarkan listrik dengan baik','dapat ditempa dan ditarik menjadi kawat','tampak mengilap bila permukaannya bersih'],
    'Sifat rapuh adalah ciri kristal ion. Logam umumnya liat karena lapisan kationnya dapat bergeser tanpa memutus ikatan.')
];
const PAIRS = [['Li','Na'],['Na','K'],['Li','K'],['Na','Mg'],['Na','Al'],['Mg','Al'],['K','Ca'],['K','Mg']];
const MP = { Li:181, Na:98, K:63, Mg:650, Ca:842, Al:660 };
const GRP = { Li:1, Na:1, K:1, Mg:2, Ca:2, Al:3 };
const LG_L3 = [
  () => { let [x, y] = pick(PAIRS); const S = MP[x] > MP[y] ? x : y, W = S === x ? y : x;
    const same = GRP[S] === GRP[W];
    const ok = same ? `jari-jari atom ${S} lebih kecil sehingga tarikan antara kation dan lautan elektron menjadi lebih kuat`
                    : `${S} memiliki lebih banyak elektron valensi dan jari-jari atom lebih kecil, sehingga ikatan logamnya lebih kuat`;
    setV({ visual: barsSVG([[S, MP[S]], [W, MP[W]]]) });
    return mk(`Titik leleh ${S} (± ${MP[S]} °C) lebih tinggi daripada ${W} (± ${MP[W]} °C). Alasan yang paling tepat adalah ...`, ok,
      [`elektron valensi ${W} lebih banyak daripada ${S} sehingga tarikan kation terhadap lautan elektron lebih kuat`,
       `jari-jari atom ${S} lebih besar daripada ${W} sehingga jarak kation ke lautan elektron lebih dekat`,
       `ikatan logam pada ${W} lebih kuat daripada pada ${S} karena kation ${W} menarik elektron lebih kuat`],
      `Kekuatan ikatan logam meningkat bila elektron valensi makin banyak (muatan kation makin besar) dan jari-jari atom makin kecil. ${same ? `${S} dan ${W} segolongan; ${S} berada di periode lebih atas sehingga jari-jarinya lebih kecil.` : `${S} unggul pada jumlah elektron valensi dan ukuran atom.`}`); },
  () => { const set = pick([
      { items:['K','Na','Li'], q:'logam golongan 1 (Li, Na, K)', exp:'Dari Li ke K jari-jari atom bertambah, sehingga ikatan logam melemah. Titik leleh Li ± 181 °C, Na ± 98 °C, dan K ± 63 °C.' },
      { items:['Na','Mg','Al'], q:'logam periode 3 (Na, Mg, Al)', exp:'Dari Na ke Al elektron valensi bertambah (1, 2, 3) dan jari-jari mengecil, sehingga ikatan logam menguat. Titik leleh Na ± 98 °C, Mg ± 650 °C, dan Al ± 660 °C.' } ]);
    const j = a => a.join(' < '), ok = j(set.items);
    return mk(`Urutan kekuatan ikatan logam dari yang terlemah ke terkuat pada ${set.q} adalah ...`, ok,
      permsOf(set.items).map(j), set.exp); },
  st('Kekuatan ikatan logam semakin besar apabila ...',
    'jumlah elektron valensi semakin banyak dan jari-jari atom semakin kecil',
    ['jumlah elektron valensi semakin sedikit dan jari-jari atom semakin besar',
     'jumlah elektron valensi semakin banyak dan jari-jari atom semakin besar',
     'jumlah elektron valensi semakin sedikit dan jari-jari atom semakin kecil'],
    'Muatan kation yang besar dan jarak kation ke lautan elektron yang dekat memperkuat tarikan elektrostatik, sehingga ikatan logam makin kuat.')
];

const BANK = { ion:[ION_I1, ION_I2, ION_I3], kovalen:[KOV_I1, KOV_I2, KOV_I3], logam:[LG_L1, LG_L2, LG_L3] };

/* Rakit 5 soal: setiap indikator muncul minimal sekali, dua sisanya acak, tanpa soal kembar. */
/* Final Boss: 5 soal gabungan dari ketiga misi (tiap misi muncul minimal sekali). */
function buildBoss() {
  const ids = ['ion', 'kovalen', 'logam'], seen = new Set(), qs = [];
  shuffle([...ids, pick(ids), pick(ids)]).forEach(src => {
    const ind = rnd(3); let q, t = 0;
    do { q = pick(BANK[src][ind])(); t++; } while (seen.has(q.text) && t < 40);
    seen.add(q.text); qs.push({ ...q, ind, src });
  });
  return qs;
}

function buildQuiz(id) {
  if (id === 'boss') return buildBoss();
  const gens = BANK[id], seen = new Set(), qs = [];
  shuffle([0, 1, 2, rnd(3), rnd(3)]).forEach(ind => {
    let q, t = 0;
    do { q = pick(gens[ind])(); t++; } while (seen.has(q.text) && t < 40);
    seen.add(q.text); qs.push({ ...q, ind });
  });
  return qs;
}

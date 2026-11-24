/* data/materi.js – isi materi tiap misi, disusun mengikuti indikator soal.
   Teks ditulis ulang dengan bahasa sendiri (bukan salinan) dan merujuk ke buku yang tercantum di REFS.
   Tabel diambil dari data yang sama dengan bank soal, sehingga materi dan soal selalu konsisten. */
const MB = {
  p: x => ({ t:'p', x }), key: x => ({ t:'key', x }), note: x => ({ t:'note', x }),
  ul: items => ({ t:'ul', items }), ol: items => ({ t:'ol', items }),
  vis: (...fns) => ({ t:'vis', fns }), tbl: (head, rows) => ({ t:'table', head, rows })
};
const NM = { Na:'natrium', K:'kalium', Li:'litium', Mg:'magnesium', Ca:'kalsium', Al:'aluminium' };
const shp = (f, lbl) => () => shapeSVG(f) + `<p class="vis-cap"><b>${f}</b>: ${lbl}</p>`;
const molOf = f => MOLS.find(m => m.f === f);
const bondOf = f => BONDS.find(b => b.mol === f);
const fRow = (c, an0) => { const cat = CAT.find(x => x.f === c), an = AN.find(x => x.f === an0), r = cnt(cat, an);
  return [ionStr(cat.f, cat.c), ionStr(an.f, -an.c), formula(cat, an, r.a, r.b)]; };

const REF_DEVI = 'Devi, P. K., Syahrul, H., Kalsum, S., & Masmiani. (2009). <i>Kimia 1: Untuk SMA dan MA Kelas X</i>. Jakarta: Pusat Perbukuan, Departemen Pendidikan Nasional. Bab II Ikatan Kimia';
const REF_OPEN = 'OpenStax, Rice University. <i>Chemistry 2e</i>. Tersedia gratis di openstax.org/books/chemistry-2e';

const MATERI = {
  ion: {
    title: 'Ikatan Ion',
    intro: 'Ikatan ion terjadi karena gaya tarik elektrostatik antara ion positif (kation) dan ion negatif (anion). Ikatan ini umumnya terbentuk antara atom logam dan atom nonlogam.',
    sections: [
      { id:'ion-1', short:'Pembentukan ion', title:'Pembentukan ion dan kestabilan konfigurasi elektron', blocks: [
        MB.p('Atom cenderung mencapai konfigurasi elektron yang stabil seperti gas mulia. Atom unsur golongan utama umumnya stabil bila kulit terluarnya berisi 8 elektron (kaidah oktet). Atom yang dekat dengan helium, seperti H dan Li, stabil dengan 2 elektron (kaidah duplet).'),
        MB.p('Atom logam seperti Na, Mg, dan Al mudah melepas elektron valensi sehingga menjadi <b>kation</b>. Atom nonlogam seperti Cl, O, dan N mudah menerima elektron sehingga menjadi <b>anion</b>. Saat ion terbentuk, jumlah proton tidak berubah. Yang berubah hanya jumlah elektron.'),
        MB.vis(() => atomSVG('2, 8, 1', 'Na', 0), () => atomSVG('2, 8', 'Na', 1), () => atomSVG('2, 8, 7', 'Cl', 0), () => atomSVG('2, 8, 8', 'Cl', -1)),
        MB.key('Muatan ion sama dengan jumlah elektron yang dilepas (muatan +) atau diterima (muatan −). Ion yang terbentuk memiliki konfigurasi elektron yang sama dengan gas mulia terdekat.'),
        MB.tbl(['Unsur', 'Konfigurasi atom', 'Ion', 'Konfigurasi ion', 'Sama dengan'], () => IONS.map(e => [`${e.n} (${e.s}, Z = ${e.z})`, e.cfg, ionOf(e), e.icfg, e.ng])),
        MB.p('Ikatan ion terbentuk antara <b>logam dan nonlogam</b>, misalnya Na dengan Cl atau Mg dengan O. Jika kedua atom nonlogam, misalnya H dengan O atau C dengan Cl, elektron tidak berpindah melainkan dipakai bersama sehingga terbentuk ikatan kovalen.')
      ] },
      { id:'ion-2', short:'Rumus dan Lewis', title:'Rumus dan struktur Lewis senyawa ion', blocks: [
        MB.p('Lambang Lewis menggambarkan elektron valensi sebagai titik di sekeliling simbol unsur. Jumlah titik sama dengan jumlah elektron pada kulit terluar. Na memiliki 1 titik, sedangkan Cl memiliki 7 titik.'),
        MB.p('Pada struktur Lewis senyawa ion, kation ditulis <b>tanpa titik</b> karena elektron valensinya sudah dilepas. Anion ditulis dengan <b>8 titik</b> (oktet). Keduanya diberi tanda kurung beserta muatannya.'),
        MB.vis(() => ionLewisSVG('Na', 1, 'Cl', -1, 1, 1), () => ionLewisSVG('Mg', 2, 'Cl', -1, 1, 2)),
        MB.p('Senyawa ion bersifat netral, sehingga jumlah muatan positif harus sama dengan jumlah muatan negatif. Cara menulis rumusnya:'),
        MB.ol(['Tulis kation dan anion beserta muatannya.', 'Tukar angka muatan menjadi indeks (cara silang).', 'Sederhanakan perbandingan bila masih bisa, lalu tulis tanpa muatan.', 'Periksa: muatan positif total harus sama dengan muatan negatif total.']),
        MB.vis(() => chipsSVG('Al³⁺', 'O²⁻', 2, 3, true)),
        MB.tbl(['Kation', 'Anion', 'Rumus senyawa'], () => [['Na','Cl'],['Mg','Cl'],['Mg','O'],['Al','O'],['Na','S'],['Li','N'],['Ca','OH'],['K','NO₃'],['Ca','CO₃'],['Al','SO₄']].map(([c, a]) => fRow(c, a))),
        MB.key('Angka kecil (indeks) pada rumus menunjukkan jumlah ion, bukan muatannya. MgO tidak ditulis Mg₂O₂ karena rumus senyawa ion memakai perbandingan ion paling sederhana. Ion poliatom seperti OH⁻, NO₃⁻, SO₄²⁻, dan CO₃²⁻ diberi tanda kurung bila jumlahnya lebih dari satu, misalnya Ca(OH)₂.')
      ] },
      { id:'ion-3', short:'Sifat fisik', title:'Sifat fisik senyawa ion', blocks: [
        MB.p('Dalam kristal, ion-ion tersusun teratur membentuk kisi. Setiap kation dikelilingi anion dan sebaliknya, sehingga gaya tarik elektrostatik bekerja ke segala arah.'),
        MB.vis(() => latticeSVG(false)),
        MB.ul(['<b>Keras dan bertitik leleh tinggi.</b> Gaya tarik antarion yang kuat harus diatasi saat melebur. NaCl melebur pada ± 801 °C.',
          '<b>Makin besar muatan ion, makin kuat ikatannya.</b> MgO (Mg²⁺ dan O²⁻) melebur pada ± 2.850 °C, jauh di atas NaCl (Na⁺ dan Cl⁻).',
          '<b>Rapuh.</b> Bila lapisan ion bergeser, ion sejenis berhadapan dan saling tolak-menolak sehingga kristal terbelah.',
          '<b>Banyak yang larut dalam air.</b> Ujung positif molekul air menarik anion, ujung negatifnya menarik kation, sehingga ion terlepas dari kisi.',
          '<b>Menghantarkan listrik saat lebur atau larut, tidak saat padat.</b> Pembawa muatannya adalah ion, dan ion hanya bebas bergerak bila kisi sudah terurai.']),
        MB.p('Coba sendiri: geser lapisan atas kisi di bawah ini.'),
        MB.vis(() => latticeSVG(true)),
        MB.note('Bandingkan dengan logam, yang liat dan dapat ditempa, serta dengan senyawa kovalen sederhana, yang titik lelehnya rendah.')
      ] }
    ],
    summary: ['Ikatan ion: serah-terima elektron antara logam dan nonlogam, menghasilkan kation dan anion yang saling tarik.', 'Ion stabil bila konfigurasi elektronnya seperti gas mulia.', 'Rumus senyawa ion ditentukan oleh kesetaraan muatan positif dan negatif.', 'Sifat khas: keras namun rapuh, titik leleh tinggi, lelehan dan larutannya menghantarkan listrik.'],
    refs: [REF_DEVI + ', subbab A (Kestabilan Unsur-Unsur), B (Ikatan Ion dan Ikatan Kovalen), dan C (Sifat Fisis Senyawa Ion dan Kovalen).',
           REF_OPEN + ': Subbab 7.1 (Ionic Bonding), 7.3 (Lewis Symbols and Structures), dan 10.5 (The Solid State of Matter).']
  },

  kovalen: {
    title: 'Ikatan Kovalen',
    intro: 'Ikatan kovalen terbentuk ketika atom-atom memakai bersama pasangan elektron. Ikatan ini umumnya terjadi antaratom nonlogam.',
    sections: [
      { id:'kov-1', short:'Struktur Lewis', title:'Struktur Lewis, PEI, dan PEB', blocks: [
        MB.p('Atom nonlogam mencapai kestabilan dengan memakai bersama elektron valensinya. Pasangan elektron yang dipakai bersama disebut <b>pasangan elektron ikatan (PEI)</b> dan digambar sebagai garis. Pasangan elektron valensi yang tidak dipakai bersama disebut <b>pasangan elektron bebas (PEB)</b> dan digambar sebagai dua titik pada satu atom.'),
        MB.p('Langkah menggambar struktur Lewis:'),
        MB.ol(['Jumlahkan elektron valensi semua atom. Untuk H₂O: 2 × 1 + 6 = 8 elektron.', 'Pilih atom pusat, biasanya atom yang jumlahnya satu dan bukan hidrogen. Pada H₂O atom pusatnya O.', 'Hubungkan atom pusat dengan atom lain memakai ikatan tunggal (satu garis = satu PEI).', 'Lengkapi oktet atom luar dengan PEB. Hidrogen cukup 2 elektron (duplet).', 'Sisa elektron ditempatkan pada atom pusat sebagai PEB, lalu periksa bahwa jumlah elektron sama dengan langkah 1.']),
        MB.vis(() => lewisSVG(molOf('H₂O'), true), () => lewisSVG(molOf('NH₃'), true), () => lewisSVG(molOf('CH₄'), true), () => lewisSVG(molOf('HCl'), true)),
        MB.tbl(['Molekul', 'Atom pusat', 'Total elektron valensi', 'PEI pada atom pusat', 'PEB pada atom pusat'],
          () => MOLS.map(m => [m.f, m.c, Object.entries(m.comp).reduce((t, [k, n]) => t + VAL[k] * n, 0), m.pei, m.peb])),
        MB.key('Pada atom pusat dengan ikatan tunggal, elektron valensi atom = jumlah PEI + 2 × jumlah PEB. Contoh: N memiliki 5 elektron valensi = 3 PEI + 2 × 1 PEB.')
      ] },
      { id:'kov-2', short:'Jenis ikatan', title:'Jenis ikatan kovalen', blocks: [
        MB.p('Ikatan kovalen <b>tunggal</b> memakai 1 pasang elektron, <b>rangkap dua</b> memakai 2 pasang, dan <b>rangkap tiga</b> memakai 3 pasang. Makin banyak pasangan yang dipakai bersama, ikatan makin kuat dan makin pendek.'),
        MB.vis(() => bondSVG(bondOf('H₂'), true), () => bondSVG(bondOf('O₂'), true), () => bondSVG(bondOf('N₂'), true)),
        MB.tbl(['Molekul', 'Ikatan antara', 'Jenis ikatan', 'Pasangan elektron bersama'], () => BONDS.map(b => [b.mol, b.pair, b.t, b.n])),
        MB.p('Pada ikatan kovalen <b>koordinasi</b>, pasangan elektron yang dipakai bersama berasal dari <b>satu atom saja</b>, yaitu PEB. Atom penerima tidak memiliki elektron untuk disumbangkan, misalnya ion H⁺.'),
        MB.vis(() => coordSVG(COORD[0], true), () => coordSVG(COORD[1], true)),
        MB.key('Setelah terbentuk, ikatan koordinasi tidak dapat dibedakan dari ikatan kovalen biasa. Pada NH₄⁺ keempat ikatan N–H identik.')
      ] },
      { id:'kov-3', short:'Kepolaran', title:'Kepolaran dan sifat senyawa kovalen', blocks: [
        MB.p('<b>Keelektronegatifan</b> adalah kemampuan atom menarik pasangan elektron ikatan. Bila dua atom berbeda keelektronegatifannya, elektron ikatan tertarik lebih kuat ke atom yang lebih elektronegatif sehingga ikatannya polar.'),
        MB.p('Kepolaran <b>molekul</b> ditentukan oleh bentuknya. Bentuk simetris membuat momen dipol ikatan saling meniadakan, sehingga molekul nonpolar. Bentuk tidak simetris membuat momen dipol tidak saling meniadakan, sehingga molekul polar. Molekul dua atom sejenis (Cl₂, N₂) nonpolar, sedangkan dua atom berbeda (HCl, HF) polar.'),
        MB.vis(shp('H₂O', 'polar, bentuk V'), shp('CO₂', 'nonpolar, linear simetris'), shp('NH₃', 'polar, piramida'), shp('BF₃', 'nonpolar, segitiga datar')),
        MB.tbl(['Molekul', 'Sifat', 'Alasan'], () => [...POLAR.map(m => [m.f, 'polar', m.why]), ...NONPOLAR.map(m => [m.f, 'nonpolar', m.why])]),
        MB.ul(['<b>Titik didih dan titik leleh rendah.</b> Saat zat kovalen sederhana mendidih, yang diatasi adalah gaya antarmolekul yang lemah, bukan ikatan kovalen di dalam molekul. Metana (CH₄) berwujud gas pada suhu kamar.',
          '<b>Tidak menghantarkan listrik sebagai zat murni</b> karena terdiri atas molekul netral. Gula larut sebagai molekul utuh sehingga larutannya tidak menghantarkan listrik.',
          '<b>Beberapa senyawa polar terionisasi dalam air.</b> HCl bereaksi dengan air menjadi H⁺ (H₃O⁺) dan Cl⁻, sehingga larutannya menghantarkan listrik meskipun gas HCl murni tidak.',
          '<b>Zat polar larut dalam pelarut polar, zat nonpolar larut dalam pelarut nonpolar.</b> Minyak tidak larut dalam air tetapi larut dalam heksana.']),
        MB.note('Pengecualian: zat berjaringan kovalen raksasa, seperti intan dan SiO₂, memiliki titik leleh sangat tinggi karena seluruh atomnya terikat oleh ikatan kovalen. Aturan di atas berlaku untuk senyawa kovalen yang tersusun atas molekul sederhana.')
      ] }
    ],
    summary: ['Ikatan kovalen: pemakaian bersama pasangan elektron antaratom nonlogam.', 'PEI dipakai bersama, PEB tidak. Keduanya terlihat pada struktur Lewis.', 'Ikatan dapat tunggal, rangkap dua, rangkap tiga, atau koordinasi (pasangan elektron berasal dari satu atom).', 'Molekul polar bila bentuknya tidak simetris. Senyawa kovalen sederhana bertitik didih rendah dan tidak menghantarkan listrik sebagai zat murni.'],
    refs: [REF_DEVI + ', subbab B (Ikatan Ion dan Ikatan Kovalen), C (Sifat Fisis Senyawa Ion dan Kovalen), dan D (Kepolaran Senyawa Kovalen).',
           REF_OPEN + ': Subbab 7.2 (Covalent Bonding), 7.3 (Lewis Symbols and Structures), 7.6 (Molecular Structure and Polarity), dan 10.5 (The Solid State of Matter).']
  },

  logam: {
    title: 'Ikatan Logam',
    intro: 'Ikatan logam adalah gaya tarik antara kation logam dan elektron valensi yang bergerak bebas di antara kation-kation itu. Ikatan ini terdapat pada logam dan paduan logam.',
    sections: [
      { id:'log-1', short:'Lautan elektron', title:'Model lautan elektron', blocks: [
        MB.p('Atom logam mudah melepas elektron valensinya. Atom yang kehilangan elektron menjadi kation yang tersusun teratur dalam kisi. Elektron valensi tidak terikat pada satu atom tertentu. Elektron ini <b>terdelokalisasi</b>, yaitu bergerak bebas di seluruh kisi dan membentuk lautan elektron.'),
        MB.vis(() => seaSVG(false)),
        MB.key('Ikatan logam adalah tarikan elektrostatik antara kation dan lautan elektron. Ini berbeda dari ikatan ion (serah-terima elektron antara logam dan nonlogam) dan ikatan kovalen (pemakaian bersama pasangan elektron antaratom nonlogam).'),
        MB.tbl(['Logam', 'Elektron valensi', 'Kation dalam kisi'], () => LOGAM.map(e => [`${NM[e.s]} (${e.s})`, e.v, ionStr(e.s, e.v)]))
      ] },
      { id:'log-2', short:'Sifat logam', title:'Sifat-sifat logam', blocks: [
        MB.ul(['<b>Penghantar listrik yang baik.</b> Bila ada beda potensial, elektron bebas mengalir ke satu arah, sedangkan kation tetap di tempatnya.',
          '<b>Penghantar panas yang baik.</b> Elektron bebas yang bergerak cepat memindahkan energi dari bagian panas ke bagian dingin.',
          '<b>Dapat ditempa dan ditarik.</b> Lapisan kation dapat bergeser tanpa memutus ikatan, karena lautan elektron tetap mengikat kation.',
          '<b>Mengilap.</b> Elektron bebas pada permukaan menyerap dan memancarkan kembali cahaya tampak.']),
        MB.vis(() => seaSVG(true), () => seaSVG(false, true)),
        MB.p('Bandingkan dengan kristal ion yang rapuh. Pada kristal ion, pergeseran lapisan membuat ion sejenis berhadapan dan tolak-menolak. Pada logam tidak ada tolakan seperti itu, sehingga logam liat dan tidak mudah pecah.')
      ] },
      { id:'log-3', short:'Kekuatan ikatan', title:'Faktor yang memengaruhi kekuatan ikatan logam', blocks: [
        MB.p('Ikatan logam makin kuat bila:'),
        MB.ol(['<b>Jumlah elektron valensi makin banyak</b>, karena muatan kation makin besar dan lautan elektron makin rapat.', '<b>Jari-jari atom makin kecil</b>, karena kation lebih dekat ke lautan elektron sehingga tarikannya lebih kuat.']),
        MB.p('Ikatan yang lebih kuat membuat titik leleh lebih tinggi.'),
        MB.vis(() => barsSVG([['Li', MP.Li], ['Na', MP.Na], ['K', MP.K]]), () => barsSVG([['Na', MP.Na], ['Mg', MP.Mg], ['Al', MP.Al]])),
        MB.tbl(['Logam', 'Golongan', 'Elektron valensi', 'Titik leleh (± °C)'], () => ['Li', 'Na', 'K', 'Mg', 'Ca', 'Al'].map(s => [`${NM[s]} (${s})`, GRP[s], GRP[s], MP[s]])),
        MB.ul(['<b>Golongan 1 (Li, Na, K):</b> dari atas ke bawah jari-jari atom bertambah, ikatan melemah, titik leleh turun.', '<b>Periode 3 (Na, Mg, Al):</b> elektron valensi bertambah dari 1 menjadi 3 dan jari-jari mengecil, ikatan menguat, titik leleh naik.']),
        MB.note('Titik leleh logam sangat bervariasi: logam alkali melebur di bawah 200 °C, sedangkan banyak logam transisi di atas 1.000 °C. Tren di atas tidak selalu mulus untuk semua logam karena struktur kristal ikut berpengaruh. Di LKPD ini dipakai logam yang trennya konsisten.')
      ] }
    ],
    summary: ['Ikatan logam: tarikan antara kation logam dan lautan elektron yang terdelokalisasi.', 'Lautan elektron menjelaskan daya hantar listrik dan panas, kilap, serta sifat dapat ditempa.', 'Ikatan makin kuat bila elektron valensi makin banyak dan jari-jari atom makin kecil.'],
    refs: [REF_DEVI + ', subbab E (Ikatan Logam).', REF_OPEN + ': Subbab 10.5 (The Solid State of Matter), bagian Metallic Solids.']
  }
};

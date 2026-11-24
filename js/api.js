/* api.js – penghubung data kelas. Tiga mode, dipilih otomatis:
   cloud  : BW_CONFIG.cloudUrl terisi (Google Apps Script) – untuk siswa dari rumah, tanpa laptop guru menyala
   server : node server.js terdeteksi di alamat yang sama – untuk kelas dengan satu Wi-Fi
   local  : tanpa server – data kelas hanya di browser ini (demo) */
const Api = (() => {
  const cloud = ((typeof BW_CONFIG !== 'undefined' && BW_CONFIG.cloudUrl) || '').trim();
  let mode = cloud ? 'cloud' : 'local';
  const LKEY = 'bondwise_db';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const randInt = n => { try { return crypto.getRandomValues(new Uint32Array(1))[0] % n; } catch { return Math.floor(Math.random() * n); } };
  /* hash sederhana untuk mode lokal (bukan keamanan sungguhan; server memakai SHA-256) */
  const hash = (pin, salt) => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; const s = salt + ':' + pin;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16); };

  function local(op, params) {
    /* selalu baca data terbaru dari localStorage, karena tab lain di browser yang sama bisa mengubahnya */
    let ldb; try { ldb = Object.assign(DbCore.emptyDb(), JSON.parse(localStorage.getItem(LKEY) || 'null') || {}); } catch { ldb = DbCore.emptyDb(); }
    const fn = DbCore.create(ldb, { hash, randInt }).ops[op];
    if (!fn) return { ok: false, error: 'Operasi tidak dikenal.' };
    const out = fn(params || {});
    try { localStorage.setItem(LKEY, JSON.stringify(ldb)); } catch {}
    return out;
  }

  /* Mendeteksi server di alamat yang sama (hanya bila cloudUrl kosong) */
  const ready = (async () => {
    if (cloud) return;
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
      const r = await fetch('api/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', signal: ctl.signal });
      clearTimeout(t); const j = await r.json(); if (j && j.ok && j.server) mode = 'server';
    } catch {}
  })();

  /* Memanggil server (cloud atau node). Di cloud, kegagalan sementara dicoba ulang beberapa kali
     karena Google membatasi 30 eksekusi bersamaan dan server bisa sibuk saat satu kelas mengirim serentak. */
  async function remote(op, params) {
    const isCloud = mode === 'cloud';
    const url = isCloud ? cloud : 'api/' + op;
    const body = JSON.stringify(isCloud ? { op, params: params || {} } : (params || {}));
    const headers = { 'Content-Type': isCloud ? 'text/plain;charset=utf-8' : 'application/json' };   // text/plain: tanpa preflight CORS
    const tries = isCloud && op !== 'createClass' && op !== 'deleteClass' ? 3 : 1;
    let last;
    for (let i = 0; i < tries; i++) {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), isCloud ? 30000 : 15000);
        const r = await fetch(url, { method: 'POST', headers, body, signal: ctl.signal, redirect: 'follow' });
        clearTimeout(t);
        let j = null; try { j = JSON.parse(await r.text()); } catch {}
        if (j && !j.network) return j;
        last = j || { ok: false, network: true, error: 'Server kelas belum diatur dengan benar atau sedang sibuk. Coba lagi sebentar.' };
      } catch { last = { ok: false, network: true, error: 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.' }; }
      if (i < tries - 1) await sleep(600 + Math.random() * 1400 + i * 900);
    }
    return last;
  }
  async function call(op, params) { await ready; return mode === 'local' ? local(op, params) : remote(op, params); }
  async function check() { await ready; if (mode === 'local') return { mode, ok: true }; const r = await remote('ping', {}); return { mode, ok: !!(r && r.ok) }; }
  return { ready: () => ready, mode: () => mode, call, check };
})();

/* ClassSync – sisi siswa: ambil pengaturan soal kelas, kirim skor, antrean bila gagal terkirim */
const ClassSync = {
  prof: () => Store.get().profile || {},
  async refresh() {
    const p = this.prof(); if (p.role !== 'siswa') return;
    const r = await Api.call('classPublic', { code: p.classCode });
    if (r.ok) Store.update(s => { s.classCfg = r.cls; });
    return r;
  },
  async submit(mission, rec) {
    const p = this.prof(); if (p.role !== 'siswa') return;
    const item = { mission, rec: { best: rec.best, last: rec.last, attempts: rec.attempts } };
    const r = await Api.call('submitResult', { code: p.classCode, sid: p.sid, ...item });
    if (!r.ok && r.network) Store.update(s => { s.pending = (s.pending || []).filter(x => x.mission !== mission).concat([item]); });
    return r;
  },
  async flush() {
    const p = this.prof(); if (p.role !== 'siswa') return;
    for (const it of (Store.get().pending || []).slice()) {
      const r = await Api.call('submitResult', { code: p.classCode, sid: p.sid, ...it });
      if (r.ok || !r.network) Store.update(s => { s.pending = (s.pending || []).filter(x => x.mission !== it.mission); });
    }
  }
};

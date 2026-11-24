/* classquiz.js – merakit 5 soal sesuai mode kelas (bank terpilih / acak / buatan guru) */
const MODE_LABEL = { bank: 'Soal pilihan guru dari bank', random: 'Soal acak dari bank', custom: 'Soal buatan guru' };

function customPool(id, cfg) {
  const c = (cfg && cfg.custom) || {};
  if (id !== 'boss') return c[id] || [];
  return (c.boss && c.boss.length >= 5) ? c.boss : [...(c.ion || []), ...(c.kovalen || []), ...(c.logam || [])];
}
function customToQ(c) {
  const idx = shuffle([0, 1, 2, 3]);
  return { text: esc(c.text), options: idx.map(i => esc(c.options[i])), correct: idx.indexOf(c.correct),
    explain: c.explain ? esc(c.explain) : 'Pembahasan belum diisi oleh guru.', visual: '', after: '', imgs: null, ind: 0, custom: true, topic: esc(c.topic || '') };
}
function buildQuizFromConfig(id, cfg) {
  if (!cfg || cfg.mode === 'random') return buildQuiz(id);
  if (cfg.mode === 'bank') {
    const sel = (cfg.selection || {})[id];
    if (sel && sel.items && sel.items.length >= 5) {
      const items = sel.items.length === 5 ? sel.items : sample(sel.items, 5);
      return shuffle(items).map(it => { const q = it.q ? JSON.parse(JSON.stringify(it.q)) : BANK[it.src][it.ind][it.g](); return { ...q, ind: it.ind, src: it.src }; });
    }
    return buildQuiz(id);
  }
  if (cfg.mode === 'custom') { const pool = customPool(id, cfg); return pool.length >= 5 ? sample(pool, 5).map(customToQ) : buildQuiz(id); }
  return buildQuiz(id);
}

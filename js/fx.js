/* fx.js – layar selamat (jawaban benar) dan layar semangat (jawaban salah) */
const PRAISE = ['Luar biasa! Jawabanmu tepat!', 'Keren! Kamu memang agen kimia sejati!', 'Mantap! Konsepmu sudah kuat!',
  'Tepat sekali! Pertahankan ritmemu!', 'Hebat! Satu langkah lebih dekat ke Final Boss!', 'Brilian! Kamu menguasai ikatan ini!', 'Yes! Otak kimiamu sedang menyala!'];
const CHEER = ['Tidak apa-apa, salah itu bagian dari belajar. Yuk lihat pembahasannya!', 'Hampir! Ilmuwan hebat pun memulai dari kesalahan. Semangat!',
  'Jangan menyerah, agen! Pembahasan ini akan membantumu.', 'Belum tepat, tapi kamu pasti bisa di soal berikutnya!',
  'Setiap jawaban salah adalah petunjuk baru. Ayo pelajari!', 'Tetap semangat! Konsep ini terasa mudah setelah kamu memahaminya.', 'Kamu sudah berani mencoba, itu langkah terbaik. Lanjutkan!'];
const CONF = ['#F4C95D', '#198B70', '#E76F51', '#A8DCC8', '#FFFFFF'];
const ICO_OK = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#F4C95D" stroke="#123C35" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const ICO_BAD = '<svg viewBox="0 0 64 64"><circle cx="32" cy="26" r="17" fill="#F4C95D"/><rect x="24" y="42" width="16" height="9" rx="3" fill="#123C35"/><path d="M28 56h8" stroke="#123C35" stroke-width="4" stroke-linecap="round"/><path d="M26 24c2-5 10-5 12 0" stroke="#123C35" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';

function showPop(ok, onClose) {
  const n = ok ? 36 : 14;
  const bits = Array.from({ length: n }, () =>
    `<i style="--x:${rnd(100)}vw;--d:${(1.8 + Math.random() * 1.8).toFixed(2)}s;--w:${(Math.random() * .8).toFixed(2)}s;--c:${ok ? pick(CONF) : '#A8DCC8'};--r:${rnd(360)}deg"></i>`).join('');
  const el = document.createElement('div');
  el.className = 'pop ' + (ok ? 'pop-ok' : 'pop-bad');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="confetti" aria-hidden="true">${bits}</div>
    <div class="pop-card">
      <div class="pop-ico">${ok ? ICO_OK : ICO_BAD}</div>
      <h2>${ok ? 'Selamat!' : 'Tetap semangat!'}</h2>
      <p>${pick(ok ? PRAISE : CHEER)}</p>
      ${ok ? `<div class="plus">+${POINTS_PER_QUESTION} poin</div>` : ''}
      <button class="btn btn-primary" id="pop-close">Lihat pembahasan</button>
    </div>`;
  document.body.appendChild(el);
  const btn = el.querySelector('#pop-close');
  const close = () => { document.removeEventListener('keydown', onKey); el.remove(); if (onClose) onClose(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  btn.addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  btn.focus();
}

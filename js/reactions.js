/* Reacciones al final de cada cartita: ella toca un emoji y queda guardado (se ve en la tarjeta de la cartita).
   Puede contárselo a Joshua por WhatsApp con un toque. */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const KEY = 'zuly_reacciones';
  const EMOJIS = ['❤️', '🥹', '😂', '🥰'];
  let current = -1;

  const all = () => Z.store.get(KEY, {});
  const get = (n) => all()[n] || '';
  function set(n, emoji) {
    const m = all();
    if (emoji) m[n] = emoji; else delete m[n];
    Z.store.set(KEY, m);
  }

  function build() {
    const row = Z.$('nr-row');
    if (!row || row.childElementCount) return;
    EMOJIS.forEach((e) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nr-btn';
      b.textContent = e;
      b.dataset.emoji = e;
      b.setAttribute('aria-label', 'Reaccionar ' + e);
      b.addEventListener('click', () => choose(e));
      row.appendChild(b);
    });
  }

  function paint() {
    const mine = get(current + 1);
    document.querySelectorAll('#nr-row .nr-btn').forEach((b) => {
      const on = b.dataset.emoji === mine;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const send = Z.$('nr-send');
    const letter = (window.ZULY_LETTERS || [])[current];
    if (send && letter) {
      send.classList.toggle('hidden', !mine);
      const text = `${mine} Acabo de leer tu cartita «${letter.title}»`;
      send.href = `https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent(text)}`;
    }
  }

  function choose(emoji) {
    if (current < 0) return;
    const n = current + 1;
    const again = get(n) === emoji;
    set(n, again ? '' : emoji);
    paint();
    if (!again) {
      Z.sound && Z.sound.play('pop');
      Z.vibrate(12);
      Z.trophies.unlockFlag('reaccion');
      const b = document.querySelector(`#nr-row .nr-btn[data-emoji="${emoji}"]`);
      if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (Z.fx) Z.fx.burstAt(b); }
    }
    if (Z.letters && Z.letters.render) Z.letters.render();
  }

  // el texto de la carta terminó de escribirse: aparecen las reacciones
  function show(i) {
    current = i;
    build();
    paint();
    const box = Z.$('note-react');
    if (box) box.classList.remove('hidden');
  }
  function hide() {
    current = -1;
    const box = Z.$('note-react');
    if (box) box.classList.add('hidden');
  }

  Z.reactions = { show, hide, get };
})(window.Z);

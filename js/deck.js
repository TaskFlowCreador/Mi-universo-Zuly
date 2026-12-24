/* Baraja para conversar: cartas que se voltean (3D) y salen volando. Se baraja al abrir.
   No repite ninguna hasta terminar el mazo. Con movimiento reducido no hay animaciones. */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const D = () => window.ZULY_BARAJA || { cartas: [], categorias: {} };
  const el = (id) => Z.$(id);
  const SEEN = 'zuly_baraja_vistas';
  let order = [], pos = 0, flipped = false, busy = false, flips = 0;

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cur = () => D().cartas[order[pos]];

  function paint() {
    const c = cur(), cat = D().categorias[c.c] || { e: '💗', n: '' };
    el('dk-cat').textContent = `${cat.e} ${cat.n}`;
    el('dk-q').textContent = c.q;
    el('dk-count').textContent = `Carta ${pos + 1} de ${order.length}`;
    el('dk-ghosts').classList.toggle('hidden', pos >= order.length - 1);
    const msg = (D().mensaje || '{pregunta}').replace('{pregunta}', c.q);
    el('dk-wa').href = `https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent(msg)}`;
  }
  function setFlip(on) {
    flipped = on;
    el('dk-card').classList.toggle('flip', on);
    el('dk-actions').classList.toggle('show', on);
    el('dk-tip').classList.toggle('hidden', on);
  }

  function dealNew(animate) {
    order = shuffle(D().cartas.map((_, i) => i)); pos = 0;
    const st = el('dk-stage');
    setFlip(false); paint();
    if (animate && !Z.reduceMotion) {
      st.classList.remove('shuffle'); void st.offsetWidth; st.classList.add('shuffle');
      Z.sound && Z.sound.play('paper');
    }
  }

  function flip() {
    if (busy || flipped) return;
    setFlip(true);
    Z.sound && Z.sound.play('paper');
    Z.vibrate && Z.vibrate(12);
    flips += 1;
    const total = Z.store.get(SEEN, 0) + 1; Z.store.set(SEEN, total);
    if (total >= 5) Z.trophies.unlockFlag('baraja');
  }

  function next() {
    if (busy || !flipped) return;
    busy = true;
    const card = el('dk-card');
    Z.sound && Z.sound.play('pop');
    const done = () => {
      if (pos + 1 >= order.length) { // terminó el mazo: se vuelve a barajar
        el('dk-end').classList.remove('hidden');
        setTimeout(() => el('dk-end').classList.add('hidden'), 2200);
        dealNew(true);
      } else { pos += 1; setFlip(false); paint(); }
      card.classList.remove('out');
      if (!Z.reduceMotion) { card.classList.remove('in'); void card.offsetWidth; card.classList.add('in'); }
      busy = false;
    };
    if (Z.reduceMotion) { done(); return; }
    card.classList.add('out');
    setTimeout(done, 420);
  }

  function open() {
    const m = el('deck-modal');
    m.classList.remove('hidden');
    requestAnimationFrame(() => { m.style.opacity = '1'; });
    busy = false; dealNew(true);
  }
  function close() {
    const m = el('deck-modal');
    if (!m || m.classList.contains('hidden')) return;
    m.style.opacity = '0';
    setTimeout(() => m.classList.add('hidden'), 300);
  }

  function init() {
    if (!el('deck-modal') || !D().cartas.length) { const b = el('btn-deck'); if (b) b.classList.add('hidden'); return; }
    el('dk-title').textContent = D().titulo || 'Baraja para conversar';
    el('dk-intro').textContent = D().intro || '';
    el('btn-deck').addEventListener('click', open);
    el('dk-card').addEventListener('click', flip);
    el('dk-next').addEventListener('click', next);
    el('dk-shuffle').addEventListener('click', () => { if (!busy) dealNew(true); });
    el('btn-close-deck').addEventListener('click', close);
    const m = el('deck-modal');
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
  Z.deck = { init, open, close };
})(window.Z);

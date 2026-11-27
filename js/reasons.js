/* "Una razón para amarte": botón con frases que salen de data/reasons.js.
   La primera de cada visita es la "razón de hoy" (cambia sola cada día); después salen otras,
   dando prioridad a las que ella todavía no ha visto. */
(function (Z) {
  const all = () => window.ZULY_RAZONES || [];
  const seen = () => Z.store.get(Z.KEYS.reasons, []);
  let current = -1, isOpen = false, todayShown = false;

  const modal = () => Z.$('reason-modal');
  const card = () => Z.$('reason-card');

  function pick() {
    const n = all().length;
    if (!todayShown) { todayShown = true; return { i: Z.dayNumber() % n, today: true }; }
    const done = seen();
    let pool = [];
    for (let i = 0; i < n; i++) if (i !== current && !done.includes(i)) pool.push(i);
    if (!pool.length) for (let i = 0; i < n; i++) if (i !== current) pool.push(i);
    if (!pool.length) pool = [0];
    return { i: pool[Math.floor(Math.random() * pool.length)], today: false };
  }

  function show(animate) {
    const n = all().length;
    const { i, today } = pick();
    current = i;
    const done = seen();
    if (!done.includes(i)) { done.push(i); Z.store.set(Z.KEYS.reasons, done); }
    const text = Z.$('reason-text');
    text.textContent = all()[i];
    Z.$('reason-label').textContent = today ? 'Tu razón de hoy' : `Razón #${i + 1}`;
    Z.$('reason-count').textContent = `Has descubierto ${seen().length} de ${n} razones`;
    if (animate) { text.classList.remove('fade-up'); void text.offsetWidth; text.classList.add('fade-up'); }
    Z.vibrate(12);
    Z.trophies.unlockFlag('razon');   // (también revisa el trofeo de "todas las razones")
  }

  function open() {
    if (!all().length) { Z.toast('Todavía no hay razones escritas 💗'); return; }
    isOpen = true;
    modal().classList.remove('hidden');
    requestAnimationFrame(() => { modal().style.opacity = '1'; card().style.opacity = '1'; card().style.transform = 'scale(1)'; });
    show(true);
    Z.fx.burstAt(Z.$('btn-reason'));
  }
  function close() {
    if (!isOpen) return; isOpen = false;
    modal().style.opacity = '0'; card().style.opacity = '0'; card().style.transform = 'scale(0.9)';
    setTimeout(() => modal().classList.add('hidden'), 400);
  }

  function init() {
    const b = Z.$('btn-reason');
    if (!b) return;
    b.addEventListener('click', open);
    Z.$('btn-close-reason').addEventListener('click', close);
    Z.$('btn-reason-next').addEventListener('click', () => { show(true); Z.fx.burstAt(Z.$('btn-reason-next')); });
    modal().addEventListener('click', (e) => { if (e.target === modal()) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  Z.reasons = { init, open, close, isOpen: () => isOpen, total: () => all().length, seenCount: () => seen().length };
})(window.Z);

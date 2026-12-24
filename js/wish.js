/* Estrella fugaz con deseo.
   De noche (cuando el cielo del fondo está en "noche"), de vez en cuando cruza una estrella por la pantalla.
   Si Zuly la toca: cierra los ojos, pide un deseo y aparece un mensaje de Joshua (data/deseos.js).
   Para probarla sin esperar la noche: agrega ?estrella al final de la dirección (sale a los pocos segundos). */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const SEEN = 'zuly_deseos_vistos';
  const COUNT = 'zuly_deseos_pedidos';
  const params = new URLSearchParams(location.search);
  const FORCE = params.has('estrella');
  let timer = null, starEl = null, busy = false, shown = 0;

  const msgs = () => (window.ZULY_DESEOS || []).filter(Boolean);
  const anyModalOpen = () => ['note-modal', 'reason-modal', 'emergency-modal', 'wish-modal', 'wrapped-modal', 'mailbox-modal', 'wheel-modal', 'deck-modal', 'newyear-modal']
    .some((id) => { const m = Z.$(id); return m && !m.classList.contains('hidden'); });
  const eligible = () => !Z.reduceMotion && !document.hidden && document.body.classList.contains('in-app') &&
    (FORCE || (Z.atmosphere && Z.atmosphere.isNight())) && !anyModalOpen() && !busy && msgs().length > 0;

  function schedule(first) {
    clearTimeout(timer);
    const wait = FORCE ? (first ? 3500 : 12000) : (first ? 30000 + Math.random() * 25000 : 75000 + Math.random() * 70000);
    timer = setTimeout(spawn, wait);
  }

  function spawn() {
    if (shown >= 8) return;                                        // ya pasaron varias en esta visita: no insistimos más
    if (!eligible()) { clearTimeout(timer); timer = setTimeout(spawn, 9000); return; }   // todavía no es momento (sobre cerrado, carta abierta, de día...): se vuelve a mirar en 9 s
    shown++;
    const w = window.innerWidth, h = window.innerHeight;
    const s = document.createElement('button');
    s.type = 'button';
    s.className = 'shooting-star';
    s.setAttribute('aria-label', 'Estrella fugaz: tócala para pedir un deseo');
    // entra por arriba a la derecha y baja en diagonal hacia la izquierda
    const x0 = w * (0.55 + Math.random() * 0.4), y0 = h * (0.06 + Math.random() * 0.1);
    const dx = -Math.min(w * 0.75, 520) , dy = Math.min(h * 0.4, 300);
    s.style.cssText = `left:${x0}px;top:${y0}px;--dx:${dx}px;--dy:${dy}px;--ang:${(Math.atan2(-dy, -dx) * 180 / Math.PI).toFixed(1)}deg;`;
    s.innerHTML = '<span class="ss-core"></span><span class="ss-tail"></span>';
    s.addEventListener('click', (e) => { e.stopPropagation(); catchStar(s); });
    s.addEventListener('animationend', () => { if (s.parentNode) s.remove(); if (starEl === s) starEl = null; schedule(false); });
    document.body.appendChild(s);
    starEl = s;
    Z.sound && Z.sound.play('star');
    const asked = Z.store.get(COUNT, 0);
    if (asked < 1 && shown === 1) Z.toast('Pasó una estrella fugaz ✨ Tócala para pedir un deseo');
  }

  function catchStar(s) {
    if (busy) return;
    busy = true;
    const r = s.getBoundingClientRect();
    s.remove(); starEl = null;
    if (Z.fx) Z.fx.burstAt({ getBoundingClientRect: () => r });
    Z.vibrate([20, 30, 20]);
    openWish();
  }

  function pickMessage() {
    const list = msgs();
    let seen = Z.store.get(SEEN, []);
    let pool = list.map((_, i) => i).filter((i) => !seen.includes(i));
    if (!pool.length) { seen = []; pool = list.map((_, i) => i); }   // ya vio todos: vuelven a empezar
    const i = pool[Math.floor(Math.random() * pool.length)];
    seen.push(i);
    Z.store.set(SEEN, seen);
    return list[i];
  }

  let stageTimer = null;
  function openWish() {
    const m = Z.$('wish-modal');
    if (!m) { busy = false; return; }
    Z.$('wish-stage1').classList.remove('hidden');
    Z.$('wish-stage2').classList.add('hidden');
    m.classList.remove('hidden');
    requestAnimationFrame(() => { m.style.opacity = '1'; });
    Z.sound && Z.sound.play('wish');
    clearTimeout(stageTimer);
    stageTimer = setTimeout(() => {
      Z.$('wish-text').textContent = pickMessage();
      Z.$('wish-stage1').classList.add('hidden');
      Z.$('wish-stage2').classList.remove('hidden');
      Z.store.set(COUNT, Z.store.get(COUNT, 0) + 1);
      Z.trophies.unlockFlag('deseo');
      const send = Z.$('wish-send');
      if (send) send.href = `https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent('Pedí un deseo 🌠 y es un secreto 🤫')}`;
      Z.vibrate(20);
    }, 3600);
  }

  function closeWish() {
    const m = Z.$('wish-modal');
    if (!m) return;
    clearTimeout(stageTimer);
    m.style.opacity = '0';
    setTimeout(() => { m.classList.add('hidden'); busy = false; schedule(false); }, 350);
  }

  function init() {
    const c = Z.$('btn-close-wish');
    if (c) c.addEventListener('click', closeWish);
    const m = Z.$('wish-modal');
    if (m) m.addEventListener('click', (e) => { if (e.target === m && !Z.$('wish-stage2').classList.contains('hidden')) closeWish(); });
    schedule(true);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !timer) schedule(true); });
  }
  Z.wish = { init, spawn, open: openWish };
})(window.Z);

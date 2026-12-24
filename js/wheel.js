/* ¿Qué hacemos hoy?: ruleta de ideas de cita. Gira con desaceleración, "tic" al pasar cada gajo,
   y el resultado se puede mandar a Joshua por WhatsApp. El azar es de verdad (Math.random). */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const C = () => window.ZULY_CITAS || { ideas: [] };
  const el = (id) => Z.$(id);
  const SPINS = 'zuly_ruleta_giros';
  const TAU = Math.PI * 2;
  let angle = 0, spinning = false, last = -1, current = null;

  const ideas = () => C().ideas || [];
  const SVG = 'http://www.w3.org/2000/svg';

  function drawWheel() {
    const n = ideas().length, svg = el('wh-svg');
    svg.innerHTML = '';
    const R = 150, step = TAU / n;
    ideas().forEach((it, i) => {
      const a0 = i * step - Math.PI / 2 - step / 2, a1 = a0 + step;
      const p = document.createElementNS(SVG, 'path');
      p.setAttribute('d', `M0 0 L${R * Math.cos(a0)} ${R * Math.sin(a0)} A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)} Z`);
      p.setAttribute('fill', i % 2 ? '#ff7aa5' : '#ffb3cc');
      p.setAttribute('stroke', '#fff1f6'); p.setAttribute('stroke-width', '2');
      svg.appendChild(p);
      const mid = (a0 + a1) / 2, t = document.createElementNS(SVG, 'text');
      t.setAttribute('x', R * 0.72 * Math.cos(mid)); t.setAttribute('y', R * 0.72 * Math.sin(mid));
      t.setAttribute('font-size', n > 14 ? '22' : '26'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'central');
      t.setAttribute('transform', `rotate(${(mid * 180) / Math.PI + 90} ${R * 0.72 * Math.cos(mid)} ${R * 0.72 * Math.sin(mid)})`);
      t.textContent = it.e;
      svg.appendChild(t);
    });
    const hub = document.createElementNS(SVG, 'circle');
    hub.setAttribute('r', '24'); hub.setAttribute('fill', '#fff1f6'); hub.setAttribute('stroke', '#e0326b'); hub.setAttribute('stroke-width', '4');
    svg.appendChild(hub);
    const h = document.createElementNS(SVG, 'text');
    h.setAttribute('text-anchor', 'middle'); h.setAttribute('dominant-baseline', 'central'); h.setAttribute('font-size', '22'); h.textContent = '💗';
    svg.appendChild(h);
  }

  const setAngle = (a) => { el('wh-wheel').style.transform = `rotate(${a}rad)`; };
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  const sliceAt = (a) => { const n = ideas().length, step = TAU / n; return ((Math.round((-a) / step) % n) + n) % n; };

  function showResult(i) {
    const it = ideas()[i]; current = it;
    el('wh-emoji').textContent = it.e;
    el('wh-idea').textContent = it.t;
    el('wh-detail').textContent = it.d || '';
    const msg = (C().mensaje || '{idea}').replace('{idea}', it.t);
    el('wh-send').href = `https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent(msg)}`;
    el('wh-result').classList.remove('hidden');
    el('wh-hint').classList.add('hidden');
    el('wh-spin').textContent = '🎡 Girar otra vez';
    Z.sound && Z.sound.play('ding');
    Z.vibrate && Z.vibrate(30);
    try { Z.fx && Z.fx.burstAt && Z.fx.burstAt(el('wh-wheel')); } catch (e) { /* adorno */ }
    Z.store.set(SPINS, Z.store.get(SPINS, 0) + 1);
    Z.trophies.unlockFlag('ruleta');
  }

  function spin() {
    if (spinning || !ideas().length) return;
    const n = ideas().length, step = TAU / n;
    let target; do { target = Math.floor(Math.random() * n); } while (n > 1 && target === last);
    last = target;
    el('wh-result').classList.add('hidden');
    // ángulo final: deja el gajo `target` bajo la flecha (arriba), más varias vueltas
    const turns = 5 + Math.floor(Math.random() * 3);
    const jitter = (Math.random() - 0.5) * step * 0.6;
    const base = angle - (((angle % TAU) + TAU) % TAU);
    const end = base + turns * TAU - target * step + jitter;
    if (Z.reduceMotion) { angle = end; setAngle(angle); showResult(target); return; }
    spinning = true; el('wh-spin').disabled = true;
    const from = angle, dur = 5200, t0 = performance.now();
    let prev = sliceAt(from);
    const frame = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      angle = from + (end - from) * ease(p);
      setAngle(angle);
      const s = sliceAt(angle);
      if (s !== prev) { prev = s; Z.sound && Z.sound.play('tick'); const pt = el('wh-pointer'); pt.classList.remove('tap'); void pt.offsetWidth; pt.classList.add('tap'); }
      if (p < 1) requestAnimationFrame(frame);
      else { spinning = false; el('wh-spin').disabled = false; showResult(target); }
    };
    requestAnimationFrame(frame);
  }

  function open() {
    const m = el('wheel-modal');
    m.classList.remove('hidden');
    requestAnimationFrame(() => { m.style.opacity = '1'; });
    Z.sound && Z.sound.play('paper');
  }
  function close() {
    if (spinning) return;
    const m = el('wheel-modal');
    if (!m || m.classList.contains('hidden')) return;
    m.style.opacity = '0';
    setTimeout(() => m.classList.add('hidden'), 300);
  }

  function init() {
    if (!el('wheel-modal') || !ideas().length) { const b = el('btn-wheel'); if (b) b.classList.add('hidden'); return; }
    el('wh-title').textContent = C().titulo || '¿Qué hacemos hoy?';
    el('wh-intro').textContent = C().intro || '';
    drawWheel();
    el('btn-wheel').addEventListener('click', open);
    el('wh-spin').addEventListener('click', spin);
    el('btn-close-wheel').addEventListener('click', close);
    const m = el('wheel-modal');
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }
  Z.wheel = { init, open, close, spin };
})(window.Z);

/* Feliz Año Nuevo: la primera vez que ella entra el 1, 2 o 3 de enero (una vez al año) sale una pantalla
   con fuegos artificiales y un mensaje de Joshua. `?nuevo` la muestra para probar. */
(function (Z) {
  const N = () => window.ZULY_NUEVO || {};
  const el = (id) => Z.$(id);
  const KEY = 'zuly_nuevo_visto';
  const preview = /[?&]nuevo\b/.test(location.search);
  let raf = 0, stop = false;

  function yearToShow() {
    const d = new Date();
    return d.getMonth() === 0 ? d.getFullYear() : d.getFullYear() + 1;
  }
  function eligible() {
    if (preview) return true;
    const d = new Date();
    return d.getMonth() === 0 && d.getDate() <= 3 && Z.store.get(KEY, 0) !== d.getFullYear();
  }

  function fireworks(canvas) {
    const ctx = canvas.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W, H;
    const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0c020c'; ctx.fillRect(0, 0, W, H); };
    size();
    const rockets = [], parts = [], rnd = (a, b) => a + Math.random() * (b - a);
    const hues = [335, 345, 20, 42, 0, 300];
    let nextAt = 50, last = performance.now();
    const explode = (r) => {
      const hue = hues[Math.floor(Math.random() * hues.length)], n = 64;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(-0.06, 0.06), s = rnd(1.2, 4.6); parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hue: hue + rnd(-12, 12) }); }
      Z.sound && Z.sound.play('star');
    };
    const frame = (now) => {
      if (stop) return;
      const dt = Math.min(2.2, (now - last) / 16.7); last = now;
      ctx.fillStyle = 'rgba(12,2,12,0.2)'; ctx.fillRect(0, 0, W, H);
      nextAt -= (now - (frame.t || now)); frame.t = now;
      if (nextAt <= 0) { rockets.push({ x: rnd(W * 0.15, W * 0.85), y: H, vy: -rnd(6, 8.5) * (H / 700), ty: rnd(H * 0.12, H * 0.42) }); nextAt = rnd(330, 700); }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.y += r.vy * dt;
        ctx.fillStyle = '#ffe3b0'; ctx.fillRect(r.x, r.y, 2, 6);
        if (r.y <= r.ty) { explode(r); rockets.splice(i, 1); }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.05 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= 0.011 * dt;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.fillStyle = `hsla(${p.hue},90%,${60 + 20 * p.life}%,${p.life})`; ctx.fillRect(p.x, p.y, 2.4, 2.4);
      }
      raf = requestAnimationFrame(frame);
    };
    window.addEventListener('resize', size);
    raf = requestAnimationFrame(frame);
  }

  function show() {
    const n = N(), y = yearToShow(), m = el('newyear-modal');
    el('ny-title').textContent = (n.titulo || 'Feliz {año}').replace('{año}', y);
    el('ny-apodo').textContent = n.apodo || '';
    el('ny-msg').textContent = (n.mensaje || '').replace(/\{año\}/g, y);
    el('ny-sign').textContent = n.firma || '';
    el('ny-ok').textContent = n.boton || 'Gracias 💞';
    m.classList.remove('hidden');
    requestAnimationFrame(() => { m.style.opacity = '1'; });
    stop = false;
    if (!Z.reduceMotion) fireworks(el('ny-canvas')); else el('ny-canvas').classList.add('hidden');
    Z.sound && Z.sound.play('wish');
    Z.vibrate && Z.vibrate(30);
  }
  function close() {
    const m = el('newyear-modal');
    stop = true; cancelAnimationFrame(raf);
    m.style.opacity = '0';
    setTimeout(() => m.classList.add('hidden'), 400);
    if (!preview) Z.store.set(KEY, new Date().getFullYear());
  }

  function init() {
    if (!el('newyear-modal') || !eligible()) return;
    el('ny-ok').addEventListener('click', close);
    const go = () => setTimeout(show, 900);
    if (document.body.classList.contains('in-app')) { go(); return; }
    const mo = new MutationObserver(() => { if (document.body.classList.contains('in-app')) { mo.disconnect(); go(); } });
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  Z.newyear = { init, show };
})(window.Z);

/* Ambiente vivo: (1) el cielo del fondo cambia con la hora (amanecer, día, atardecer, noche con estrellas)
   y (2) la decoración cambia con el calendario (Navidad, cumpleaños, San Valentín, aniversarios...).
   Para ver cómo queda sin esperar la fecha, agrega al final de la dirección:
     ?cielo=amanecer | dia | atardecer | noche
     ?tema=navidad | cumple | amor | aniversario | compromiso | nueva | ninguno          (se pueden juntar con &) */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const small = () => window.innerWidth < 700;

  // ---------------------------------------------------------------- cielo
  const SLOTS = ['amanecer', 'dia', 'atardecer', 'noche'];
  function skySlot(d) {
    const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 5 && h < 7.5) return 'amanecer';
    if (h >= 7.5 && h < 16.5) return 'dia';
    if (h >= 16.5 && h < 18.5) return 'atardecer';
    return 'noche';
  }
  function applySky() {
    const forced = params.get('cielo');
    document.body.dataset.sky = SLOTS.includes(forced) ? forced : skySlot(new Date());
  }
  function buildStars() {
    const box = Z.$('sky-stars');
    if (!box || box.childElementCount) return;
    for (let i = 0; i < 52; i++) {
      const s = document.createElement('i');
      const size = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1.4;
      s.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 78).toFixed(1)}%;` +
        `width:${size}px;height:${size}px;animation-delay:${(-Math.random() * 6).toFixed(2)}s;animation-duration:${(2.6 + Math.random() * 3.4).toFixed(2)}s`;
      box.appendChild(s);
    }
  }

  // ---------------------------------------------------------------- temporadas
  const THEMES = {
    navidad:     { mode: 'fall', chars: ['❄', '❅', '❆', '•'], size: [9, 20], count: [24, 15], dur: [9, 18], tint: 'rgba(255,255,255,.8)', lights: true },
    cumple:      { mode: 'rise', chars: ['🎈', '🎈', '🎉', '🎈'], size: [26, 44], count: [9, 6], dur: [11, 19], confetti: 22 },
    amor:        { mode: 'rise', chars: ['💘', '💝', '💖', '💗', '💕', '🌹'], size: [16, 30], count: [15, 10], dur: [10, 18] },
    aniversario: { mode: 'rise', chars: ['✨', '💛', '💞', '✨'], size: [14, 26], count: [15, 10], dur: [10, 17] },
    compromiso:  { mode: 'fall', chars: ['💍', '✨', '💎', '✨'], size: [16, 28], count: [13, 9], dur: [10, 17] },
    nueva:       { mode: 'fall', chars: ['✨', '⭐', '🥂', '✨'], size: [14, 28], count: [16, 11], dur: [9, 16], confetti: 26 }
  };
  const CONFETTI = ['#ff4f81', '#ffd700', '#ffaecb', '#7ed6ff', '#b388ff', '#ffffff'];

  function sameDay(d, o) { return o && d.getDate() === o.dia && d.getMonth() === o.mes; }
  function pickTheme(d) {
    const forced = params.get('tema');
    if (forced) return THEMES[forced] ? forced : null;       // "ninguno" o cualquier otro = nada
    const day = d.getDate(), m = d.getMonth();
    if (sameDay(d, cfg.cumpleZuly) || sameDay(d, cfg.cumpleJoshua)) return 'cumple';
    if (day === 30 && m === cfg.inicioMes) return 'aniversario';
    if (cfg.compromiso) {
      const c = new Date(cfg.compromiso);
      if (day === c.getDate() && m === c.getMonth() && d.getFullYear() > c.getFullYear()) return 'compromiso';
    }
    if ((m === 11 && day === 31) || (m === 0 && day === 1)) return 'nueva';
    if (m === 1 && day === 14) return 'amor';
    if (m === 11) return 'navidad';
    return null;
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function addParticle(layer, th, ch) {
    const p = document.createElement('span');
    const dur = rnd(th.dur[0], th.dur[1]);
    p.className = 'sp sp-' + th.mode;
    p.textContent = ch;
    p.style.cssText = `left:${rnd(0, 100).toFixed(1)}%;font-size:${rnd(th.size[0], th.size[1]).toFixed(0)}px;` +
      `animation-duration:${dur.toFixed(1)}s;animation-delay:${(-rnd(0, dur)).toFixed(1)}s;` +
      `--sw:${rnd(-60, 60).toFixed(0)}px;--rt:${rnd(-40, 40).toFixed(0)}deg;` + (th.tint ? `color:${th.tint};` : '');
    layer.appendChild(p);
  }
  function addConfetti(layer, n) {
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i');
      const dur = rnd(6, 12);
      c.className = 'sp-conf';
      c.style.cssText = `left:${rnd(0, 100).toFixed(1)}%;background:${CONFETTI[i % CONFETTI.length]};` +
        `width:${rnd(5, 9).toFixed(0)}px;height:${rnd(8, 14).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;` +
        `animation-delay:${(-rnd(0, dur)).toFixed(1)}s;--sw:${rnd(-70, 70).toFixed(0)}px;--rt:${rnd(180, 720).toFixed(0)}deg`;
      layer.appendChild(c);
    }
  }
  function buildLights() {
    const old = Z.$('xmas-lights');
    if (old) old.remove();
    const box = document.createElement('div');
    box.id = 'xmas-lights';
    box.className = 'xmas-lights';
    box.setAttribute('aria-hidden', 'true');
    const n = Math.max(10, Math.floor(window.innerWidth / 34));
    const cols = ['#ff4f6d', '#ffd24d', '#5ee0a0', '#7ec8ff', '#ff9ad0'];
    for (let i = 0; i < n; i++) {
      const b = document.createElement('b');
      b.style.setProperty('--c', cols[i % cols.length]);
      b.style.animationDelay = (-(i % 5) * 0.5).toFixed(1) + 's';
      box.appendChild(b);
    }
    document.body.appendChild(box);
  }

  let currentTheme = '__none__';
  function applyTheme() {
    const name = pickTheme(new Date());
    if (name === currentTheme) return;
    currentTheme = name;
    const layer = Z.$('season-layer');
    if (!layer) return;
    layer.innerHTML = '';
    const old = Z.$('xmas-lights'); if (old) old.remove();
    document.body.dataset.tema = name || '';
    if (!name || Z.reduceMotion) return;
    const th = THEMES[name];
    const n = small() ? th.count[1] : th.count[0];
    for (let i = 0; i < n; i++) addParticle(layer, th, th.chars[i % th.chars.length]);
    if (th.confetti) addConfetti(layer, small() ? Math.round(th.confetti * 0.6) : th.confetti);
    if (th.lights) buildLights();
  }

  let rt = null;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (Z.$('xmas-lights')) buildLights(); }, 250);
  });

  function init() {
    buildStars();
    applySky();
    applyTheme();
    setInterval(() => { applySky(); applyTheme(); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { applySky(); applyTheme(); } });
  }
  Z.atmosphere = { init, skySlot, pickTheme, isNight: () => document.body.dataset.sky === 'noche' };
})(window.Z);

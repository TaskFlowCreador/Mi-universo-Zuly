/* Sonidos suaves (se fabrican en el momento, no hay archivos): papel al abrir el sobre,
   "ding" al ganar un trofeo, "pop" al reaccionar, campanitas con la estrella.
   Se pueden apagar con el botón «Sonidos suaves» (se recuerda la elección).
   Usan su propio canal de audio: no tocan ni cortan la música. */
(function (Z) {
  const KEY = 'zuly_sonidos';
  let ctx = null;
  const isOn = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };

  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function env(g, t0, attack, decay, peak) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  }
  function tone(freq, t0, dur, peak, type = 'sine', toFreq = null) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t0 + dur);
    env(g, t0, 0.012, dur, peak);
    o.connect(g); g.connect(ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.08);
  }
  function noise(t0, dur, peak, f1, f2) {
    const len = Math.floor(ctx.sampleRate * (dur + 0.05));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime(f1, t0); f.frequency.linearRampToValueAtTime(f2, t0 + dur);
    f.Q.value = 0.9;
    const g = ctx.createGain(); env(g, t0, 0.02, dur, peak);
    src.connect(f); f.connect(g); g.connect(ctx.destination);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  const SOUNDS = {
    paper(t) { noise(t, 0.28, 0.16, 1500, 3600); noise(t + 0.2, 0.22, 0.12, 2200, 4200); },
    ding(t) { tone(1318.5, t, 1.5, 0.085); tone(1975.5, t + 0.03, 1.1, 0.045); tone(2637, t + 0.06, 0.8, 0.022); },
    tick(t) { tone(1500, t, 0.035, 0.05, 'square'); },
    pop(t) { tone(480, t, 0.13, 0.09, 'sine', 820); },
    star(t) { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t + i * 0.09, 0.9, 0.05)); },
    wish(t) { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * 0.16, 1.6, 0.055)); }
  };

  function play(name) {
    if (!isOn() || !SOUNDS[name]) return;
    const c = ac();
    if (!c) return;
    try { SOUNDS[name](c.currentTime + 0.01); } catch (e) { /* sin sonido, no pasa nada */ }
  }

  function toggle() {
    const next = !isOn();
    try { localStorage.setItem(KEY, next ? 'on' : 'off'); } catch (e) { /* ok */ }
    updateButton();
    if (next) play('pop');
    return next;
  }
  function updateButton() {
    const b = Z.$('btn-sound');
    if (!b) return;
    const on = isOn();
    Z.$('sound-ico').textContent = on ? '🔔' : '🔕';
    Z.$('sound-label').textContent = on ? 'Sonidos suaves: sí' : 'Sonidos suaves: no';
    b.setAttribute('aria-pressed', String(on));
  }
  function init() {
    const b = Z.$('btn-sound');
    if (b) b.addEventListener('click', toggle);
    updateButton();
  }

  Z.sound = { play, isOn, toggle, init, ding: () => play('ding'), paper: () => play('paper') };
})(window.Z = window.Z || {});

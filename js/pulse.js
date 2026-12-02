/* El disco late con la música.
   Cada canción tiene un archivo chiquito data/pulse/<nombre-del-mp3>.json con la "fuerza" del ritmo
   (25 veces por segundo, ya calculada). Aquí solo se lee según el segundo en que va la canción:
   no se toca el audio, así que la música (y el sonido con la pantalla apagada) sigue exactamente igual.
   Si una canción no tiene su archivo, el disco hace un latido suave y parejo. */
(function (Z) {
  const audio = Z.$('audio-track');
  const box = document.querySelector('.vinyl-box');
  if (!audio || !box) return;

  let ring = box.querySelector('.beat-ring');
  if (!ring) { ring = document.createElement('span'); ring.className = 'beat-ring'; ring.setAttribute('aria-hidden', 'true'); box.appendChild(ring); }

  const cache = {};            // id -> { fps, data } | 'none'
  let curId = null, env = null, level = 0, running = false, lastBurst = 0, raf = 0;

  async function load(id) {
    if (cache[id]) return cache[id] === 'none' ? null : cache[id];
    try {
      const r = await fetch(`data/pulse/${encodeURIComponent(id)}.json`);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      const bin = atob(j.d), data = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
      cache[id] = { fps: j.fps || 25, data };
    } catch (e) { cache[id] = 'none'; }
    return cache[id] === 'none' ? null : cache[id];
  }

  async function syncTrack() {
    const t = Z.player && Z.player.current && Z.player.current();
    if (!t || t.id === curId) return;
    curId = t.id; env = null;
    const got = await load(t.id);
    if (curId === t.id) env = got;
  }

  function sample(time) {
    if (env) {
      // un pelín de adelanto para que el golpe se vea justo cuando se oye
      const pos = Math.max(0, (time - 0.03) * env.fps);
      const i = Math.floor(pos), f = pos - i;
      const a = env.data[i] || 0, b = env.data[i + 1] || 0;
      return (a + (b - a) * f) / 255;
    }
    const ph = (time * 1.2) % 1;                                  // ~72 latidos por minuto
    return Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 6) * 0.7;
  }

  function frame() {
    raf = 0;
    if (!running) return;
    if (!document.hidden) {
      const v = sample(audio.currentTime || 0);
      level = v > level ? v : level * 0.88;                        // sube de golpe, baja suave
      box.style.setProperty('--beat', level.toFixed(3));
      const now = performance.now();
      if (level > 0.88 && now - lastBurst > 750 && Z.fx && Z.fx.fromVinyl && !Z.reduceMotion) {
        lastBurst = now;
        Z.fx.fromVinyl();                                          // salen corazoncitos del disco en los golpes fuertes
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (Z.reduceMotion) return;
    syncTrack();
    running = true;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    level = 0;
    box.style.setProperty('--beat', '0');
  }

  audio.addEventListener('play', start);
  audio.addEventListener('playing', syncTrack);
  audio.addEventListener('loadstart', syncTrack);
  audio.addEventListener('pause', stop);
  audio.addEventListener('ended', stop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !audio.paused) start(); });

  Z.pulse = { level: () => level, hasData: () => !!env };
})(window.Z);

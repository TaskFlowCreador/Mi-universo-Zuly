/* Utilidades compartidas: guardado en el celular, textos, avisos. */
window.Z = window.Z || {};
(function (Z) {
  Z.$ = (id) => document.getElementById(id);

  // ---- Guardado local (localStorage) con protección ante errores ----
  Z.store = {
    get(key, fallback = []) {
      try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* modo privado */ }
    }
  };

  // Claves de guardado (¡no cambiar! así no se pierde el progreso que ya lleva ella)
  Z.KEYS = {
    songs: 'zuly_canciones_escuchadas',
    letters: 'zuly_cartitas_leidas',
    vales: 'zuly_vales_reclamados',
    trophies: 'zuly_logros_desbloqueados',
    flags: 'zuly_trophy_flags',
    favs: 'zuly_favoritas',            // canciones favoritas (nombre del mp3)
    reasons: 'zuly_razones_vistas'     // razones para amarte que ya vio (posición en data/reasons.js)
  };

  Z.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  Z.formatTime = (sec) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Aviso corto abajo de la pantalla
  let toastTimer = null;
  Z.toast = (msg) => {
    const el = Z.$('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  };

  // Para que las distintas partes se avisen cuando algo cambia (leíste una carta, ganaste un trofeo...)
  Z.changed = () => document.dispatchEvent(new Event('zuly:state'));

  // Un número que cambia una vez al día (a la medianoche de ella): sirve para "la canción de hoy", "la razón de hoy"...
  Z.dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

  // Vibración suave en el celular (si el aparato la permite)
  Z.vibrate = (ms = 15) => {
    try {
      const touched = !navigator.userActivation || navigator.userActivation.hasBeenActive;   // el navegador solo la permite tras un toque
      if (navigator.vibrate && touched) navigator.vibrate(ms);
    } catch (e) { /* no pasa nada */ }
  };

  Z.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Z.isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;
})(window.Z);

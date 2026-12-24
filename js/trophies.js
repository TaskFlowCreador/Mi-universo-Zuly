/* Sala de trofeos (estilo PlayStation). Las metas "todas las canciones / cartitas / vales"
   se calculan solas con lo que haya en data/, así que al agregar contenido nada se desajusta. */
(function (Z) {
  const TIER_COLORS = {
    bronze: { color: '#cd7f32', bg: 'rgba(205,127,50,0.14)', border: 'rgba(205,127,50,0.4)', label: 'Trofeo de bronce' },
    silver: { color: '#c8ccd4', bg: 'rgba(200,204,212,0.14)', border: 'rgba(200,204,212,0.4)', label: 'Trofeo de plata' },
    gold: { color: '#ffd700', bg: 'rgba(255,215,0,0.14)', border: 'rgba(255,215,0,0.4)', label: 'Trofeo de oro' },
    platinum: { color: '#e5e4e2', bg: 'rgba(229,228,226,0.18)', border: 'rgba(229,228,226,0.55)', label: 'Trofeo de platino' }
  };
  const TIER_HEADERS = {
    bronze: { label: '🥉 Bronce', color: TIER_COLORS.bronze.color },
    silver: { label: '🥈 Plata', color: TIER_COLORS.silver.color },
    gold: { label: '🥇 Oro', color: TIER_COLORS.gold.color },
    platinum: { label: '💎 Platino', color: TIER_COLORS.platinum.color }
  };

  // threshold: número fijo, o 'todas' = todo lo que exista (y esté disponible) en ese momento
  const TROPHIES = [
    { key: 'sobre', tier: 'bronze', icon: '✉️', title: 'Primer paso', desc: 'Abriste el sobre por primera vez', type: 'flag' },
    { key: 'cancion1', tier: 'bronze', icon: '🎵', title: 'Primera nota', desc: 'Escuchaste tu primera canción', type: 'count', set: 'songs', threshold: 1 },
    { key: 'cartita1', tier: 'bronze', icon: '💌', title: 'Primera cartita', desc: 'Leíste tu primera cartita', type: 'count', set: 'letters', threshold: 1 },
    { key: 'vale1', tier: 'bronze', icon: '🎟️', title: 'Primer vale', desc: 'Reclamaste tu primer vale', type: 'count', set: 'vales', threshold: 1 },
    { key: 'corazon', tier: 'bronze', icon: '💗', title: 'Corazón curioso', desc: 'Tocaste el disco para ponerlo a sonar', type: 'flag' },
    { key: 'volumen', tier: 'bronze', icon: '🔊', title: 'A tu volumen', desc: 'Ajustaste el control de volumen', type: 'flag' },
    { key: 'cambio_cancion', tier: 'bronze', icon: '⏭️', title: 'Siguiente canción', desc: 'Usaste los botones de siguiente o anterior', type: 'flag' },
    { key: 'scroll_letra', tier: 'bronze', icon: '📜', title: 'Un vistazo a la letra', desc: 'Te desplazaste manualmente por la letra de una canción', type: 'flag' },
    { key: 'razon', tier: 'bronze', icon: '💞', title: 'Una razón de más', desc: 'Tocaste «Una razón para amarte»', type: 'flag' },
    { key: 'cancion_hoy', tier: 'bronze', icon: '✦', title: 'La canción de hoy', desc: 'Pusiste la canción que te tocaba hoy', type: 'flag' },

    { key: 'cancion10', tier: 'silver', icon: '🎧', title: 'Melómana', desc: 'Escuchaste 10 canciones', type: 'count', set: 'songs', threshold: 10 },
    { key: 'cartita9', tier: 'silver', icon: '📖', title: 'Coleccionista de cartas', desc: 'Leíste 9 cartitas', type: 'count', set: 'letters', threshold: 9 },
    { key: 'vale6', tier: 'silver', icon: '🎁', title: 'A mitad del tesoro', desc: 'Reclamaste 6 vales', type: 'count', set: 'vales', threshold: 6 },
    { key: 'shuffle', tier: 'silver', icon: '🔀', title: 'Al azar', desc: 'Activaste el modo aleatorio', type: 'flag' },
    { key: 'noche', tier: 'silver', icon: '🌙', title: 'Visita nocturna', desc: 'Entraste a la página de madrugada', type: 'flag' },
    { key: 'cancion_completa', tier: 'silver', icon: '🔁', title: 'La escuchaste completa', desc: 'Dejaste sonar una canción hasta el final', type: 'flag' },
    { key: 'pwa', tier: 'silver', icon: '📲', title: 'Ya somos casa', desc: 'Instalaste la página como app', type: 'flag' },
    { key: 'favoritas', tier: 'silver', icon: '❤️', title: 'Corazón elegido', desc: 'Marcaste 3 canciones como favoritas', type: 'count', set: 'favs', threshold: 3 },
    { key: 'dormir', tier: 'silver', icon: '😴', title: 'Dulces sueños', desc: 'Programaste el temporizador para dormir con música', type: 'flag' },

    // Las llaves (cancion20, cartita18, vale12) se conservan para no perder lo ya ganado
    { key: 'cancion20', tier: 'gold', icon: '🎶', title: 'Nuestra playlist completa', desc: 'Escuchaste todas las canciones', type: 'count', set: 'songs', threshold: 'todas' },
    { key: 'cartita18', tier: 'gold', icon: '💗', title: 'Todo mi corazón', desc: 'Leíste todas las cartitas', type: 'count', set: 'letters', threshold: 'todas' },
    { key: 'vale12', tier: 'gold', icon: '🏆', title: 'Tesoro completo', desc: 'Reclamaste todos los vales', type: 'count', set: 'vales', threshold: 'todas' },
    { key: 'fecha', tier: 'gold', icon: '🎉', title: 'Fiel visitante', desc: 'Entraste un día de fecha especial nuestra', type: 'flag' },
    { key: 'descarga', tier: 'gold', icon: '📥', title: 'Recuerdo guardado', desc: 'Descargaste una cartita como imagen', type: 'flag' },
    { key: 'emergencia', tier: 'gold', icon: '🆘', title: 'Refugio seguro', desc: 'Abriste el mensaje de emergencia', type: 'flag' },
    { key: 'sugerencia', tier: 'gold', icon: '🎤', title: 'DJ por un día', desc: 'Nos sugeriste una canción por WhatsApp', type: 'flag' },
    { key: 'prometida', tier: 'gold', icon: '💍', title: 'Mi prometida', desc: 'Leíste la primera carta de tu prometido', type: 'flag' },
    { key: 'reaccion', tier: 'bronze', icon: '🥹', title: 'Corazón sincero', desc: 'Reaccionaste a una cartita', type: 'flag' },
    { key: 'deseo', tier: 'silver', icon: '🌠', title: 'Pedidora de deseos', desc: 'Atrapaste una estrella fugaz y pediste un deseo', type: 'flag' },
    { key: 'resumen', tier: 'bronze', icon: '🎁', title: 'Mi año contigo', desc: 'Viste tu resumen del año hasta el final', type: 'flag' },
    { key: 'buzon', tier: 'bronze', icon: '📮', title: 'Mensaje en una botella', desc: 'Le escribiste a Joshua desde el buzón', type: 'flag' },
    { key: 'ruleta', tier: 'bronze', icon: '🎡', title: 'Aventura sorteada', desc: 'Dejaste que la ruleta decidiera nuestra cita', type: 'flag' },
    { key: 'baraja', tier: 'bronze', icon: '🃏', title: 'Conversación sin prisa', desc: 'Voltearon 5 cartas de la baraja para conversar', type: 'flag' },
    { key: 'razones_todas', tier: 'gold', icon: '💘', title: 'Todas mis razones', desc: 'Descubriste todas las razones para amarte', type: 'count', set: 'reasons', threshold: 'todas' }
  ];
  const PLATINUM = { key: 'platino', tier: 'platinum', icon: '💎', title: 'Nuestro universo completo',
    get desc() { return `Desbloqueaste los ${TROPHIES.length} trofeos anteriores`; } };

  // ---------- guardado ----------
  const getSet = (storeKey) => Z.store.get(storeKey, []);
  const addToSet = (storeKey, value) => {
    const arr = getSet(storeKey);
    if (!arr.includes(value)) { arr.push(value); Z.store.set(storeKey, arr); }
  };

  function totalFor(setName) {
    if (setName === 'songs') return (window.ZULY_SONGS || []).length;
    if (setName === 'vales') return Z.vales ? Z.vales.availableCount() : (window.ZULY_VALES || []).length;   // vales ya abiertos por fecha
    if (setName === 'reasons') return (window.ZULY_RAZONES || []).length;
    return Z.letters ? Z.letters.availableCount() : (window.ZULY_LETTERS || []).length; // cartitas ya abiertas por fecha
  }
  const keyFor = (setName) => Z.KEYS[setName];

  // ---------- acciones públicas ----------
  function unlockFlag(key) {
    const flags = getSet(Z.KEYS.flags);
    if (!flags.includes(key)) { flags.push(key); Z.store.set(Z.KEYS.flags, flags); }
    refresh();
  }
  function markSong(file) { addToSet(Z.KEYS.songs, file); refresh(); }
  function markLetter(n) { addToSet(Z.KEYS.letters, n); refresh(); }

  // Antes se guardaba el número de la canción; ahora su archivo (así se puede reordenar la lista).
  function migrateSongs() {
    const songs = window.ZULY_SONGS || [];
    const arr = getSet(Z.KEYS.songs);
    if (!arr.some((v) => typeof v === 'number')) return;
    const migrated = [...new Set(arr.map((v) => (typeof v === 'number' ? (songs[v] && songs[v].file) : v)).filter(Boolean))];
    Z.store.set(Z.KEYS.songs, migrated);
  }

  // ---------- cola de avisos ----------
  const queue = [];
  let showing = false;
  function enqueue(t) { queue.push(t); next(); }
  function next() {
    if (showing || !queue.length) return;
    showing = true;
    showBanner(queue.shift(), () => { showing = false; next(); });
  }
  function showBanner(trophy, onDone) {
    const banner = Z.$('achievement-banner');
    if (!banner) { onDone(); return; }
    const info = TIER_COLORS[trophy.tier];
    Z.$('achievement-banner-icon').textContent = trophy.icon;
    const tierEl = Z.$('achievement-banner-tier');
    tierEl.textContent = info.label; tierEl.style.color = info.color;
    Z.$('achievement-banner-title').textContent = trophy.title;
    Z.$('achievement-banner-text').textContent = trophy.desc;
    banner.style.borderColor = info.border;
    banner.classList.remove('hidden');
    requestAnimationFrame(() => banner.classList.add('show'));
    Z.fx.rain(4000);
    Z.vibrate([30, 40, 30]);
    if (Z.sound) Z.sound.ding();
    let closed = false;
    const close = () => {
      if (closed) return; closed = true;
      banner.classList.remove('show');
      setTimeout(() => { banner.classList.add('hidden'); onDone(); }, 500);
    };
    Z.$('btn-close-achievement').addEventListener('click', close, { once: true });
    setTimeout(close, 7500);
  }

  // ---------- revisar qué se desbloqueó ----------
  function check() {
    const unlocked = Z.store.get(Z.KEYS.trophies, []);
    const flags = getSet(Z.KEYS.flags);
    const fresh = [];
    TROPHIES.forEach((t) => {
      if (unlocked.includes(t.key)) return;
      let done;
      if (t.type === 'flag') done = flags.includes(t.key);
      else {
        const need = t.threshold === 'todas' ? Math.max(1, totalFor(t.set)) : t.threshold;
        done = getSet(keyFor(t.set)).length >= need;
      }
      if (done) { unlocked.push(t.key); fresh.push(t); }
    });
    if (fresh.length) { Z.store.set(Z.KEYS.trophies, unlocked); fresh.forEach(enqueue); }
    if (TROPHIES.every((t) => unlocked.includes(t.key)) && !unlocked.includes(PLATINUM.key)) {
      unlocked.push(PLATINUM.key);
      Z.store.set(Z.KEYS.trophies, unlocked);
      enqueue(PLATINUM);
    }
  }

  // ---------- dibujar la sala ----------
  function render() {
    const list = Z.$('trophies-list');
    const progress = Z.$('trophies-progress');
    if (!list) return;
    const unlocked = Z.store.get(Z.KEYS.trophies, []);
    const all = [...TROPHIES, PLATINUM];
    if (progress) progress.textContent = `${all.filter((t) => unlocked.includes(t.key)).length} / ${all.length} trofeos`;

    list.innerHTML = '';
    ['bronze', 'silver', 'gold', 'platinum'].forEach((tierKey) => {
      const inTier = all.filter((t) => t.tier === tierKey);
      if (!inTier.length) return;
      const head = document.createElement('div');
      head.className = 'tier-head flex items-center justify-between px-1 pt-2 pb-1 first:pt-0';
      head.innerHTML = `
        <span class="text-[11px] font-bold uppercase tracking-widest" style="color:${TIER_HEADERS[tierKey].color}">${TIER_HEADERS[tierKey].label}</span>
        <span class="text-[10px] font-mono" style="color:rgba(255,255,255,0.4)">${inTier.filter((t) => unlocked.includes(t.key)).length}/${inTier.length}</span>`;
      list.appendChild(head);

      inTier.forEach((t) => {
        const on = unlocked.includes(t.key);
        const info = TIER_COLORS[t.tier];
        const row = document.createElement('div');
        row.className = 'flex items-center gap-3 w-full px-3 py-2.5 rounded-2xl border transition-all';
        row.style.background = on ? info.bg : 'rgba(255,255,255,0.03)';
        row.style.borderColor = on ? info.border : 'rgba(255,255,255,0.08)';
        row.style.opacity = on ? '1' : '0.6';
        row.innerHTML = `
          <span class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg" style="background:${on ? info.bg : 'rgba(255,255,255,0.05)'};border:1px solid ${on ? info.border : 'rgba(255,255,255,0.1)'}">${on ? t.icon : '🔒'}</span>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-bold leading-tight" style="color:${on ? '#fff' : 'rgba(255,255,255,0.45)'}">${Z.esc(t.title)}</p>
            <p class="text-[10px] leading-snug" style="color:${on ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.3)'}">${Z.esc(t.desc)}</p>
          </div>
          ${on ? `<span class="flex-shrink-0 text-sm" style="color:${info.color}">✓</span>` : ''}`;
        list.appendChild(row);
      });
    });
  }

  function refresh() { check(); render(); Z.changed(); }

  function summary() {
    const unlocked = Z.store.get(Z.KEYS.trophies, []);
    return { done: [...TROPHIES, PLATINUM].filter((t) => unlocked.includes(t.key)).length, total: TROPHIES.length + 1 };
  }

  // Trofeos que se detectan solos al abrir la página
  function passive() {
    const h = new Date().getHours();
    if (h >= 0 && h < 5) unlockFlag('noche');
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) unlockFlag('pwa');
  }

  Z.trophies = { unlockFlag, markSong, markLetter, refresh, render, check, summary, migrateSongs, passive };
})(window.Z);

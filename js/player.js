/* Reproductor: disco de vinilo, lista, karaoke de letras, aleatorio, atajos de teclado
   y controles en la pantalla de bloqueo del celular. Las canciones salen de data/songs.js */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const AUDIO_DIR = cfg.carpetaAudio === undefined ? 'audio/' : cfg.carpetaAudio;
  const PALETTE = ['#ff4f81', '#c2185b', '#ff8577', '#e8b4b8', '#ffaecb', '#f472b6', '#e0326b', '#ffd7a8', '#c084fc', '#ff8fb3'];
  const ORIGINAL_TITLE = document.title;

  const tracks = (window.ZULY_SONGS || []).map((s, i) => ({
    id: s.file.replace(/\.[^.]+$/, ''),           // el nombre del mp3 sin ".mp3" (también nombra el archivo de su letra)
    file: s.file,
    src: encodeURI(AUDIO_DIR + s.file),
    title: s.title, artist: s.artist,
    emoji: s.emoji || '💗',
    color1: s.color || PALETTE[i % PALETTE.length],
    color2: s.color2 || '#2a0714',
    nota: s.nota || '',
    lyrics: null                                   // se descarga la primera vez que suena
  }));

  let currentTrackIndex = 0;
  let lyricsData = [];
  let isSeeking = false, isLoopRunning = false, activeLineIndex = -1;
  let isShuffleOn = false, shuffleQueue = [], shuffleHistory = [];

  const audio = Z.$('audio-track');
  const el = {
    play: Z.$('btn-play-pause'), playIcon: Z.$('play-icon'), pauseIcon: Z.$('pause-icon'),
    progress: Z.$('progress-bar'), tCur: Z.$('time-current'), tTot: Z.$('time-total'),
    volume: Z.$('volume-bar'), mute: Z.$('btn-mute'), volIcon: Z.$('volume-icon'), muteIcon: Z.$('mute-icon'),
    disc: Z.$('vinyl-disc'), center: Z.$('vinyl-center'), emoji: Z.$('vinyl-emoji'), needle: Z.$('needle-arm'), aura: Z.$('vinyl-aura'),
    lyrics: Z.$('lyrics-window'), lyricsBox: Z.$('lyrics-scroll-box'), list: Z.$('playlist-container'),
    prev: Z.$('btn-rewind'), next: Z.$('btn-forward'), shuffle: Z.$('btn-shuffle'),
    status: Z.$('audio-status'), title: Z.$('track-title'), artist: Z.$('track-artist'), nota: Z.$('track-note')
  };
  audio.volume = 0.8;

  const showStatus = (msg) => { el.status.textContent = msg; el.status.classList.remove('hidden'); };
  const hideStatus = () => el.status.classList.add('hidden');
  audio.addEventListener('error', () => {
    const t = tracks[currentTrackIndex];
    if (t) showStatus(`No se encontró el audio "${t.file}". Revisa que esté en la carpeta "${AUDIO_DIR || 'principal'}" con ese nombre exacto.`);
  });

  // ---------- letras (se descargan solo cuando hacen falta) ----------
  async function ensureLyrics(track) {
    if (track.lyrics) return track.lyrics;
    let lines = [];
    try {
      const r = await fetch(`data/lyrics/${encodeURIComponent(track.id)}.json`);
      if (r.ok) lines = await r.json();
    } catch (e) { /* sin letra todavía */ }
    if (!Array.isArray(lines)) lines = [];
    track.lyrics = lines
      .filter((l) => l && typeof l.start === 'number' && l.text)
      .map((l, i, arr) => ({ ...l, end: typeof l.end === 'number' ? l.end : (arr[i + 1] ? arr[i + 1].start : l.start + 4) }));
    return track.lyrics;
  }

  // ---------- cargar canción ----------
  function loadTrack(index, autoplay = false) {
    currentTrackIndex = index;
    const track = tracks[index];
    Z.trophies.markSong(track.file);

    audio.pause();
    audio.currentTime = 0;
    audio.src = track.src;
    audio.load();

    el.title.textContent = track.title;
    el.artist.textContent = track.artist;
    el.nota.textContent = track.nota;
    el.nota.classList.toggle('hidden', !track.nota);
    el.emoji.textContent = track.emoji;
    el.disc.style.background = `radial-gradient(circle, ${track.color1} 0%, ${track.color2} 100%)`;
    el.center.style.background = `linear-gradient(to top right, ${track.color1}, ${track.color2})`;
    el.progress.value = 0;
    el.tCur.textContent = '0:00';
    el.tTot.textContent = '0:00';
    hideStatus();
    updateMediaSession(track);

    lyricsData = [];
    activeLineIndex = -1;
    initKaraoke(true);
    ensureLyrics(track).then((lines) => {
      if (currentTrackIndex !== index) return;     // ya cambió de canción
      lyricsData = lines;
      activeLineIndex = -1;
      initKaraoke();
      updateKaraoke(audio.currentTime);
    });

    updatePlaylistUI(true);
    autoplay ? play() : pause();
  }

  // ---------- lista ----------
  function renderPlaylist() {
    el.list.innerHTML = '';
    tracks.forEach((track, index) => {
      const item = document.createElement('div');
      item.className = 'playlist-item flex items-center justify-between p-2 pl-3 rounded-xl cursor-pointer hover:bg-white/10 active:scale-[0.98] transition-all duration-300 border border-transparent fade-up';
      item.style.animationDelay = `${Math.min(index, 14) * 0.06}s`;
      item.style.borderLeft = `3px solid ${track.color1}`;
      item.id = `playlist-item-${index}`;
      item.tabIndex = 0;
      item.setAttribute('role', 'button');
      item.innerHTML = `
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="text-xs font-bold select-none w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full" style="color:${track.color1};background:${track.color1}26">${index + 1}</span>
          <span class="text-base leading-none select-none flex-shrink-0">${track.emoji}</span>
          <div class="text-left min-w-0">
            <p class="text-xs font-bold text-white tracking-wide truncate">${Z.esc(track.title)}</p>
            <p class="text-[9px] text-white/50 truncate">${Z.esc(track.artist)}</p>
          </div>
        </div>
        <div id="eq-${index}" class="hidden flex items-end gap-[2px] h-4 pr-1 flex-shrink-0">
          <div class="w-[2.5px] h-1.5 rounded-full eq-bar-1" style="background:var(--rosa-fuchsia)"></div>
          <div class="w-[2.5px] h-3 rounded-full eq-bar-2" style="background:var(--rosa-soft)"></div>
          <div class="w-[2.5px] h-2.5 rounded-full eq-bar-3" style="background:var(--rosa-fuchsia)"></div>
        </div>`;
      const activate = () => {
        if (currentTrackIndex !== index) { loadTrack(index, true); Z.fx.burstAt(item); }
        else audio.paused ? play() : pause();
      };
      item.addEventListener('click', activate);
      item.addEventListener('keydown', (e) => { if (e.key === 'Enter') activate(); });
      el.list.appendChild(item);
    });
    const n = tracks.length;
    const chip = Z.$('songs-chip'), count = Z.$('songs-count');
    if (chip) chip.textContent = `Nuestras ${n} canciones`;
    if (count) count.textContent = n;
  }

  function updatePlaylistUI(scroll) {
    tracks.forEach((_, index) => {
      const item = Z.$(`playlist-item-${index}`);
      const eq = Z.$(`eq-${index}`);
      if (!item) return;
      if (index === currentTrackIndex) {
        item.style.background = 'rgba(255,79,129,0.15)';
        item.style.boxShadow = '0 0 15px rgba(255,79,129,0.2), inset 0 0 0 1px rgba(255,79,129,0.3)';
        if (eq && !audio.paused) eq.classList.remove('hidden');
        if (scroll && Z.isDesktop()) scrollInside(item.closest('.pl'), item);
      } else {
        item.style.background = '';
        item.style.boxShadow = '';
        if (eq) eq.classList.add('hidden');
      }
    });
  }

  // Mueve SOLO la caja indicada (nunca la página entera)
  function scrollInside(box, node) {
    if (!box || !node) return;
    const b = box.getBoundingClientRect(), n = node.getBoundingClientRect();
    if (!b.height) return;
    box.scrollTo({ top: box.scrollTop + (n.top - b.top) - box.clientHeight / 2 + n.height / 2, behavior: 'smooth' });
  }

  // ---------- reproducir / pausar ----------
  function startLoop() { if (!isLoopRunning) { isLoopRunning = true; tick(); } }
  function stopLoop() { isLoopRunning = false; }
  function tick() { if (!isLoopRunning) return; updateKaraoke(audio.currentTime); requestAnimationFrame(tick); }

  function play() {
    audio.play().then(() => {
      hideStatus();
      el.playIcon.classList.add('hidden'); el.pauseIcon.classList.remove('hidden');
      el.disc.classList.remove('paused-spin');
      el.needle.style.transform = 'rotate(15deg)';
      el.aura.classList.remove('scale-95'); el.aura.classList.add('scale-105', 'opacity-100');
      document.title = `♪ ${tracks[currentTrackIndex].title} · Zuleyka 💗`;
      if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'playing';
      startLoop();
      updatePlaylistUI();
    }).catch((e) => {
      if (e && e.name === 'AbortError') return;   // se pausó o cambió de canción a mitad de camino: es normal
      if (audio.error) return;                    // el mensaje de "no se encontró" ya se muestra
      showStatus('Toca ▶ para escuchar (el navegador bloqueó la reproducción automática).');
    });
  }
  function pause() {
    audio.pause();
    el.playIcon.classList.remove('hidden'); el.pauseIcon.classList.add('hidden');
    el.disc.classList.add('paused-spin');
    el.needle.style.transform = 'rotate(-20deg)';
    el.aura.classList.remove('scale-105', 'opacity-100'); el.aura.classList.add('scale-95');
    document.title = ORIGINAL_TITLE;
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = 'paused';
    stopLoop();
    updatePlaylistUI();
  }
  const toggle = () => (audio.paused ? play() : pause());

  // ---------- aleatorio / siguiente / anterior ----------
  const shuffleArray = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const buildQueue = (exclude) => shuffleArray(tracks.map((_, i) => i).filter((i) => i !== exclude));

  function toggleShuffle() {
    isShuffleOn = !isShuffleOn;
    if (isShuffleOn) {
      shuffleQueue = buildQueue(currentTrackIndex);
      shuffleHistory = [currentTrackIndex];
      el.shuffle.style.color = 'var(--rosa-fuchsia)';
      el.shuffle.style.background = 'rgba(255,79,129,0.18)';
      Z.trophies.unlockFlag('shuffle');
      Z.toast('Modo aleatorio activado 🔀');
    } else {
      shuffleQueue = []; shuffleHistory = [];
      el.shuffle.style.color = ''; el.shuffle.style.background = '';
    }
  }
  function getNextIndex() {
    if (isShuffleOn) {
      if (!shuffleQueue.length) shuffleQueue = buildQueue(currentTrackIndex);
      shuffleHistory.push(currentTrackIndex);
      return shuffleQueue.shift();
    }
    return (currentTrackIndex + 1) % tracks.length;
  }
  function getPrevIndex() {
    if (isShuffleOn) return shuffleHistory.length ? shuffleHistory.pop() : buildQueue(currentTrackIndex)[0];
    return (currentTrackIndex - 1 + tracks.length) % tracks.length;
  }
  const goNext = () => { loadTrack(getNextIndex(), true); Z.trophies.unlockFlag('cambio_cancion'); };
  const goPrev = () => { loadTrack(getPrevIndex(), true); Z.trophies.unlockFlag('cambio_cancion'); };

  // ---------- volumen ----------
  const mute = () => { audio.muted = true; el.volIcon.classList.add('hidden'); el.muteIcon.classList.remove('hidden'); };
  const unmute = () => { audio.muted = false; el.volIcon.classList.remove('hidden'); el.muteIcon.classList.add('hidden'); };

  // ---------- karaoke ----------
  function initKaraoke(loading = false) {
    el.lyrics.innerHTML = '';
    lyricsUserScrolling = false;
    clearTimeout(lyricsUserScrollTimer);
    if (el.lyricsBox) el.lyricsBox.scrollTop = 0;
    if (!lyricsData.length) {
      el.lyrics.innerHTML = loading ? '' : `<p class="text-center text-white/40 text-sm italic px-8 leading-relaxed">
        La letra de esta canción está por llegar...<br>pronto la sincronizamos juntos 💗</p>`;
      return;
    }
    padLyrics();
    lyricsData.forEach((line, index) => {
      const div = document.createElement('div');
      div.id = `lyric-${index}`;
      div.className = 'lyric-line cursor-pointer text-center py-4 px-4 rounded-2xl border border-transparent hover:bg-white/5 active:scale-[0.99] transition-all duration-300';
      const tr = line.translation ? `<p class="lyric-trans text-xs sm:text-sm font-normal italic mt-1"><span class="paint-text-sub" id="kr-t-${index}">${Z.esc(line.translation)}</span></p>` : '';
      div.innerHTML = `<p class="lyric-text text-lg sm:text-2xl font-bold"><span class="paint-text" id="kr-${index}">${Z.esc(line.text)}</span></p>${tr}`;
      div.addEventListener('click', () => { audio.currentTime = line.start; play(); Z.fx.burstAt(div); });
      el.lyrics.appendChild(div);
    });
  }

  // Espacio arriba y abajo para que hasta la primera y la última línea puedan quedar al centro
  function padLyrics() {
    const h = el.lyricsBox.clientHeight;
    if (!h) return;
    const pad = Math.max(40, Math.round(h / 2 - 36)) + 'px';
    el.lyrics.style.paddingTop = pad;
    el.lyrics.style.paddingBottom = pad;
  }
  window.addEventListener('resize', padLyrics);

  // La letra se mueve SOLO dentro de su caja, y se detiene mientras la tocas / desplazas tú
  let lyricsUserScrolling = false, lyricsUserScrollTimer = null;
  ['touchstart', 'wheel', 'mousedown'].forEach((evt) => {
    el.lyricsBox.addEventListener(evt, () => {
      lyricsUserScrolling = true;
      clearTimeout(lyricsUserScrollTimer);
      lyricsUserScrollTimer = setTimeout(() => { lyricsUserScrolling = false; }, 4500);
      Z.trophies.unlockFlag('scroll_letra');
    }, { passive: true });
  });
  function scrollLyricIntoView(node) {
    if (!node || lyricsUserScrolling) return;
    scrollInside(el.lyricsBox, node);
  }

  function setPaint(index, value) {
    const a = Z.$(`kr-${index}`); if (a) a.style.setProperty('--paint-progress', value);
    const b = Z.$(`kr-t-${index}`); if (b) b.style.setProperty('--paint-progress-sub', value);
  }
  function updateKaraoke(t) {
    if (!lyricsData.length) return;
    let cur = -1;
    for (let i = 0; i < lyricsData.length; i++) {
      if (t >= lyricsData[i].start && (i === lyricsData.length - 1 || t < lyricsData[i + 1].start)) { cur = i; break; }
    }
    if (cur === -1) return;
    if (cur !== activeLineIndex) {
      if (activeLineIndex !== -1) {
        const prev = Z.$(`lyric-${activeLineIndex}`);
        if (prev) { prev.classList.remove('active'); setPaint(activeLineIndex, '100%'); }
      }
      activeLineIndex = cur;
      const node = Z.$(`lyric-${cur}`);
      if (node) { node.classList.add('active'); scrollLyricIntoView(node); Z.fx.fromVinyl(); }
    }
    const line = lyricsData[cur];
    const dur = line.end - line.start;
    const pct = dur > 0 ? Math.max(0, Math.min(100, ((t - line.start) / dur) * 100)) : 0;
    setPaint(cur, `${pct}%`);
    for (let i = 0; i < cur; i++) setPaint(i, '100%');
    for (let i = cur + 1; i < lyricsData.length; i++) setPaint(i, '0%');
  }

  // ---------- pantalla de bloqueo / audífonos / teclas multimedia ----------
  function updateMediaSession(track) {
    if (!('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title, artist: track.artist, album: 'Mi Universo, Zuly',
      artwork: [{ src: new URL('icons/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }]
    });
  }
  function bindMediaKeys() {
    if (!('mediaSession' in navigator)) return;
    const set = (a, fn) => { try { navigator.mediaSession.setActionHandler(a, fn); } catch (e) { /* no soportado */ } };
    set('play', play); set('pause', pause);
    set('previoustrack', goPrev); set('nexttrack', goNext);
    set('seekbackward', () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
    set('seekforward', () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); });
    set('seekto', (d) => { if (d.seekTime != null) audio.currentTime = d.seekTime; });
  }

  // ---------- atajos de teclado (PC) ----------
  function bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (Z.$('player-screen').classList.contains('hidden')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (Z.letters.isOpen() || !Z.$('editor-panel').classList.contains('hidden')) return;
      const t = e.target, tag = t && t.tagName;
      if (tag === 'TEXTAREA' || tag === 'SELECT' || (tag === 'INPUT' && t.type !== 'range')) return;
      switch (e.key) {
        case ' ': if (tag === 'BUTTON' || tag === 'A') return; e.preventDefault(); toggle(); break;
        case 'ArrowRight': if (tag === 'INPUT') return; audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5); break;
        case 'ArrowLeft': if (tag === 'INPUT') return; audio.currentTime = Math.max(0, audio.currentTime - 5); break;
        case 'n': case 'N': goNext(); break;
        case 'p': case 'P': goPrev(); break;
        case 'm': case 'M': audio.muted ? unmute() : mute(); break;
        case 's': case 'S': toggleShuffle(); break;
        default: return;
      }
    });
  }

  // ---------- conexiones ----------
  function init() {
    el.play.addEventListener('click', toggle);
    el.disc.addEventListener('click', () => { toggle(); Z.trophies.unlockFlag('corazon'); });
    el.shuffle.addEventListener('click', toggleShuffle);
    el.prev.addEventListener('click', goPrev);
    el.next.addEventListener('click', goNext);
    el.mute.addEventListener('click', () => (audio.muted ? unmute() : mute()));
    el.volume.addEventListener('input', () => {
      audio.volume = el.volume.value / 100;
      audio.volume === 0 ? mute() : unmute();
      Z.trophies.unlockFlag('volumen');
    });
    audio.addEventListener('ended', () => { Z.trophies.unlockFlag('cancion_completa'); loadTrack(getNextIndex(), true); });
    audio.addEventListener('timeupdate', () => {
      if (!isSeeking) el.progress.value = (audio.currentTime / audio.duration) * 100 || 0;
      el.tCur.textContent = Z.formatTime(audio.currentTime);
      if (audio.duration) el.tTot.textContent = Z.formatTime(audio.duration);
    });
    el.progress.addEventListener('input', () => { isSeeking = true; });
    el.progress.addEventListener('change', () => {
      const t = (el.progress.value / 100) * audio.duration;
      audio.currentTime = t; isSeeking = false; updateKaraoke(t);
    });
    bindMediaKeys();
    bindKeyboard();
    renderPlaylist();
  }

  // Letra de prueba desde el editor (sin guardar)
  function previewLyrics(lines) { lyricsData = lines; activeLineIndex = -1; initKaraoke(); }

  Z.player = {
    init, audio, tracks,
    start() { loadTrack(0, true); },
    loadTrack, play, pause, toggle, previewLyrics,
    current: () => tracks[currentTrackIndex],
    currentIndex: () => currentTrackIndex
  };
})(window.Z);

/* Tu resumen del año (tipo «Wrapped»): historias a pantalla completa, se avanza tocando.
   Cuenta: canciones (reproducciones y minutos), cartitas, reacciones, deseos, vales, trofeos y días de visita.
   Las reproducciones se guardan en el celular (zuly_plays); no toca el audio. */
(function (Z) {
  const cfg = window.ZULY_CONFIG || {};
  const W = () => window.ZULY_WRAPPED || {};
  const PLAYS = 'zuly_plays', DAYS = 'zuly_dias_visita', SINCE = 'zuly_resumen_desde', SEEN = 'zuly_resumen_visto';
  const DEMO = /[?&]resumen=demo/.test(location.search);
  const songs = () => window.ZULY_SONGS || [];

  // ---------- conteo ----------
  let plays = {};            // file -> {n: veces, s: segundos}
  let audio = null, lastT = null, lastFile = null, acc = 0, counted = false, dirty = 0;

  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function flush() { if (dirty) { Z.store.set(PLAYS, plays); dirty = 0; } }

  function resetTrack() { acc = 0; counted = false; lastT = null; }
  function onTime() {
    if (!audio || audio.paused) { lastT = null; return; }
    const t = audio.currentTime || 0;
    const cur = Z.player && Z.player.current && Z.player.current();
    const file = cur && cur.file;
    if (!file) return;
    if (file !== lastFile) { flush(); lastFile = file; resetTrack(); }
    if (lastT != null) {
      const dt = t - lastT;
      if (dt < -5 && t < 3) { acc = 0; counted = false; }          // volvió a empezar la canción
      else if (dt > 0 && dt < 2) {
        const e = plays[file] || (plays[file] = { n: 0, s: 0 });
        e.s += dt; dirty += dt; acc += dt;
        if (!counted && acc >= 30) { e.n += 1; counted = true; dirty += 5; }
      }
    }
    lastT = t;
    if (dirty >= 5) flush();
  }

  function trackVisit() {
    const days = Z.store.get(DAYS, []);
    const k = dayKey();
    if (!days.includes(k)) { days.push(k); Z.store.set(DAYS, days); }
    if (!Z.store.get(SINCE, null)) Z.store.set(SINCE, k);
  }

  // ---------- datos del resumen ----------
  function stats() {
    if (DEMO) {
      const s = songs();
      return { demo: true, top: s.slice(0, 3).map((x, i) => ({ song: x, n: [14, 9, 6][i], s: [3300, 2100, 1500][i] })),
        minutos: 427, distintas: Math.min(s.length, 18), totalSongs: s.length, favs: s.slice(0, 2),
        cartas: 30, totalCartas: (window.ZULY_LETTERS || []).length, emoji: '🥹', emojiN: 11, reacciones: 19,
        deseos: 7, vales: 9, totalVales: (window.ZULY_VALES || []).length, dias: 21, trofeos: { done: 25, total: 32 }, since: '2026-12-01' };
    }
    const all = songs();
    const rows = Object.keys(plays).map((f) => ({ song: all.find((x) => x.file === f), n: plays[f].n || 0, s: plays[f].s || 0 }))
      .filter((r) => r.song && (r.n > 0 || r.s >= 30))
      .sort((a, b) => (b.n - a.n) || (b.s - a.s));
    const secs = Object.values(plays).reduce((t, e) => t + (e.s || 0), 0);
    const reac = Z.store.get('zuly_reacciones', {});
    const cnt = {};
    Object.values(reac).forEach((e) => { cnt[e] = (cnt[e] || 0) + 1; });
    const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const favNames = Z.store.get(Z.KEYS.favs, []);
    return {
      top: rows.slice(0, 3), minutos: Math.round(secs / 60),
      distintas: Z.store.get(Z.KEYS.songs, []).length, totalSongs: all.length,
      favs: favNames.map((f) => all.find((x) => x.file === f)).filter(Boolean),
      cartas: Z.store.get(Z.KEYS.letters, []).length, totalCartas: (window.ZULY_LETTERS || []).length,
      emoji: best || '', emojiN: best ? cnt[best] : 0, reacciones: Object.keys(reac).length,
      deseos: Z.store.get('zuly_deseos_pedidos', 0), vales: Z.store.get(Z.KEYS.vales, []).length,
      totalVales: (window.ZULY_VALES || []).length, dias: Z.store.get(DAYS, []).length,
      trofeos: Z.trophies && Z.trophies.summary ? Z.trophies.summary() : { done: 0, total: 0 }, since: Z.store.get(SINCE, '')
    };
  }

  // ---------- diapositivas ----------
  const plural = (n, a, b) => (n === 1 ? a : b);
  const NUM = (n) => `<span class="wr-num" data-n="${n}">${Z.reduceMotion ? n : 0}</span>`;

  function buildSlides(st) {
    const sl = [];
    const w = W();
    sl.push({ hue: 330, html: `<p class="wr-kicker">Para Mi Zuly</p><div class="wr-emoji">🎁</div><h2 class="wr-title">${Z.esc(w.titulo || 'Tu año en Mi Universo')}</h2><p class="wr-sub">Esto es lo que hiciste aquí.<br>Toca para seguir.</p>` });

    if (st.top.length) {
      sl.push({ hue: 280, html: `<p class="wr-kicker">Tu música</p><p class="wr-big">${NUM(st.minutos)}</p><p class="wr-label">${plural(st.minutos, 'minuto', 'minutos')} escuchando nuestras canciones</p><p class="wr-sub">y conociste ${NUM(st.distintas)} de ${st.totalSongs} canciones</p>` });
      const t = st.top[0];
      const rest = st.top.slice(1).map((r, i) => `<li><b>${i + 2}</b><span>${r.song.emoji || '🎵'} ${Z.esc(r.song.title)}<small>${Z.esc(r.song.artist || '')}</small></span></li>`).join('');
      sl.push({ hue: 335, color: t.song.color, html: `<p class="wr-kicker">Tu canción número 1</p><div class="wr-disc" style="--c:${t.song.color || '#ff4f81'};--c2:${t.song.color2 || '#2a0714'}"><span>${t.song.emoji || '🎵'}</span></div><h2 class="wr-title wr-song">${Z.esc(t.song.title)}</h2><p class="wr-sub">${Z.esc(t.song.artist || '')}</p><p class="wr-label">La pusiste ${NUM(Math.max(t.n, 1))} ${plural(t.n, 'vez', 'veces')}</p>${rest ? `<ol class="wr-top">${rest}</ol>` : ''}` });
    } else if (st.distintas) {
      sl.push({ hue: 280, html: `<p class="wr-kicker">Tu música</p><p class="wr-big">${NUM(st.distintas)}</p><p class="wr-label">de ${st.totalSongs} canciones ya son tuyas</p><p class="wr-sub">Desde ahora voy contando cuál es tu favorita…</p>` });
    }
    if (st.favs.length) {
      sl.push({ hue: 350, html: `<p class="wr-kicker">Las que guardaste en el corazón</p><div class="wr-emoji">❤️</div><ul class="wr-favs">${st.favs.slice(0, 5).map((s) => `<li>${s.emoji || '🎵'} ${Z.esc(s.title)}</li>`).join('')}</ul>` });
    }
    sl.push({ hue: 20, html: `<p class="wr-kicker">Tus cartitas</p><p class="wr-big">${NUM(st.cartas)}</p><p class="wr-label">${plural(st.cartas, 'cartita leída', 'cartitas leídas')} de ${st.totalCartas}</p><p class="wr-sub">${st.cartas >= st.totalCartas ? 'Las leíste todas. Cada una la escribí pensando en ti.' : 'Cada una la escribí pensando en ti.'}</p>` });
    if (st.emoji) {
      sl.push({ hue: 310, html: `<p class="wr-kicker">Tu reacción favorita</p><div class="wr-emoji wr-emoji-xl">${st.emoji}</div><p class="wr-label">La usaste ${NUM(st.emojiN)} ${plural(st.emojiN, 'vez', 'veces')}</p><p class="wr-sub">Reaccionaste a ${st.reacciones} ${plural(st.reacciones, 'cartita', 'cartitas')}</p>` });
    }
    if (st.deseos || st.vales) {
      const parts = [];
      if (st.deseos) parts.push(`<div class="wr-pair"><span class="wr-emoji">🌠</span><p class="wr-big wr-mid">${NUM(st.deseos)}</p><p class="wr-label">${plural(st.deseos, 'deseo pedido', 'deseos pedidos')} a las estrellas</p></div>`);
      if (st.vales) parts.push(`<div class="wr-pair"><span class="wr-emoji">🎟️</span><p class="wr-big wr-mid">${NUM(st.vales)}</p><p class="wr-label">${plural(st.vales, 'vale reclamado', 'vales reclamados')} de ${st.totalVales}</p></div>`);
      sl.push({ hue: 255, html: `<p class="wr-kicker">Tus deseos y tus vales</p><div class="wr-pairs">${parts.join('')}</div>` });
    }
    sl.push({ hue: 40, html: `<p class="wr-kicker">Tu constancia</p><p class="wr-big">${NUM(st.dias)}</p><p class="wr-label">${plural(st.dias, 'día', 'días')} que viniste a visitarme</p><p class="wr-sub">y ya tienes ${NUM(st.trofeos.done)} de ${st.trofeos.total} trofeos 🏆</p>` });

    const resumen = st.top.length ? `🎁 Mi resumen en Mi Universo: mi canción número 1 fue «${st.top[0].song.title}» 🎧, leí ${st.cartas} ${plural(st.cartas, 'cartita', 'cartitas')}${st.deseos ? ` y pedí ${st.deseos} ${plural(st.deseos, 'deseo', 'deseos')} 🌠` : ''}. Te amo 💍` : `🎁 Vi mi resumen en Mi Universo: leí ${st.cartas} ${plural(st.cartas, 'cartita', 'cartitas')}. Te amo 💍`;
    sl.push({ hue: 340, last: true, html: `<div class="wr-emoji">💍</div><p class="wr-msg">${Z.esc(w.mensaje || '')}</p><p class="wr-sign">${Z.esc(w.firma || '')}</p><a class="nr-send wr-send" href="https://wa.me/${cfg.whatsapp || ''}?text=${encodeURIComponent(resumen)}" target="_blank" rel="noopener">Enviarle mi resumen a Joshua 💬</a><button type="button" class="wr-close-big" data-wr-close>Cerrar</button>` });
    return sl;
  }

  // ---------- visor ----------
  let slides = [], idx = 0, built = false;
  const el = (id) => Z.$(id);

  function countUp(root) {
    root.querySelectorAll('.wr-num').forEach((n) => {
      const to = +n.dataset.n || 0;
      if (Z.reduceMotion || to <= 0) { n.textContent = to; return; }
      const t0 = performance.now(), dur = Math.min(1200, 400 + to * 6);
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function show(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    const s = slides[idx], stage = el('wr-stage');
    stage.className = 'wr-stage';
    stage.innerHTML = `<div class="wr-slide">${s.html}</div>`;
    el('wrapped-modal').style.setProperty('--h', s.hue);
    el('wr-prog').querySelectorAll('i').forEach((b, k) => b.classList.toggle('on', k <= idx));
    el('wr-hint').classList.toggle('hidden', !!s.last);
    countUp(stage);
    if (Z.sound && Z.sound.play) Z.sound.play('pop');
    if (s.last) { Z.trophies.unlockFlag('resumen'); Z.store.set(SEEN, dayKey()); refreshButton(); }
  }

  function open() {
    flush();
    const st = stats();
    slides = buildSlides(st);
    const prog = el('wr-prog');
    prog.innerHTML = slides.map(() => '<i></i>').join('');
    const m = el('wrapped-modal');
    m.classList.remove('hidden');
    requestAnimationFrame(() => { m.style.opacity = '1'; });
    document.body.classList.add('wr-open');
    show(0);
  }
  function close() {
    const m = el('wrapped-modal');
    if (!m || m.classList.contains('hidden')) return;
    m.style.opacity = '0';
    document.body.classList.remove('wr-open');
    setTimeout(() => m.classList.add('hidden'), 300);
  }

  function inRange() {
    const w = W(), d = new Date(), md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const a = w.novedadDesde || '12-15', b = w.novedadHasta || '01-15';
    return a <= b ? (md >= a && md <= b) : (md >= a || md <= b);
  }
  function refreshButton() {
    const b = el('btn-wrapped'); if (!b) return;
    const badge = b.querySelector('.wr-badge');
    const nuevo = (inRange() || DEMO) && Z.store.get(SEEN, '') === '';
    if (badge) badge.classList.toggle('hidden', !nuevo);
  }

  function init() {
    audio = el('audio-track');
    plays = Z.store.get(PLAYS, {});
    trackVisit();
    if (audio) {
      audio.addEventListener('timeupdate', onTime);
      audio.addEventListener('pause', () => { lastT = null; flush(); });
      audio.addEventListener('ended', () => { flush(); resetTrack(); });
      audio.addEventListener('loadstart', () => { lastT = null; });
    }
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

    const b = el('btn-wrapped'); if (b) b.addEventListener('click', open);
    const m = el('wrapped-modal');
    if (m) {
      m.addEventListener('click', (e) => {
        if (e.target.closest('[data-wr-close]')) return close();
        if (e.target.closest('a,button')) return;
        const x = e.clientX / window.innerWidth;
        show(x < 0.3 ? idx - 1 : idx + 1);
      });
    }
    document.addEventListener('keydown', (e) => {
      const mm = el('wrapped-modal'); if (!mm || mm.classList.contains('hidden')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); show(idx + 1); }
      else if (e.key === 'ArrowLeft') show(idx - 1);
    });
    refreshButton();
  }
  Z.wrapped = { init, open, close, stats };
})(window.Z);

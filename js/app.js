/* Arranque: sobre de bienvenida, navegación (pestañas en PC / barra inferior en celular),
   mini-reproductor, instalación como app y conexión de todas las partes. */
(function (Z) {
  const cfg = window.ZULY_CONFIG;
  const letterScreen = Z.$('letter-screen'), playerScreen = Z.$('player-screen');
  const VIEWS = [
    { id: 'musica', icon: '🎵', label: 'Música' },
    { id: 'cartitas', icon: '💌', label: 'Cartitas' },
    { id: 'vales', icon: '🎟️', label: 'Vales' },
    { id: 'trofeos', icon: '🏆', label: 'Trofeos' }
  ];
  let activeView = 'musica';

  // ---------- navegación: pestañas arriba (PC) y barra inferior (celular) ----------
  function buildNav() {
    const top = Z.$('app-nav'), bottom = Z.$('bottom-nav');
    top.innerHTML = ''; bottom.innerHTML = '';
    VIEWS.forEach((v) => {
      const b = document.createElement('button');
      b.className = 'nav-btn' + (v.id === activeView ? ' is-active' : '');
      b.dataset.view = v.id;
      b.innerHTML = `<span>${v.icon}</span><span>${v.label}</span><span class="nav-badge" data-badge="${v.id}"></span>`;
      b.addEventListener('click', () => showView(v.id));
      top.appendChild(b);

      const m = document.createElement('button');
      m.className = 'bn-btn' + (v.id === activeView ? ' is-active' : '');
      m.dataset.view = v.id;
      m.setAttribute('aria-label', v.label);
      m.innerHTML = `<span class="bn-ico">${v.icon}</span><span>${v.label}</span><span class="bn-badge" data-bbadge="${v.id}" style="display:none"></span>`;
      m.addEventListener('click', () => { showView(v.id); Z.vibrate(8); });
      bottom.appendChild(m);
    });
    updateBadges();
  }
  function showView(id) {
    activeView = id;
    document.body.dataset.view = id;
    VIEWS.forEach((v) => {
      const s = Z.$(`view-${v.id}`);
      if (s) s.classList.toggle('is-active', v.id === id);
    });
    document.querySelectorAll('.nav-btn,.bn-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.view === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    updateMini();
  }
  function updateBadges() {
    const set = (id, text, isNew) => {
      const n = document.querySelector(`[data-badge="${id}"]`);
      if (!n) return;
      n.textContent = text;
      n.classList.toggle('is-new', !!isNew);
      n.style.display = text === '' ? 'none' : '';
    };
    const news = Z.letters.newCount();
    const v = Z.vales.summary(), t = Z.trophies.summary();
    set('musica', String(Z.player.tracks.length));
    set('cartitas', news > 0 ? `${news} nueva${news > 1 ? 's' : ''}` : String(window.ZULY_LETTERS.length), news > 0);
    set('vales', `${v.done}/${v.total}`);
    set('trofeos', `${t.done}/${t.total}`);
    // barra inferior: solo se avisa cuando hay cartitas nuevas
    const bb = document.querySelector('[data-bbadge="cartitas"]');
    if (bb) { bb.textContent = String(news); bb.style.display = news > 0 ? '' : 'none'; }
  }

  // ---------- mini-reproductor (celular) ----------
  // Aparece cuando el reproductor grande no se ve: en otra sección, o más abajo en la lista de canciones.
  let npVisible = true;
  function updateMini() {
    const on = document.body.classList.contains('in-app') && !(activeView === 'musica' && npVisible) && !Z.player.isLyricsFull();
    document.body.classList.toggle('mini-on', on);
  }
  function bindMini() {
    const np = document.querySelector('.np');
    if ('IntersectionObserver' in window && np) {
      new IntersectionObserver((entries) => {
        npVisible = entries[0].isIntersecting && entries[0].intersectionRatio > 0.2;
        updateMini();
      }, { threshold: [0, 0.2, 0.5] }).observe(np);
    }
    Z.$('mp-info').addEventListener('click', () => {
      if (activeView !== 'musica') showView('musica'); else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.addEventListener('zuly:layout', updateMini);
  }

  // ---------- sobre de bienvenida ----------
  function bindEnvelope() {
    const seal = Z.$('wax-seal'), hint = Z.$('hint-text'), go = Z.$('btn-goto-music');
    seal.addEventListener('click', () => {
      Z.$('envelope-container').classList.add('open');
      seal.style.opacity = '0'; seal.style.pointerEvents = 'none';
      hint.style.opacity = '0';
      Z.player.audio.load();
      if (Z.sound) Z.sound.paper();
      Z.trophies.unlockFlag('sobre');
      setTimeout(() => { go.classList.remove('hidden'); go.classList.add('flex'); }, 1300);
    });
    go.addEventListener('click', () => {
      Z.player.start();
      letterScreen.classList.add('opacity-0');
      setTimeout(() => {
        letterScreen.classList.add('hidden');
        document.body.classList.add('in-app');
        updateMini();
        playerScreen.classList.remove('hidden');
        void playerScreen.clientHeight;
        playerScreen.classList.remove('opacity-0');
        playerScreen.style.transform = 'none';
      }, 800);
    });
  }

  // ---------- botones de WhatsApp ----------
  function bindWhatsapp() {
    const wa = (text) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`;
    const suggest = Z.$('btn-suggest-song');
    suggest.href = wa(cfg.mensajeSugerir);
    suggest.addEventListener('click', () => Z.trophies.unlockFlag('sugerencia'));
    Z.$('btn-emergency-contact').href = wa(cfg.mensajeEmergencia);
  }

  // ---------- instalar como app + funcionar sin internet ----------
  function bindInstall() {
    const btn = Z.$('btn-install');
    const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferred = null;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); deferred = e;
      if (!standalone()) btn.classList.remove('hidden');
    });
    window.addEventListener('appinstalled', () => {
      btn.classList.add('hidden'); deferred = null;
      Z.trophies.unlockFlag('pwa');
      Z.toast('¡Instalada! Ya estamos en tu pantalla de inicio 💗');
    });
    if (isIOS && !standalone()) btn.classList.remove('hidden');   // iPhone no avisa solo: se muestran las instrucciones
    btn.addEventListener('click', async () => {
      if (deferred) {
        deferred.prompt();
        try { await deferred.userChoice; } catch (e) { /* cerró el aviso */ }
        deferred = null; btn.classList.add('hidden');
      } else if (isIOS) {
        Z.toast('En Safari: toca Compartir ⬆️ y luego «Añadir a pantalla de inicio»');
      }
    });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión, pero todo lo demás funciona */ }));
    }
  }

  function init() {
    Z.trophies.migrateSongs();
    Z.player.init();
    Z.vales.init();
    Z.reasons.init();
    Z.letters.init();
    Z.trophies.render();
    document.body.dataset.view = activeView;
    buildNav();
    bindMini();
    bindInstall();
    document.addEventListener('zuly:state', updateBadges);
    bindEnvelope();
    bindWhatsapp();
    Z.special.initCounter();
    Z.trophies.check();
    Z.trophies.passive();
    try { Z.special.showBanner(); } catch (e) { console.error('No se pudo mostrar el aviso de fecha especial:', e); }
    // Lo "decorativo" va aparte: si algo de esto fallara, lo principal (música, cartitas, vales) sigue funcionando
    [['sonidos', () => Z.sound && Z.sound.init()], ['ambiente', () => Z.atmosphere && Z.atmosphere.init()], ['estrella', () => Z.wish && Z.wish.init()], ['resumen', () => Z.wrapped && Z.wrapped.init()], ['buzon', () => Z.mailbox && Z.mailbox.init()], ['ruleta', () => Z.wheel && Z.wheel.init()], ['baraja', () => Z.deck && Z.deck.init()], ['nuevo', () => Z.newyear && Z.newyear.init()]]
      .forEach(([n, f]) => { try { f(); } catch (e) { console.error('No se pudo iniciar ' + n + ':', e); } });
  }
  init();
})(window.Z);

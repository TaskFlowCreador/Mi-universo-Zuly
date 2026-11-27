/* Arranque: sobre de bienvenida, navegación por pestañas (PC) y conexión de todas las partes. */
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

  // ---------- pestañas (solo se ven en PC; en celular todo sigue en una sola página) ----------
  function buildNav() {
    const nav = Z.$('app-nav');
    nav.innerHTML = '';
    VIEWS.forEach((v) => {
      const b = document.createElement('button');
      b.className = 'nav-btn' + (v.id === activeView ? ' is-active' : '');
      b.dataset.view = v.id;
      b.innerHTML = `<span>${v.icon}</span><span>${v.label}</span><span class="nav-badge" data-badge="${v.id}"></span>`;
      b.addEventListener('click', () => showView(v.id));
      nav.appendChild(b);
    });
    updateBadges();
  }
  function showView(id) {
    activeView = id;
    VIEWS.forEach((v) => {
      const s = Z.$(`view-${v.id}`);
      if (s) s.classList.toggle('is-active', v.id === id);
    });
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.view === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
  }

  // ---------- sobre de bienvenida ----------
  function bindEnvelope() {
    const seal = Z.$('wax-seal'), hint = Z.$('hint-text'), go = Z.$('btn-goto-music');
    seal.addEventListener('click', () => {
      Z.$('envelope-container').classList.add('open');
      seal.style.opacity = '0'; seal.style.pointerEvents = 'none';
      hint.style.opacity = '0';
      Z.player.audio.load();
      Z.trophies.unlockFlag('sobre');
      setTimeout(() => { go.classList.remove('hidden'); go.classList.add('flex'); }, 1300);
    });
    go.addEventListener('click', () => {
      Z.player.start();
      letterScreen.classList.add('opacity-0');
      setTimeout(() => {
        letterScreen.classList.add('hidden');
        document.body.classList.add('in-app');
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

  function init() {
    Z.trophies.migrateSongs();
    Z.player.init();
    Z.vales.init();
    Z.letters.init();
    Z.trophies.render();
    buildNav();
    document.addEventListener('zuly:state', updateBadges);
    bindEnvelope();
    bindWhatsapp();
    Z.special.initCounter();
    Z.trophies.check();
    Z.trophies.passive();
    try { Z.special.showBanner(); } catch (e) { console.error('No se pudo mostrar el aviso de fecha especial:', e); }
  }
  init();
})(window.Z);

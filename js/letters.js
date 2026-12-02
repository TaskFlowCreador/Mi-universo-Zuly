/* Cartitas: grilla (celular y PC), ventana de lectura (una sola para todas)
   y el mensaje de "emergencia". Todo sale de data/cartitas.js y data/emergency.js */
(function (Z) {
  const BASE_KEY = 'zuly_cartitas_base';
  const all = () => window.ZULY_LETTERS || [];

  const unlockDate = (l) => (l.unlockAt ? new Date(l.unlockAt + 'T00:00:00') : null);
  const isLocked = (l) => { const d = unlockDate(l); return !!d && d.getTime() > Date.now(); };
  const availableCount = () => all().filter((l) => !isLocked(l)).length;
  const readSet = () => Z.store.get(Z.KEYS.letters, []);
  const dateLabel = (l) => unlockDate(l).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  // fechas opcionales: fecha = cuándo la escribiste · unlockAt = cuándo se abre
  const dayOf = (iso) => new Date(iso + 'T00:00:00');
  const shortDate = (iso) => dayOf(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  const longDate = (iso) => dayOf(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

  // "Nueva" = una cartita que se agregó (o se desbloqueó) después de la última versión que ya conocía
  function baseline() {
    let b = Z.store.get(BASE_KEY, null);
    if (!b) {
      b = all().map((l, i) => (isLocked(l) ? null : i + 1)).filter(Boolean);
      Z.store.set(BASE_KEY, b);
    }
    return b;
  }
  const isNew = (i) => {
    const l = all()[i];
    return !isLocked(l) && !readSet().includes(i + 1) && !baseline().includes(i + 1);
  };
  const newCount = () => all().filter((_, i) => isNew(i)).length;

  // ---------- filtro (Todas / Ábrela cuando…) ----------
  let filter = 'todas';
  const cuandoCount = () => all().filter((l) => l.grupo === 'cuando').length;
  function renderFilter() {
    const box = Z.$('letters-filter');
    if (!box) return;
    const n = cuandoCount();
    box.classList.toggle('hidden', n === 0);
    if (n === 0) { filter = 'todas'; return; }
    box.innerHTML = '';
    [['todas', `Todas (${all().length})`], ['cuando', `💌 Ábrela cuando… (${n})`]].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pl-chip' + (filter === k ? ' is-on' : '');
      b.textContent = label;
      b.setAttribute('aria-pressed', String(filter === k));
      b.addEventListener('click', () => { filter = k; render(); });
      box.appendChild(b);
    });
  }

  // ---------- grilla ----------
  function renderGrid() {
    const grid = Z.$('letters-grid');
    if (!grid) return;
    const read = readSet();
    grid.innerHTML = '';
    let leidas = 0;
    all().forEach((l, i) => {
      const locked = isLocked(l);
      const wasRead = read.includes(i + 1);
      if (wasRead) leidas++;
      if (filter === 'cuando' && l.grupo !== 'cuando') return;
      const fresh = isNew(i);
      const card = document.createElement('button');
      card.className = 'letter-card' + (locked ? ' is-locked' : '') + (fresh ? ' is-new' : '') + (l.grupo === 'cuando' ? ' is-cuando' : '');
      const state = locked ? `🔒 Se abre el ${dateLabel(l)}` : fresh ? '✦ Nueva' : wasRead ? 'Leída ✓' : 'Sin leer';
      card.innerHTML = `
        <span class="lc-emoji">${locked ? '🔒' : l.emoji}</span>
        ${Z.reactions && Z.reactions.get(i + 1) ? `<span class="lc-react" aria-label="Tu reacción">${Z.reactions.get(i + 1)}</span>` : ''}
        <span class="lc-num">${l.grupo === 'cuando' && !locked ? 'Ábrela cuando…' : `Cartita ${i + 1}`}</span>
        <span class="lc-title">${locked ? 'Sorpresa guardada' : Z.esc(l.title)}</span>
        ${!locked && l.fecha ? `<span class="lc-date">${shortDate(l.fecha)}</span>` : ''}
        <span class="lc-state">${state}</span>`;
      card.addEventListener('click', () => open(i, card));
      grid.appendChild(card);
    });
    const prog = Z.$('letters-progress');
    if (prog) prog.textContent = `Has leído ${leidas} de ${all().length}. Cada una la escribí pensando en ti.`;
  }

  function render() { renderFilter(); renderGrid(); }

  // ---------- ventana de lectura ----------
  const modal = () => Z.$('note-modal');
  const card = () => Z.$('note-card');
  let typeTimer = null;
  let current = -1;

  function typeWrite(l) {
    const el = Z.$('note-text');
    clearTimeout(typeTimer);
    el.textContent = '';
    el.classList.add('typewrite');
    let i = 0;
    const finish = () => {
      clearTimeout(typeTimer);
      el.classList.remove('typewrite');
      if (l.acrostico) {
        // resalta la 1ª letra de cada párrafo para descubrir la palabra escondida
        el.innerHTML = l.text.split('\n\n')
          .map((p) => `<strong style="color:var(--rosa-fuchsia)">${Z.esc(p.charAt(0))}</strong>${Z.esc(p.slice(1))}`)
          .join('\n\n');
      } else {
        el.textContent = l.text;
      }
      el.onclick = null;
      if (Z.reactions && current >= 0) Z.reactions.show(current);
    };
    el.onclick = finish; // tocar el texto = mostrarlo completo
    (function step() {
      if (i <= l.text.length) {
        el.textContent = l.text.slice(0, i++);
        typeTimer = setTimeout(step, 18);
      } else finish();
    })();
  }

  function open(i, trigger) {
    const l = all()[i];
    if (!l) return;
    if (isLocked(l)) {
      Z.toast(`Esta cartita se abre el ${dateLabel(l)} 💗`);
      if (trigger) { trigger.classList.remove('shake'); void trigger.offsetWidth; trigger.classList.add('shake'); }
      return;
    }
    current = i;
    if (Z.reactions) Z.reactions.hide();
    Z.$('note-emoji').textContent = l.headEmoji || l.emoji;
    Z.$('note-title').textContent = l.title;
    Z.$('note-sign').textContent = l.sign;
    const nd = Z.$('note-date');
    const dtxt = l.fecha ? `Escrita el ${longDate(l.fecha)}` : l.unlockAt ? `Para el ${longDate(l.unlockAt)}` : '';
    nd.textContent = dtxt;
    nd.classList.toggle('hidden', !dtxt);
    modal().classList.remove('hidden');
    card().scrollTop = 0;
    requestAnimationFrame(() => {
      modal().style.opacity = '1';
      card().style.opacity = '1';
      card().style.transform = 'scale(1)';
    });
    typeWrite(l);
    Z.vibrate(15);
    Z.trophies.markLetter(i + 1);
    if (l.flag) Z.trophies.unlockFlag(l.flag);
  }

  function close() {
    if (current === -1) return;
    current = -1;
    if (Z.reactions) Z.reactions.hide();
    modal().style.opacity = '0';
    card().style.opacity = '0';
    card().style.transform = 'scale(0.9)';
    clearTimeout(typeTimer);
    setTimeout(() => modal().classList.add('hidden'), 400);
  }

  // ---------- guardar cartita como imagen ----------
  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const paragraphs = text.split('\n');
    let curY = y;
    paragraphs.forEach((para) => {
      if (!para.trim()) { curY += lineHeight * 0.6; return; }
      const words = para.split(' ');
      let line = '';
      words.forEach((w, i) => {
        const test = line + w + ' ';
        if (ctx.measureText(test).width > maxWidth && i > 0) {
          ctx.fillText(line, x, curY); line = w + ' '; curY += lineHeight;
        } else line = test;
      });
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    });
    return curY;
  }

  function downloadImage() {
    const l = all()[current];
    if (!l) return;
    Z.trophies.unlockFlag('descarga');
    const W = 900;
    // altura según el largo del texto (las cartitas largas ya no se cortan)
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = 'italic 30px Georgia, serif';
    const endY = wrapCanvasText({ measureText: (t) => probe.measureText(t), fillText() {} }, l.text, 90, 360, W - 180, 46);
    const H = Math.max(1200, Math.ceil(endY + 190));

    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#3a0512'); grad.addColorStop(0.5, '#5c1636'); grad.addColorStop(1, '#22040f');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,215,168,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe3ee'; ctx.font = '80px serif'; ctx.fillText(l.headEmoji || l.emoji, W / 2, 170);
    ctx.fillStyle = '#ffaecb'; ctx.font = 'bold 44px Georgia, serif'; ctx.fillText(l.title, W / 2, 250);
    ctx.fillStyle = '#f5e6ea'; ctx.font = 'italic 30px Georgia, serif'; ctx.textAlign = 'left';
    wrapCanvasText(ctx, l.text, 90, 360, W - 180, 46);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffaecb'; ctx.font = 'italic 40px Georgia, serif';
    ctx.fillText(l.sign, W - 90, H - 90);
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,215,168,0.5)'; ctx.font = '22px sans-serif';
    ctx.fillText('Mi Universo, Zuly 💗', W / 2, H - 45);

    const a = document.createElement('a');
    a.download = `cartita-${current + 1}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  // ---------- mensaje de emergencia ----------
  function initEmergency() {
    const m = Z.$('emergency-modal'), c = Z.$('emergency-card');
    const e = window.ZULY_EMERGENCY;
    if (!m || !e) return;
    Z.$('emergency-emoji').textContent = e.emoji;
    Z.$('emergency-title').textContent = e.title;
    Z.$('emergency-text').textContent = e.text;
    Z.$('emergency-sign').textContent = e.sign;
    let isOpen = false;
    const openE = () => {
      isOpen = true;
      m.classList.remove('hidden');
      requestAnimationFrame(() => { m.style.opacity = '1'; c.style.opacity = '1'; c.style.transform = 'scale(1)'; });
      Z.trophies.unlockFlag('emergencia');
    };
    const closeE = () => {
      if (!isOpen) return; isOpen = false;
      m.style.opacity = '0'; c.style.opacity = '0'; c.style.transform = 'scale(0.9)';
      setTimeout(() => m.classList.add('hidden'), 400);
    };
    Z.$('btn-open-emergency').addEventListener('click', openE);
    Z.$('btn-close-emergency').addEventListener('click', closeE);
    m.addEventListener('click', (ev) => { if (ev.target === m) closeE(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeE(); });
  }

  function init() {
    baseline();
    Z.$('btn-close-note').addEventListener('click', close);
    Z.$('btn-download-note').addEventListener('click', downloadImage);
    modal().addEventListener('click', (e) => { if (e.target === modal()) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.addEventListener('zuly:state', render);
    initEmergency();
    render();
  }

  Z.letters = { init, render, open, close, availableCount, newCount, isOpen: () => current !== -1 };
})(window.Z);

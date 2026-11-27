/* Vales secretos: se canjean una vez y queda guardado en el celular. Datos en data/vales.js */
(function (Z) {
  const all = () => window.ZULY_VALES || [];
  const claimed = () => Z.store.get(Z.KEYS.vales, []);
  // Un vale puede tener  desde: 'AAAA-MM-DD'  (antes de esa fecha se ve con candado, ej. un vale de Navidad)
  const openDate = (v) => (v.desde ? new Date(v.desde + 'T00:00:00') : null);
  const isLocked = (v) => { const d = openDate(v); return !!d && d.getTime() > Date.now(); };
  const availableCount = () => all().filter((v) => !isLocked(v)).length;
  const dateLabel = (v) => openDate(v).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

  function render() {
    const list = Z.$('vales-list');
    if (!list) return;
    const done = claimed();
    list.innerHTML = '';
    all().forEach((vale, idx) => {
      const isClaimed = done.includes(idx);
      const locked = !isClaimed && isLocked(vale);
      const row = document.createElement('div');
      row.className = 'vale-row flex items-center gap-3 w-full px-3 py-3 rounded-2xl border transition-all';
      row.style.background = isClaimed ? 'rgba(255,215,168,0.1)' : 'rgba(255,255,255,0.03)';
      row.style.borderColor = isClaimed ? 'rgba(255,215,168,0.3)' : 'rgba(255,255,255,0.08)';
      row.innerHTML = `
        <span class="vale-icon flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg" style="background:radial-gradient(circle at 35% 30%,${isClaimed ? '#ffe7b4,#e0326b' : 'rgba(255,215,168,0.35),rgba(224,50,107,0.25)'})">${isClaimed ? vale.emoji : locked ? '🔒' : '🎁'}</span>
        <div class="flex-1 min-w-0">
          <p class="text-[9px] uppercase tracking-widest font-bold mb-0.5" style="color:var(--gold-warm)">Vale #${idx + 1}</p>
          <p class="vale-row-text text-xs font-semibold leading-snug" style="color:${isClaimed ? 'var(--rosa-blush)' : 'rgba(255,255,255,0.4)'}">${isClaimed ? Z.esc(vale.text) : locked ? `Se abre el ${dateLabel(vale)}` : 'Toca para descubrir'}</p>
        </div>
        <div class="flex-shrink-0 vale-action"></div>`;
      const slot = row.querySelector('.vale-action');
      if (isClaimed) {
        slot.innerHTML = '<span class="w-7 h-7 rounded-full flex items-center justify-center text-sm" style="background:var(--gold-warm);color:#3a0714">✓</span>';
      } else if (locked) {
        row.style.opacity = '.6';
      } else {
        const btn = document.createElement('button');
        btn.className = 'text-[10px] font-bold uppercase tracking-wide px-3 py-2 rounded-full transition-all active:scale-95';
        btn.style.background = 'var(--gold-warm)';
        btn.style.color = '#3a0714';
        btn.textContent = 'Canjear';
        btn.addEventListener('click', () => reveal(row, vale, idx), { once: true });
        slot.appendChild(btn);
      }
      list.appendChild(row);
    });
  }

  function reveal(row, vale, idx) {
    const icon = row.querySelector('.vale-icon');
    const text = row.querySelector('.vale-row-text');
    const slot = row.querySelector('.vale-action');
    row.classList.add('revealing');
    icon.classList.add('glowing');
    slot.innerHTML = '<span class="text-[9px] font-semibold animate-pulse" style="color:var(--gold-warm)">Abriendo...</span>';
    setTimeout(() => {
      icon.textContent = vale.emoji;
      icon.style.background = 'radial-gradient(circle at 35% 30%,#ffe7b4,#e0326b)';
      text.textContent = vale.text;
      text.style.color = 'var(--rosa-blush)';
      text.classList.add('vale-text-reveal-anim');
      row.style.background = 'rgba(255,215,168,0.1)';
      row.style.borderColor = 'rgba(255,215,168,0.3)';
      slot.innerHTML = '<span class="vale-check-anim w-7 h-7 rounded-full flex items-center justify-center text-sm" style="background:var(--gold-warm);color:#3a0714">✓</span>';
      Z.fx.burstAt(row);
      Z.vibrate([20, 30, 20]);
      const current = claimed();
      if (!current.includes(idx)) { current.push(idx); Z.store.set(Z.KEYS.vales, current); }
      // Aviso a los trofeos SIN volver a dibujar la lista (así no se corta la animación)
      Z.trophies.check(); Z.trophies.render(); Z.changed();
      setTimeout(() => row.classList.remove('revealing'), 900);
    }, 550);
  }

  const summary = () => ({ done: claimed().length, total: all().length });

  function init() { render(); }
  Z.vales = { init, render, summary, availableCount };
})(window.Z);

/* Saludo según la hora + frase del día (pantalla de entrada).
   Los textos viven en data/frases.js. */
(function (Z) {
  const F = window.ZULY_FRASES;
  const box = Z.$('greeting');
  if (!F || !box) return;

  function slot(h) {
    if (h >= 5 && h < 12) return { key: 'manana', hello: 'Buenos días', emoji: '☀️' };
    if (h >= 12 && h < 18) return { key: 'tarde', hello: 'Buenas tardes', emoji: '🌤️' };
    return { key: 'noche', hello: 'Buenas noches', emoji: '🌙' };
  }

  function render() {
    const s = slot(new Date().getHours());
    const list = Array.isArray(F[s.key]) ? F[s.key].filter(Boolean) : [];
    const phrase = list.length ? list[Z.dayNumber() % list.length] : '';
    const name = F.nombre || 'Mi Zuly';
    box.innerHTML = '';
    const h = document.createElement('p');
    h.className = 'greeting-hello';
    h.textContent = `${s.hello}, ${name} ${s.emoji}`;
    box.appendChild(h);
    if (phrase) {
      const p = document.createElement('p');
      p.className = 'greeting-phrase';
      p.textContent = phrase;
      box.appendChild(p);
    }
    box.hidden = false;
  }

  render();
  // si deja la app abierta y cambia el momento del día, se actualiza al volver
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
  Z.greeting = { render };
})(window.Z);

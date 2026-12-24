/* Contador "nuestro tiempo juntos" y avisos de fechas especiales (aniversario, cumpleaños, mesiversario
   y hitos de días juntos: 1.000, 1.500, 2.000...).
   Las fechas se ajustan en data/config.js */
(function (Z) {
  const cfg = window.ZULY_CONFIG;
  const START = new Date(cfg.empezamos);
  const PROM = cfg.compromiso ? new Date(cfg.compromiso) : null;   // cuándo se comprometieron

  // Hitos: cada 500 días desde el día 1.000
  const HITO = 500, HITO_DESDE = 1000;
  const daysTogether = (now = Date.now()) => Math.floor(Math.max(0, now - START.getTime()) / 86400000);
  const isHito = (days) => days >= HITO_DESDE && days % HITO === 0;
  const nextHito = (days) => Math.max(HITO_DESDE, (Math.floor(days / HITO) + 1) * HITO);

  function initCounter() {
    const d = Z.$('counter-days'), h = Z.$('counter-hours'), m = Z.$('counter-minutes'), s = Z.$('counter-seconds');
    const foot = Z.$('counter-foot'), nextEl = Z.$('counter-next');
    if (foot) foot.textContent = `desde el ${START.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/ de (\d{4})$/, ' del $1')}, y contando...`;
    let lastDay = -1, mode = 0;
    const wrap = document.querySelector('.hdr-counter'), row = Z.$('counter-row'), alt = Z.$('counter-alt');
    const altNum = Z.$('alt-num'), altLabel = Z.$('alt-label');
    const fmt = (n) => Math.floor(n).toLocaleString('es-ES');
    const MODES = ['anios', 'meses', 'semanas', 'horas', 'minutos', 'segundos', 'atardeceres', 'lunas', 'latidos'];
    const calendar = () => {              // años, meses y días reales desde el 30-sep-2015
      const n = new Date(); let y = n.getFullYear() - START.getFullYear(), m = n.getMonth() - START.getMonth(), d = n.getDate() - START.getDate();
      if (d < 0) { m -= 1; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); }
      if (m < 0) { y -= 1; m += 12; }
      return { y, m, d };
    };
    const altText = (diff) => {
      const days = diff / 86400000;
      switch (MODES[mode - 1]) {
        case 'anios': { const c = calendar(); return [`${c.y} años · ${c.m} ${c.m === 1 ? 'mes' : 'meses'}`, `y ${c.d} ${c.d === 1 ? 'día' : 'días'} de historia juntos`]; }
        case 'meses': { const c = calendar(); return [fmt(c.y * 12 + c.m), 'meses juntos']; }
        case 'semanas': return [fmt(days / 7), 'semanas juntos'];
        case 'horas': return [fmt(diff / 3600000), 'horas juntos'];
        case 'minutos': return [fmt(diff / 60000), 'minutos juntos'];
        case 'segundos': return [fmt(diff / 1000), 'segundos juntos'];
        case 'atardeceres': return [fmt(days), 'atardeceres desde que empezamos'];
        case 'lunas': return [fmt(days / 29.53), 'ciclos de luna juntos'];
        default: return [new Intl.NumberFormat('es', { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 0 }).format(Math.floor(diff / 60000) * 70), 'latidos de corazón (aprox.)'];
      }
    };
    const cycle = () => {
      mode = (mode + 1) % (MODES.length + 1);
      wrap.dataset.mode = String(mode);
      row.classList.toggle('hidden', mode !== 0);
      alt.classList.toggle('hidden', mode === 0);
      Z.sound && Z.sound.play('pop'); Z.vibrate && Z.vibrate(10);
      tickCounter();
    };
    [row, alt].forEach((e) => { if (!e) return; e.style.cursor = 'pointer'; e.title = 'Toca para ver nuestro tiempo de otra forma';
      e.addEventListener('click', cycle); e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); cycle(); } }); });
    row.setAttribute('role', 'button'); row.setAttribute('tabindex', '0'); row.setAttribute('aria-label', 'Cambiar la forma de ver nuestro tiempo');
    const tickCounter = () => {
      const diff = Math.max(0, Date.now() - START.getTime());
      const dd = Math.floor(diff / 86400000);
      if (nextEl && dd !== lastDay) {
        lastDay = dd;
        const n = nextHito(dd);
        nextEl.textContent = `Próximo hito: ${n.toLocaleString('es-ES')} días · faltan ${(n - dd).toLocaleString('es-ES')}`;
      }
      d.textContent = Math.floor(diff / 86400000).toLocaleString('es-ES');
      h.textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
      m.textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      s.textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      if (mode) { const [a, b] = altText(diff); altNum.textContent = a; altLabel.textContent = b; }
    };
    tickCounter();
    setInterval(tickCounter, 1000);
    initPromCounter();
  }

  // Contador "Prometidos": días + hh:mm:ss desde el compromiso
  function initPromCounter() {
    const box = Z.$('counter-prom'), label = Z.$('prom-label'), time = Z.$('prom-time');
    if (!PROM || !box || !label || !time) return;
    const dia = PROM.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
    label.textContent = `💍 Prometidos desde el ${dia}`;
    box.hidden = false;
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const diff = Math.max(0, Date.now() - PROM.getTime());
      const dd = Math.floor(diff / 86400000);
      time.textContent = `${dd.toLocaleString('es-ES')} ${dd === 1 ? 'día' : 'días'} · ${pad(Math.floor((diff % 86400000) / 3600000))}:${pad(Math.floor((diff % 3600000) / 60000))}:${pad(Math.floor((diff % 60000) / 1000))}`;
    };
    tick();
    setInterval(tick, 1000);
  }

  // Cada día "30" (el día en que empezaron) es un mes cumplido. Si el mes no tiene ese día
  // (febrero), se celebra el 2 de marzo.
  const monthsSince = (y, m) => (y - cfg.inicioAnio) * 12 + (m - cfg.inicioMes);

  function getInfo(date) {
    const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
    const D = START.getDate();
    const isMonthday = d === D && !(D > 28 && m === 1);
    const marchCatchUp = D > 28 && m === 2 && d === 2;
    if (m === START.getMonth() && d === D) return { type: 'aniversario', months: monthsSince(y, m) };
    if (m === cfg.cumpleZuly.mes && d === cfg.cumpleZuly.dia) return { type: 'cumple-zuly', months: isMonthday ? monthsSince(y, m) : null };
    if (m === cfg.cumpleJoshua.mes && d === cfg.cumpleJoshua.dia) return { type: 'cumple-joshua' };
    // Mesiversario de compromiso: cada día 28 (mismo día en que se comprometieron), contado en meses
    if (PROM && d === PROM.getDate()) {
      const pm = (y - PROM.getFullYear()) * 12 + (m - PROM.getMonth());
      if (pm >= 1) return { type: 'prometidos', months: pm };
    }
    if (isMonthday) return { type: 'mesiversario', months: monthsSince(y, m) };
    if (marchCatchUp) return { type: 'mesiversario', months: monthsSince(y, 1) };
    return null;
  }

  function showBanner() {
    const info = getInfo(new Date());
    const days = daysTogether();
    const hito = isHito(days);
    if (!info && !hito) return;
    const start = START.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) + ' del ' + START.getFullYear();
    const info_ = info || {};   // en un día de hito sin otra fecha especial no hay "info"; los textos de abajo no la usan
    const messages = {
      'aniversario': { emoji: '💍', text: `¡Feliz aniversario, mi Zuly! Hoy cumplimos ${info_.months} meses juntos, contados uno por uno desde el ${start}. Te amo.` },
      'cumple-zuly': { emoji: '🎂', text: '¡Feliz cumpleaños, mi Zuly! Hoy es tu día, mi amor. Que se cumplan todos tus sueños. Te amo con todo mi corazón.' + (info_.months ? ` Y hoy, además, cumplimos ${info_.months} meses juntos. 💗` : '') },
      'cumple-joshua': { emoji: '🎉', text: 'Hoy es el cumpleaños de tu Joshua, y no hay mejor manera de celebrarlo que pensando en ti.' },
      'prometidos': info_.months % 12 === 0
        ? { emoji: '💍', text: `¡Feliz aniversario de compromiso, mi Zuly! Hoy cumplimos ${info_.months / 12} ${info_.months === 12 ? 'año' : 'años'} de prometidos. Te amo.` }
        : { emoji: '💍', text: `¡Feliz mes de prometidos, mi Zuly! Hoy cumplimos ${info_.months} ${info_.months === 1 ? 'mes' : 'meses'} desde que me dijiste que sí. Te amo.` },
      'mesiversario': { emoji: '💗', text: `¡Feliz mes cumplido! Hoy llegamos a los ${info_.months} meses juntos.` }
    };
    let msg = info ? messages[info.type] : null;
    if (hito) {
      const n = days.toLocaleString('es-ES');
      if (msg) msg = { ...msg, text: `${msg.text} Y hoy, además, cumplimos ${n} días juntos. ✨` };
      else msg = { emoji: '🌟', text: `¡Hoy cumplimos ${n} días juntos, mi Zuly! Cada uno de ellos valió la pena. Te amo.` };
    }
    const banner = Z.$('special-day-banner');
    if (!msg || !banner) return;
    Z.trophies.unlockFlag('fecha');
    Z.$('special-day-emoji').textContent = msg.emoji;
    Z.$('special-day-text').textContent = msg.text;
    banner.classList.remove('hidden');
    requestAnimationFrame(() => banner.classList.add('show'));
    Z.fx.rain(5000);
    const close = () => { banner.classList.remove('show'); setTimeout(() => banner.classList.add('hidden'), 500); };
    Z.$('btn-close-special-day').addEventListener('click', close, { once: true });
    setTimeout(close, 9000);
  }

  Z.special = { initCounter, initPromCounter, showBanner, getInfo, daysTogether, isHito, nextHito };
})(window.Z);

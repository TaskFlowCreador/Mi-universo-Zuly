/* Editor de letras: sincroniza una letra con la canción y genera el archivo data/lyrics/<canción>.json.
   Solo aparece si abres la página con  ?editor  al final del link (ella no lo ve). */
(function (Z) {
  if (!new URLSearchParams(location.search).has('editor')) return;

  const $ = Z.$;
  const toggle = $('btn-editor-toggle'), panel = $('editor-panel');
  const sel = $('editor-track-select'), stepPaste = $('editor-step-paste'), stepSync = $('editor-step-sync');
  const input = $('editor-lyrics-input'), outWrap = $('editor-output-wrap'), out = $('editor-output');
  let lines = [], pointer = 0;

  toggle.classList.remove('hidden');
  const refreshNames = () => {
    const t = Z.player.tracks[parseInt(sel.value || 0, 10)];
    $('editor-filename').textContent = `${t.id}.json`;
    $('editor-lrclib-link').textContent = `Buscar «${t.title}» en LRCLIB ↗`;
  };
  sel.innerHTML = Z.player.tracks.map((t, i) => `<option value="${i}">${i + 1}. ${Z.esc(t.title)} — ${Z.esc(t.artist)}</option>`).join('');
  refreshNames();

  toggle.addEventListener('click', () => panel.classList.remove('hidden'));
  $('btn-editor-close').addEventListener('click', () => panel.classList.add('hidden'));
  sel.addEventListener('change', () => { refreshNames(); Z.player.loadTrack(parseInt(sel.value, 10), false); reset(); });

  function reset() {
    lines = []; pointer = 0;
    stepPaste.classList.remove('hidden'); stepSync.classList.add('hidden'); outWrap.classList.add('hidden');
  }

  // ---- Letra .lrc (con tiempos) → líneas listas ----
  function parseLrc(raw) {
    const entries = [];
    raw.split(/\r?\n/).forEach((row) => {
      const m = row.match(/^((?:\s*\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\])+)\s*(.*)$/);
      if (!m) return;
      const text = m[2].trim();
      m[1].replace(/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g, (_, mm, ss, frac) => {
        entries.push({ t: (+mm) * 60 + (+ss) + (frac ? parseInt(frac, 10) / Math.pow(10, frac.length) : 0), text });
      });
    });
    entries.sort((a, b) => a.t - b.t);
    const res = [];
    entries.forEach((e) => {
      if (!e.text) { if (res.length && res[res.length - 1].end == null) res[res.length - 1].end = e.t; return; } // línea vacía = fin de la anterior
      res.push({ start: e.t, end: null, text: e.text });
    });
    const dur = Z.player.audio.duration;
    res.forEach((l, i) => { if (l.end == null) l.end = res[i + 1] ? res[i + 1].start : (dur && dur > l.start ? dur : l.start + 4); });
    return res;
  }
  const looksLikeLrc = (raw) => (raw.match(/^\s*\[\d{1,3}:\d{2}/gm) || []).length >= 2;

  $('btn-editor-load').addEventListener('click', () => {
    const raw = input.value;
    if (!raw.trim()) return;
    Z.player.loadTrack(parseInt(sel.value, 10), false);
    if (looksLikeLrc(raw)) {                 // Opción B: ya trae los tiempos
      lines = parseLrc(raw);
      stepPaste.classList.add('hidden');
      showOutput();
      Z.toast(`Listo: ${lines.length} líneas con tiempos 🎉`);
      return;
    }
    const plain = raw.split('\n').map((l) => l.trim()).filter(Boolean);   // Opción A: sincronizar a mano
    lines = plain.map((text) => ({ text, start: null, end: null }));
    pointer = 0;
    stepPaste.classList.add('hidden'); stepSync.classList.remove('hidden'); outWrap.classList.add('hidden');
    renderLines();
  });

  function renderLines() {
    const box = $('editor-lines-list');
    box.innerHTML = '';
    lines.forEach((line, i) => {
      const row = document.createElement('div');
      const cur = i === pointer;
      row.className = `flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer ${cur ? 'font-bold' : 'text-white/60'}`;
      row.style.background = cur ? 'rgba(255,79,129,0.18)' : 'transparent';
      row.style.color = cur ? 'var(--rosa-soft)' : '';
      row.innerHTML = `<span class="truncate flex-1">${i + 1}. ${Z.esc(line.text)}</span><span class="font-mono text-[10px] shrink-0">${line.start !== null ? Z.formatTime(line.start) : '—'}</span>`;
      row.addEventListener('click', () => { pointer = i; renderLines(); });
      box.appendChild(row);
      if (cur) row.scrollIntoView({ block: 'nearest' });
    });
  }

  $('editor-play-pause').addEventListener('click', () => {
    const a = Z.player.audio;
    if (a.paused) { Z.player.play(); $('editor-play-pause').textContent = '⏸ Pausar'; }
    else { Z.player.pause(); $('editor-play-pause').textContent = '▶ Reproducir'; }
  });
  Z.player.audio.addEventListener('timeupdate', () => {
    if (!panel.classList.contains('hidden')) $('editor-current-time').textContent = Z.formatTime(Z.player.audio.currentTime);
  });

  function mark() {
    if (pointer >= lines.length) return;
    const t = Z.player.audio.currentTime;
    lines[pointer].start = t;
    if (pointer > 0) lines[pointer - 1].end = t;
    pointer = Math.min(pointer + 1, lines.length - 1);
    renderLines();
    Z.fx.burstAt($('editor-mark-line'));
  }
  $('editor-mark-line').addEventListener('click', mark);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !panel.classList.contains('hidden') && !stepSync.classList.contains('hidden') && e.target.tagName !== 'BUTTON') { e.preventDefault(); mark(); }
  });
  $('editor-undo').addEventListener('click', () => {
    if (pointer > 0) {
      pointer--; lines[pointer].start = null;
      if (pointer > 0) lines[pointer - 1].end = null;
      renderLines();
    }
  });

  const r2 = (n) => Math.round(n * 100) / 100;
  function showOutput() {
    const body = lines.map((l) => '  ' + JSON.stringify({ start: r2(l.start), end: r2(l.end), text: l.text })).join(',\n');
    out.value = '[\n' + body + '\n]\n';
    outWrap.classList.remove('hidden');
    refreshNames();
  }
  $('btn-editor-generate').addEventListener('click', () => {
    if (lines.some((l) => l.start === null)) { alert('Todavía faltan líneas por marcar.'); return; }
    const last = lines[lines.length - 1];
    if (last.end === null) last.end = Z.player.audio.duration || last.start + 3;
    showOutput();
  });

  $('btn-editor-download').addEventListener('click', () => {
    const t = Z.player.tracks[parseInt(sel.value, 10)];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.value], { type: 'application/json' }));
    a.download = `${t.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('btn-editor-copy').addEventListener('click', () => {
    out.select();
    const done = () => { $('btn-editor-copy').textContent = '¡Copiado! ✅'; setTimeout(() => ($('btn-editor-copy').textContent = 'Copiar'), 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(out.value).then(done).catch(() => { document.execCommand('copy'); done(); });
    else { document.execCommand('copy'); done(); }
  });
  $('btn-editor-preview').addEventListener('click', () => {
    const ready = lines.filter((l) => l.start !== null).map((l, i, arr) => ({
      start: l.start, end: l.end !== null ? l.end : (arr[i + 1] ? arr[i + 1].start : l.start + 3), text: l.text
    }));
    if (!ready.length) return;
    Z.player.previewLyrics(ready);
    panel.classList.add('hidden');
  });
})(window.Z);

#!/usr/bin/env node
/* Revisa que todo lo que agregaste esté bien ANTES de subirlo a GitHub.
   Uso (desde la carpeta del proyecto):   node tools/check.js
   Avisa de: mp3 que faltan, letras que faltan, canciones repetidas, fechas mal escritas, campos vacíos... */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
const load = (f) => {
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sandbox, { filename: f }); }
  catch (e) { errors.push(`${f}: no se puede leer (${e.message.split('\n')[0]}). Revisa comas, llaves y comillas.`); }
};

const errors = [], warns = [], infos = [], missingMp3 = [];
['data/config.js', 'data/songs.js', 'data/cartitas.js', 'data/vales.js', 'data/reasons.js', 'data/emergency.js', 'data/frases.js', 'data/deseos.js'].forEach(load);
const W = sandbox.window;
const cfg = W.ZULY_CONFIG || {}, songs = W.ZULY_SONGS || [], letters = W.ZULY_LETTERS || [], vales = W.ZULY_VALES || [], razones = W.ZULY_RAZONES || [];
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00'));

// ---- canciones ----
const audioDir = path.join(ROOT, cfg.carpetaAudio || '');
const seen = new Set();
songs.forEach((s, i) => {
  const n = `Canción ${i + 1}`;
  if (!s.file) return errors.push(`${n}: falta "file" (el nombre del mp3).`);
  if (!s.title) errors.push(`${n} (${s.file}): falta "title".`);
  if (!s.artist) warns.push(`${n} (${s.file}): falta "artist".`);
  if (seen.has(s.file)) errors.push(`${n}: el archivo "${s.file}" está repetido.`);
  seen.add(s.file);
  if (!/\.mp3$/i.test(s.file)) warns.push(`${n}: "${s.file}" no termina en .mp3.`);
  if (!fs.existsSync(path.join(audioDir, s.file))) missingMp3.push(`${n} («${s.title}») → ${s.file}`);
  const lf = path.join(ROOT, 'data/lyrics', s.file.replace(/\.[^.]+$/, '') + '.json');
  if (!fs.existsSync(lf)) warns.push(`${n} («${s.title}»): todavía no tiene letra (data/lyrics/${path.basename(lf)}).`);
  else {
    try {
      const l = JSON.parse(fs.readFileSync(lf, 'utf8'));
      if (!Array.isArray(l) || !l.length) throw new Error('está vacía');
      let prev = -1;
      l.forEach((x, k) => {
        if (typeof x.start !== 'number' || !x.text) throw new Error(`la línea ${k + 1} no tiene "start" o "text"`);
        if (x.start < prev) warns.push(`${n} («${s.title}»): en la letra, la línea ${k + 1} empieza antes que la anterior.`);
        prev = x.start;
      });
    } catch (e) { errors.push(`${n} («${s.title}»): su letra no es válida (${e.message}).`); }
  }
});
if (fs.existsSync(path.join(ROOT, 'data/lyrics'))) {
  fs.readdirSync(path.join(ROOT, 'data/lyrics')).filter((f) => f.endsWith('.json')).forEach((f) => {
    if (!songs.some((s) => s.file.replace(/\.[^.]+$/, '') + '.json' === f)) warns.push(`La letra "${f}" no pertenece a ninguna canción de songs.js (¿el nombre no coincide con el mp3?).`);
  });
}

// ---- cartitas ----
const titles = new Set();
letters.forEach((l, i) => {
  const n = `Cartita ${i + 1}`;
  ['emoji', 'title', 'sign', 'text'].forEach((k) => { if (!l[k] || !String(l[k]).trim()) errors.push(`${n}: falta "${k}".`); });
  if (l.unlockAt && !isDate(l.unlockAt)) errors.push(`${n}: "unlockAt" debe ser AAAA-MM-DD (ej. 2026-11-30), tienes "${l.unlockAt}".`);
  if (l.fecha && !isDate(l.fecha)) errors.push(`${n}: "fecha" debe ser AAAA-MM-DD (ej. 2026-11-26), tienes "${l.fecha}".`);
  if (l.title) { if (titles.has(l.title)) warns.push(`${n}: el título "${l.title}" ya lo usa otra cartita.`); titles.add(l.title); }
  if (l.acrostico && l.text) {
    const word = l.text.split('\n\n').map((p) => p.trim().charAt(0)).join('');
    infos.push(`${n}: es un acróstico → las letras forman "${word.toUpperCase()}".`);
  }
});

// ---- vales ----
vales.forEach((v, i) => {
  if (!v.emoji || !v.text) errors.push(`Vale ${i + 1}: falta "emoji" o "text".`);
  if (v.desde && !isDate(v.desde)) errors.push(`Vale ${i + 1}: "desde" debe ser AAAA-MM-DD, tienes "${v.desde}".`);
});

// ---- razones ----
const rz = new Set();
razones.forEach((r, i) => {
  if (typeof r !== 'string' || !r.trim()) errors.push(`Razón ${i + 1}: está vacía.`);
  else { if (rz.has(r)) warns.push(`Razón ${i + 1}: está repetida.`); rz.add(r); }
});
if (!razones.length) warns.push('No hay razones en data/reasons.js (el botón «Una razón para amarte» no tendrá nada que mostrar).');

// ---- saludos y frases ----
const FR = W.ZULY_FRASES || {};
const frSeen = new Set();
['manana', 'tarde', 'noche'].forEach((k) => {
  const list = FR[k];
  if (!Array.isArray(list) || !list.length) return warns.push(`data/frases.js: la lista "${k}" está vacía o falta (ese momento del día no mostrará frase).`);
  list.forEach((t, i) => {
    if (typeof t !== 'string' || !t.trim()) errors.push(`Frase ${k} #${i + 1}: está vacía.`);
    else { if (frSeen.has(t)) warns.push(`Frase ${k} #${i + 1}: está repetida.`); frSeen.add(t); if (t.length > 140) warns.push(`Frase ${k} #${i + 1}: es muy larga (${t.length} letras).`); }
  });
});

// ---- estrella fugaz (deseos) ----
const deseos = W.ZULY_DESEOS || [];
if (!deseos.length) warns.push('data/deseos.js está vacío: la estrella fugaz no aparecerá.');
const dsSeen = new Set();
deseos.forEach((t, i) => {
  if (typeof t !== 'string' || !t.trim()) errors.push(`Deseo ${i + 1}: está vacío.`);
  else { if (dsSeen.has(t)) warns.push(`Deseo ${i + 1}: está repetido.`); dsSeen.add(t); }
});

// ---- pulso del disco (data/pulse/<mp3>.json) ----
const sinPulso = songs.filter((s) => s.file && !fs.existsSync(path.join(ROOT, 'data', 'pulse', s.file.replace(/\.[^.]+$/, '') + '.json')));
if (sinPulso.length) infos.push(`${sinPulso.length} canción(es) sin archivo de pulso (el disco hará un latido suave y parejo): ${sinPulso.map((s) => s.file).join(', ')}. Avísale a Claude y lo genera.`);

if (missingMp3.length) {
  warns.push(`No encuentro ${missingMp3.length} mp3 en "${cfg.carpetaAudio || 'la carpeta principal'}" (si corres esto en una copia sin los mp3, es normal):`);
  missingMp3.slice(0, 5).forEach((m) => warns.push('     - ' + m));
  if (missingMp3.length > 5) warns.push(`     ...y ${missingMp3.length - 5} más`);
}

// ---- resultado ----
console.log(`\n💗 Revisión de Mi Universo, Zuly\n   ${songs.length} canciones · ${letters.length} cartitas · ${vales.length} vales · ${razones.length} razones\n`);
if (warns.length) { console.log('⚠️  Avisos (no impiden que funcione):'); warns.forEach((w) => console.log('   · ' + w)); console.log(''); }
if (infos.length) { console.log('ℹ️  Datos útiles:'); infos.forEach((w) => console.log('   · ' + w)); console.log(''); }
if (errors.length) { console.log('❌ Errores (arréglalos antes de subir):'); errors.forEach((e) => console.log('   · ' + e)); console.log(''); process.exit(1); }
console.log('✅ Todo en orden.\n');

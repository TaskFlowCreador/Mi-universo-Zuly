# Mi Universo, Zuly 💗

Un rincón hecho de canciones, cartitas, vales y tiempo juntos.
Página estática (sin servidor ni base de datos): se publica sola en Vercel cada vez que se sube un cambio a GitHub.

## Qué hay en cada carpeta

```
index.html          la página (solo estructura)
manifest.json       datos para instalarla como app
css/
  app.css           nuestros estilos (colores, animaciones, diseño de PC)
  tailwind.css      utilidades de Tailwind ya generadas (no se edita a mano)
js/                 el código, un archivo por tema: player, letters, vales, trophies, editor...
data/               ⭐ AQUÍ se agrega contenido nuevo
  config.js           fecha de inicio, WhatsApp, cumpleaños, carpeta del audio
  songs.js            las canciones (una línea por canción)
  letters.js          las cartitas
  vales.js            los vales
  emergency.js        el mensaje de "abrir solo en caso de emergencia"
  lyrics/             una letra sincronizada por canción (.json)
icons/              iconos de la app
audio/              los mp3 (opcional, ver más abajo)
tools/css-build/    solo si algún día cambias clases de diseño (ver el final)
```

## Agregar una canción 🎵

1. Sube el `.mp3` (a la carpeta `audio/`, o junto al `index.html` si `carpetaAudio` está en `''`).
2. En `data/songs.js` copia la última línea, pégala al final y cambia los datos:
   ```js
   { file: "23-mi-cancion.mp3", title: "Mi canción", artist: "Artista", emoji: "💖", color: "#ff4f81" },
   ```
   Opcional: `nota: "Esta sonaba cuando..."` muestra una dedicatoria bajo el título.
3. Agrégala **al final** de la lista.
4. La letra va aparte (siguiente sección). Mientras no exista, la página dice "la letra está por llegar".

## Agregar la letra sincronizada 🎤

Abre la página con `?editor` al final del link (ej. `https://mi-universo-zuly.vercel.app/?editor`). Ella no ve ese botón.

- **Camino rápido:** busca la canción en [lrclib.net](https://lrclib.net), copia la letra con tiempos (formato `.lrc`, se ve así: `[01:23.45] texto`) y pégala en el editor → «Cargar líneas». Queda lista al instante.
- **Camino manual:** pega la letra normal, pon a sonar la canción y toca «Marcar línea» (o la tecla Enter) cuando empieza cada renglón.

Al terminar toca **Descargar archivo**: te baja un `.json` con el nombre exacto que necesita. Súbelo a `data/lyrics/`. Listo.
Si la letra tiene traducción, cada línea puede llevar `"translation": "..."` (mira `data/lyrics/10-promise-romeo-santos.json`).

> Los tiempos de una letra `.lrc` dependen de la versión de la canción. Si tu mp3 es otra versión, pruébala en el karaoke y corrige con el modo manual.

## Agregar una cartita 💌

En `data/letters.js`, copia el último bloque `{ ... }`, pégalo al final (con coma después del anterior) y cambia el texto.

```js
{
  emoji: "💞", title: "Título de la carta", sign: "Te amo, mi Zuly 💞",
  text: `Mi Zuly, ...

  Otro párrafo (deja una línea en blanco).`
},
```

- **Sorpresa programada:** agrega `unlockAt: '2026-11-30'` y la cartita aparece con candado 🔒 hasta ese día. Puedes dejar listas varias cartas con meses de anticipación.
- Las cartitas nuevas se marcan con una ✦ «Nueva» y un contador en la pestaña, hasta que ella las lea.
- `acrostico: true` resalta la primera letra de cada párrafo al terminar de escribirse (como las de la palabra escondida).
- Agrega siempre **al final**: el orden guarda cuáles ya leyó.

## Agregar un vale 🎟️

En `data/vales.js` agrega una línea al final: `{ emoji: '🍦', text: 'Vale por ...' },`

## Ajustes sueltos ⚙️

`data/config.js`: fecha de inicio del contador, número de WhatsApp, mensajes, cumpleaños y carpeta de los mp3.

## Lo que hace solo

- Los trofeos de «todas las canciones / cartitas / vales» se ajustan solos al agregar contenido.
- El contador de pestañas, "Nuestras N canciones" y los avisos de aniversario/mesiversario/cumpleaños se calculan con lo que haya en `data/` y `config.js`.
- En el celular: controles de música en la pantalla de bloqueo.
- En PC: pestañas arriba y atajos de teclado → `Espacio` pausa · `←` `→` adelantan 5 s · `N` siguiente · `P` anterior · `M` silencio · `S` aleatorio.

## Probar en tu PC antes de subir

Abre una terminal en esta carpeta y ejecuta `python -m http.server 8000` (o `npx serve`), luego entra a http://localhost:8000.
No sirve abrir `index.html` con doble clic: las letras se cargan aparte y el navegador lo bloquea.

## Si algún día cambias el diseño (clases de Tailwind)

`css/tailwind.css` solo trae las clases que la página usa. Si agregas clases nuevas en `index.html` o en `js/`:

```
cd tools/css-build
npm install
npm run build
```

Agregar canciones, cartitas, vales o letras **no** necesita esto.

## Privacidad (recomendado)

Este repositorio tiene las cartitas, el número de WhatsApp y los mp3. Si el repo es público, cualquiera puede leerlo en GitHub.
En GitHub → Settings → «Change repository visibility» → Private. Vercel sigue publicando igual la página.

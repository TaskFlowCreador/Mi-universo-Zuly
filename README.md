# Mi Universo, Zuly 💗

Un rincón hecho de canciones, cartitas, vales y tiempo juntos.
Página estática (sin servidor ni base de datos): se publica sola en Vercel cada vez que se sube un cambio a GitHub.

## Qué hay en cada carpeta

```
index.html          la página (solo estructura)
manifest.json       datos para instalarla como app
sw.js               modo sin internet (guarda una copia de la página)
.vercelignore       lista de archivos que NO se publican (borradores, herramientas, este README)
css/
  app.css           nuestros estilos (colores, animaciones, celular y PC)
  tailwind.css      utilidades de Tailwind ya generadas (no se edita a mano)
js/                 el código, un archivo por tema: player, letters, vales, reasons, trophies, editor...
data/               ⭐ AQUÍ se agrega contenido nuevo
  config.js           fecha de inicio, fecha del compromiso, WhatsApp, cumpleaños, carpeta del audio
  songs.js            las canciones (una línea por canción)
  cartitas.js         las cartitas (su código vive en js/letters.js; no los confundas)
  vales.js            los vales
  reasons.js          las frases de «Una razón para amarte»
  emergency.js        el mensaje de "abrir solo en caso de emergencia"
  lyrics/             una letra sincronizada por canción (.json)
icons/              iconos de la app
audio/              los mp3 (opcional, ver más abajo)
borradores/         cartitas a medias e ideas (privado: no se publica)
tools/
  check.js            revisa que todo esté bien antes de subir
  css-build/          solo si algún día cambias clases de diseño (ver el final)
```

## Agregar una canción 🎵

1. Sube el `.mp3` (junto al `index.html`, o a la carpeta `audio/` si `carpetaAudio` es `'audio/'`).
2. En `data/songs.js` copia la última línea, pégala al final y cambia los datos:
   ```js
   { file: "23-mi-cancion.mp3", title: "Mi canción", artist: "Artista", emoji: "💖", color: "#ff4f81" },
   ```
   Opcional: `nota: "Esta sonaba cuando..."` muestra una dedicatoria bajo el título. **Una frase tuya por canción vale más que cualquier función.**
3. Agrégala **al final** de la lista.
4. La letra va aparte (siguiente sección). Mientras no exista, la página dice «la letra está por llegar».

## Agregar la letra sincronizada 🎤

Abre la página con `?editor` al final del link (ej. `https://mi-universo-zuly.vercel.app/?editor`). Ella no ve ese botón.

- **Camino rápido:** busca la canción en [lrclib.net](https://lrclib.net), copia la letra con tiempos (formato `.lrc`, se ve así: `[01:23.45] texto`) y pégala en el editor → «Cargar líneas». Queda lista al instante.
- **Camino manual:** pega la letra normal, pon a sonar la canción y toca «Marcar línea» (o la tecla Enter) cuando empieza cada renglón.

Al terminar toca **Descargar archivo**: te baja un `.json` con el nombre exacto que necesita. Súbelo a `data/lyrics/`. Listo.
Si la letra tiene traducción, cada línea puede llevar `"translation": "..."` (mira `data/lyrics/10-promise-romeo-santos.json`).

> Los tiempos de una letra `.lrc` dependen de la versión de la canción. Si tu mp3 es otra versión, pruébala en el karaoke y corrige con el modo manual.

## Agregar una cartita 💌

En `data/cartitas.js`, copia el último bloque `{ ... }`, pégalo al final (con coma después del anterior) y cambia el texto.

```js
{
  emoji: "💞", title: "Título de la cartita", sign: "Te amo, mi Zuly 💞",
  fecha: "2026-11-26",
  text: `Mi Zuly, ...

  Otro párrafo (deja una línea en blanco).`
},
```

- **`fecha`** (opcional): el día en que la escribiste. Se ve en la tarjeta y dentro de la cartita («Escrita el 26 de noviembre de 2026»). Con los años se vuelve un diario de ustedes. Las cartitas viejas no tienen fecha y no se inventa ninguna: si recuerdas cuándo las escribiste, agrégala.
- **`unlockAt: "2026-11-30"`** (opcional): la cartita aparece con candado 🔒 hasta ese día y se abre sola. Sirve para dejar listas sorpresas: su cumpleaños, cada mesiversario (día 30), Navidad, Año Nuevo, el aniversario...
- **Cápsula del tiempo:** es una cartita con `unlockAt` dentro de un año.
- Las cartitas nuevas se marcan con ✦ «Nueva» y con un número en la pestaña, hasta que ella las lea.
- `acrostico: true` resalta la primera letra de cada párrafo al terminar de escribirse.
- Agrega siempre **al final**: el orden guarda cuáles ya leyó.
- Las que estén a medias déjalas en `borradores/` (no se publican). Ahí hay una plantilla.

## Agregar un vale 🎟️

En `data/vales.js` agrega una línea al final: `{ emoji: '🍦', text: 'Vale por ...' },`
Con `desde: '2026-12-24'` el vale aparece con candado hasta ese día (vales de Navidad, de cumpleaños...).

## «Una razón para amarte» 💗

Las frases están en `data/reasons.js`. **Las que vienen son de ejemplo: reemplázalas por las tuyas** (lo más personal es lo que más se siente).
Cada vez que ella entra, la primera razón es la «razón de hoy» (cambia sola cada día); después salen otras, dando prioridad a las que no ha visto. Si las descubre todas, gana un trofeo.
Agrega siempre al final de la lista.

## Ajustes sueltos ⚙️

`data/config.js`: fecha de inicio del contador, número de WhatsApp, mensajes, cumpleaños y carpeta de los mp3.

## Revisar antes de subir ✅

Si tienes [Node.js](https://nodejs.org) instalado, abre una terminal en la carpeta del proyecto y corre:

```
node tools/check.js
```

Te avisa si falta un mp3 o una letra, si hay una canción repetida, una fecha mal escrita (`AAAA-MM-DD`), una coma que falta, etc.

## Lo que hace solo

- Los trofeos de «todas las canciones / cartitas / vales / razones» se ajustan solos al agregar contenido.
- Los contadores de las pestañas, «Nuestras N canciones» y los avisos de aniversario, mesiversario, cumpleaños y **hitos** (cada 500 días desde el día 1.000) se calculan con lo que haya en `data/` y `config.js`. En el encabezado se ve el próximo hito.
- **Canción de hoy** (✦ en la lista): cambia sola cada día.
- **Favoritas** (♡), **temporizador para dormir** (🌙, 15/30/60 min con bajada suave de volumen) y **letra a pantalla completa** (⛶).

## Cómo se ve

- **Celular:** barra inferior con las cuatro secciones, mini-reproductor que aparece cuando el grande no se ve, cartitas en cuadrícula, letra a pantalla completa (el botón «atrás» la cierra), deslizar el disco a los lados para cambiar de canción, controles en la pantalla de bloqueo. Botones de mínimo 44 px y respeto de la muesca (`safe-area`).
- **PC:** pestañas arriba y música en tres columnas (lista | reproductor | letra). Atajos: `Espacio` pausa · `←` `→` ±5 s · `N` siguiente · `P` anterior · `M` silencio · `S` aleatorio · `F` favorita · `L` letra grande · `Esc` cierra.
- **Instalar como app:** en Android/PC aparece el botón «Tener la página como app». En iPhone: Safari → Compartir → «Añadir a pantalla de inicio».
- **Sin internet:** después de visitarla dos veces, las cartitas, vales, trofeos y letras abren aunque no haya señal. La música sí necesita internet. Con internet siempre carga la versión más nueva.

## Probar en tu PC antes de subir

Abre una terminal en esta carpeta y ejecuta `python -m http.server 8000` (o `npx serve`), luego entra a http://localhost:8000.
No sirve abrir `index.html` con doble clic: las letras se cargan aparte y el navegador lo bloquea.

## Mp3 más livianos (opcional)

Con [ffmpeg](https://ffmpeg.org) puedes bajar el peso sin que se note en celular:

```
ffmpeg -i original.mp3 -b:a 128k nuevo.mp3
```

Pesan menos, cargan más rápido con datos móviles y el repositorio no crece tanto.

## Si algún día cambias el diseño (clases de Tailwind)

`css/tailwind.css` solo trae las clases que la página usa. Si agregas clases nuevas en `index.html` o en `js/`:

```
cd tools/css-build
npm install
npm run build
```

Agregar canciones, cartitas, vales, razones o letras **no** necesita esto.

## Privacidad (recomendado)

Este repositorio tiene las cartitas, el número de WhatsApp y los mp3. Si el repo es público, cualquiera puede leerlo en GitHub.
En GitHub → Settings → «Change repository visibility» → Private. Vercel sigue publicando igual la página.
Ojo: la **página publicada** sí es abierta para quien tenga el link. `borradores/`, `tools/` y este README no se publican (`.vercelignore`).

## Ideas que siguen pendientes

Línea de tiempo con fotos, mapa de lugares, notas de voz y listas de reproducción propias («para dormir», «para bailar»). Necesitan material tuyo (fotos, audios, lugares) y se pueden sumar cuando lo tengas.

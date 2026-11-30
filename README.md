# Nuestro Adviento

Calendario de Adviento digital para dos. HTML + CSS + JavaScript puro: sin frameworks, sin servicios externos, sin instalar nada.

## Estructura

```
nuestro-adviento/
├── index.html           ← estructura de la página
├── css/styles.css       ← diseño y animaciones
├── js/
│   ├── gifts-data.js    ← ★ AQUÍ pones tus 24 regalos (único archivo que debes editar)
│   └── app.js           ← lógica (fechas, calendario, modal, nieve, música)
├── img/                 ← tus fotos
├── video/               ← tus videos
└── audio/               ← tu música (opcional)
```

## Cómo ejecutarlo

**Opción rápida:** abre `index.html` con doble clic en tu navegador. Funciona sin servidor.

**Opción recomendada para publicarlo** (para que ella/él lo abra desde su celular): sube la carpeta completa a un hosting estático gratuito (GitHub Pages, Netlify, Cloudflare Pages) y comparte el enlace.

Para probarlo en local con servidor: `python3 -m http.server` dentro de la carpeta y abre `http://localhost:8000`.

## Cómo agregar tus regalos

Abre **`js/gifts-data.js`**. Cada día tiene una línea como esta:

```js
{ dia: 1, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },
```

Ejemplo con la forma de llenarlo (los textos son solo para mostrar el formato):

```js
{
  dia: 7,
  titulo: 'TU TÍTULO',
  mensaje: 'TU MENSAJE\nUsa \\n para un salto de línea.',
  tipo: 'imagen',
  media: 'img/dia07.jpg',
  mediaAlt: 'Descripción breve de la foto',
  habilitado: true,
  extras: [
    { tipo: 'texto',  contenido: 'Un párrafo adicional' },
    { tipo: 'video',  src: 'video/dia07.mp4' },
    { tipo: 'video',  src: 'https://www.youtube.com/watch?v=XXXXXXXXXXX' },
    { tipo: 'enlace', texto: 'Abrir mi sorpresa', url: 'https://...' },
    { tipo: 'boton',  texto: 'Pulsa aquí', accion: 'corazones' }
  ]
},
```

| Campo | Qué hace |
|---|---|
| `titulo` | Título del regalo |
| `mensaje` | Texto principal |
| `tipo` | `'texto'`, `'imagen'`, `'video'`, `'enlace'` o `'mixto'` (ayuda a interpretar `media`) |
| `media` | Imagen, video (archivo, YouTube o Vimeo) o enlace principal |
| `habilitado` | `false` mantiene el regalo bloqueado aunque ya sea su día (útil si aún no lo terminas) |
| `extras` | Bloques adicionales: `texto`, `imagen`, `video`, `enlace`, `boton` |

Los botones (`boton`) admiten `accion: 'corazones'` (lluvia de corazones) o `accion: 'enlace'` con `url`.

Los regalos que dejes vacíos muestran un marcador discreto ("Aquí irá la sorpresa de este día").

También en ese archivo:
- **`mensajeFinal`**: título y mensaje que aparecen al abrir los 24 regalos.
- **`musica`**: ruta a tu propio audio (ej. `'audio/musica.mp3'`). Si lo dejas vacío, el navegador toca una melodía navideña simple de dominio público (Jingle Bells). Nunca suena sola: solo al pulsar el botón.
- **`anio`**: `null` usa el año actual (en enero sigue mostrando el calendario del año anterior).

## Cómo funciona el bloqueo por fecha

- Usa el **día del calendario local del dispositivo** (año, mes y día), no diferencias de milisegundos, así que las zonas horarias y el horario de verano no lo rompen.
- Cada clic **vuelve a calcular** si el día ya llegó. Quitar el candado en el inspector, cambiar `data-day` o editar el `localStorage` no sirve: los días futuros siguen cerrados y no cuentan en el progreso.
- Los días ya llegados siguen disponibles para abrirlos o volver a verlos. Del 25 al 31 de diciembre quedan todos disponibles.
- El progreso se guarda en `localStorage` (por año), así que sobrevive a recargas.
- Si la página queda abierta al cambiar de día, el nuevo regalo se desbloquea solo.

**Límite honesto:** al ser una página sin servidor, la fecha sale del reloj del dispositivo. Quien cambie la fecha de su teléfono/computadora podría adelantar regalos. Para una sorpresa entre dos personas basta, pero no es infalible.

## Probar antes de entregarlo

En `gifts-data.js`, pon `fechaDePrueba: '2026-12-10'` para simular esa fecha (guarda el progreso aparte del real). **Vuelve a ponerlo en `null`** antes de compartirlo.

## Notas

- Las fotos y videos deben estar dentro de la carpeta (`img/`, `video/`) y subirse junto con el resto al publicar.
- Los enlaces solo aceptan `http(s)`, `mailto:` y `tel:`.
- Respeta la preferencia de "reducir movimiento" del sistema.

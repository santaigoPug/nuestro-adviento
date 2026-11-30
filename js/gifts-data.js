/* =====================================================================
   NUESTRO ADVIENTO  ·  ARCHIVO DE CONTENIDO
   ---------------------------------------------------------------------
   ESTE ES EL ÚNICO ARCHIVO QUE NECESITAS EDITAR para poner tus regalos.
   No toques js/app.js a menos que quieras cambiar el funcionamiento.

   1) CONFIGURACIÓN GENERAL  → objeto ADVIENTO_CONFIG (aquí abajo)
   2) LOS 24 REGALOS         → lista ADVIENTO_GIFTS (más abajo)

   CAMPOS DE CADA REGALO
   ---------------------
   dia         Número del día (1 a 24). No lo cambies.
   titulo      Título que verá al abrir el regalo.
   mensaje     Texto principal. Usa \n para saltos de línea.
   tipo        'texto' | 'imagen' | 'video' | 'enlace' | 'mixto'
               (indica qué recurso principal usa; informativo y para claridad)
   media       Ruta o URL del recurso principal:
                 - imagen: 'img/dia01.jpg'
                 - video:  'video/dia01.mp4'  o un enlace de YouTube/Vimeo
               Deja '' si no hay.
   mediaAlt    Texto alternativo de la imagen (descripción breve).
   habilitado  true  = el regalo funciona normalmente.
               false = el regalo queda bloqueado incluso en su fecha
                       (útil si aún no lo terminas de preparar).
   extras      Lista de bloques adicionales que se muestran debajo.
               Tipos de bloque disponibles:
                 { tipo: 'texto',  contenido: 'Un párrafo' }
                 { tipo: 'imagen', src: 'img/foto.jpg', alt: 'descripción' }
                 { tipo: 'video',  src: 'video/clip.mp4' }
                 { tipo: 'enlace', texto: 'Abrir mi sorpresa', url: 'https://...' }
                 { tipo: 'boton',  texto: 'Pulsa aquí', accion: 'corazones' }
                 { tipo: 'boton',  texto: 'Ir al enlace', accion: 'enlace', url: 'https://...' }

   Si un regalo no tiene título, mensaje, media ni extras, se mostrará
   un marcador vacío (nada inventado).
   ===================================================================== */

/* ---------------------------------------------------------------------
   1) CONFIGURACIÓN GENERAL
   --------------------------------------------------------------------- */
window.ADVIENTO_CONFIG = {

  /* Año del calendario. null = usa el año actual del dispositivo. */
  anio: null,

  /* Música opcional: ruta a tu propio archivo (por ejemplo 'audio/musica.mp3').
     Si lo dejas '' se usa una melodía navideña simple generada por el navegador.
     Nunca se reproduce sola: solo al pulsar el botón de música. */
  musica: '',

  /* MENSAJE ESPECIAL AL COMPLETAR LOS 24 DÍAS */
  mensajeFinal: {
    titulo:  'Nuestra primera navidad juntos <3',          // ← escribe aquí el título final
    mensaje: ''           // ← escribe aquí tu mensaje final (\n = salto de línea)
  },

  /* SOLO PARA PROBAR: simula una fecha con formato 'AAAA-MM-DD'
     (ejemplo: '2026-12-10'). Mientras esté activa, el progreso se guarda
     aparte del real. DÉJALO EN null cuando se lo entregues. */
  fechaDePrueba: null
};

/* ---------------------------------------------------------------------
   2) LOS 24 REGALOS  ← EDITA AQUÍ
   --------------------------------------------------------------------- */
window.ADVIENTO_GIFTS = [

  /* ── DÍA 1 ── */
  { dia: 1,  titulo: 'Nuestro amor', mensaje: 'Todo a tu lado es mucho mejor. Te amo, gei.', tipo: 'imagen', media: '/img/IMG_20261002_234507_784.png', mediaAlt: 'us', habilitado: true, extras: [] },

  /* ── DÍA 2 ── */
  { dia: 2,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 3 ── */
  { dia: 3,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 4 ── */
  { dia: 4,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 5 ── */
  { dia: 5,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 6 ── */
  { dia: 6,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 7 ── */
  { dia: 7,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 8 ── */
  { dia: 8,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 9 ── */
  { dia: 9,  titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 10 ── */
  { dia: 10, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 11 ── */
  { dia: 11, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 12 ── */
  { dia: 12, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 13 ── */
  { dia: 13, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 14 ── */
  { dia: 14, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 15 ── */
  { dia: 15, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 16 ── */
  { dia: 16, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 17 ── */
  { dia: 17, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 18 ── */
  { dia: 18, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 19 ── */
  { dia: 19, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 20 ── */
  { dia: 20, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 21 ── */
  { dia: 21, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 22 ── */
  { dia: 22, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 23 ── */
  { dia: 23, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] },

  /* ── DÍA 24 ── */
  { dia: 24, titulo: '', mensaje: '', tipo: 'texto', media: '', mediaAlt: '', habilitado: true, extras: [] }

];

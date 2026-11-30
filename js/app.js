/* =====================================================================
   NUESTRO ADVIENTO · LÓGICA
   ---------------------------------------------------------------------
   No necesitas editar este archivo para poner tus regalos:
   el contenido vive en js/gifts-data.js.

   ÍNDICE
   1. Utilidades (almacenamiento, fechas, seguridad de URLs)
   2. Lógica de fechas  ← aquí se decide qué regalos están disponibles
   3. Calendario (render y clics)
   4. Modal del regalo y bloques de contenido
   5. Efectos (destellos/corazones, nieve)
   6. Música
   7. Cuenta regresiva, progreso y arranque
   ===================================================================== */
(function () {
  'use strict';

  var CFG   = window.ADVIENTO_CONFIG || {};
  var GIFTS = window.ADVIENTO_GIFTS  || [];
  var TOTAL = 24;

  /* ===================================================================
     1. UTILIDADES
     =================================================================== */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  /* --- Almacenamiento seguro (si localStorage falla, usa memoria) --- */
  var memory = {};
  var store = {
    get: function (k) {
      try { var v = window.localStorage.getItem(k); return v === null ? (memory[k] || null) : v; }
      catch (e) { return memory[k] || null; }
    },
    set: function (k, v) {
      memory[k] = v;
      try { window.localStorage.setItem(k, v); } catch (e) { /* modo privado: se ignora */ }
    }
  };

  /* --- Fecha de prueba opcional (ADVIENTO_CONFIG.fechaDePrueba) --- */
  var TEST = null;
  (function () {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(CFG.fechaDePrueba || '');
    if (m) TEST = { y: +m[1], m: +m[2], d: +m[3] };
  })();

  /* "Ahora" según la hora LOCAL del dispositivo.
     Con fecha de prueba se conserva la hora real pero se cambia el día. */
  function getNow() {
    var n = new Date();
    if (!TEST) return n;
    return new Date(TEST.y, TEST.m - 1, TEST.d, n.getHours(), n.getMinutes(), n.getSeconds());
  }

  /* Año del calendario. Si no se configura, se usa el año actual
     (en enero se sigue mostrando el calendario del año anterior). */
  function getCalYear() {
    if (CFG.anio) return +CFG.anio;
    var n = getNow();
    return n.getMonth() === 0 ? n.getFullYear() - 1 : n.getFullYear();
  }

  /* Solo se permiten URLs http(s) (y mailto/tel en enlaces) o rutas relativas. */
  function safeUrl(u, allowContact) {
    if (typeof u !== 'string' || !u.trim()) return null;
    u = u.trim();
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) return u;           // ruta relativa
    try {
      var p = new URL(u).protocol;
      if (p === 'http:' || p === 'https:') return u;
      if (allowContact && (p === 'mailto:' || p === 'tel:')) return u;
    } catch (e) { /* URL inválida */ }
    return null;
  }

  /* Crea un elemento con texto seguro (nunca innerHTML) */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  /* ===================================================================
     2. LÓGICA DE FECHAS  (la única fuente de verdad)
     ---------------------------------------------------------------------
     Se compara el DÍA DEL CALENDARIO local (año, mes, día) y no
     milisegundos, así el cambio de zona horaria u horario de verano
     no afecta. Los clics NO confían en las clases del HTML: cada
     intento de abrir vuelve a calcular aquí si el día ya llegó.
     =================================================================== */

  /* Devuelve hasta qué día (0–24) está desbloqueado hoy. */
  function unlockedUpTo() {
    var n = getNow(), y = n.getFullYear(), m = n.getMonth() + 1, d = n.getDate();
    var cal = getCalYear();
    if (y < cal) return 0;                 // todavía no llega el año del calendario
    if (y > cal) return TOTAL;             // el calendario ya terminó: todo visible
    if (m < 12)  return 0;                 // antes de diciembre
    return Math.min(d, TOTAL);             // diciembre: hasta el día de hoy (máx. 24)
  }

  /* ¿Se puede abrir este día AHORA MISMO? */
  function canOpen(day) {
    if (!(day >= 1 && day <= TOTAL) || Math.floor(day) !== day) return false;
    if (day > unlockedUpTo()) return false;
    var g = getGift(day);
    return !(g && g.habilitado === false);
  }

  function getGift(day) {
    for (var i = 0; i < GIFTS.length; i++) if (GIFTS[i] && GIFTS[i].dia === day) return GIFTS[i];
    return null;
  }

  /* --- Progreso guardado (localStorage) --- */
  function storeKey() { return 'nuestro-adviento:v1:' + getCalYear() + (TEST ? ':prueba' : ''); }

  function loadState() {
    var s = { opened: [], finalSeen: false };
    try {
      var raw = JSON.parse(store.get(storeKey()) || '{}');
      if (Array.isArray(raw.opened)) {
        raw.opened.forEach(function (n) {
          if (typeof n === 'number' && n >= 1 && n <= TOTAL && Math.floor(n) === n && s.opened.indexOf(n) < 0) s.opened.push(n);
        });
      }
      s.finalSeen = raw.finalSeen === true;
    } catch (e) { /* datos dañados: se reinicia */ }
    return s;
  }
  var state = loadState();
  function saveState() { store.set(storeKey(), JSON.stringify(state)); }

  /* Solo cuentan como abiertos los días que realmente están desbloqueados
     (así, editar localStorage a mano no sirve para saltarse la fecha). */
  function isOpened(day) { return state.opened.indexOf(day) >= 0 && day <= unlockedUpTo(); }
  function openedCount() {
    var up = unlockedUpTo();
    return state.opened.filter(function (d) { return d <= up; }).length;
  }

  /* ===================================================================
     3. CALENDARIO
     =================================================================== */
  var calEl = $('#calendar');
  var busy = false;               // evita dobles clics durante la animación
  var lastUnlocked = -1;          // para detectar el cambio de día

  function lockSvg() {
    var s = svgEl('svg', { viewBox: '0 0 16 16', width: '16', height: '16', 'aria-hidden': 'true' });
    s.appendChild(svgEl('rect', { x: '3', y: '7', width: '10', height: '7', rx: '1.5', fill: 'currentColor' }));
    s.appendChild(svgEl('path', { d: 'M5 7V5a3 3 0 0 1 6 0v2', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6' }));
    return s;
  }
  function bowSvg() {
    var s = svgEl('svg', { class: 'door-bow', viewBox: '0 0 40 22', 'aria-hidden': 'true' });
    s.appendChild(svgEl('path', { d: 'M20 18 C10 2 0 6 6 14 C10 19 16 18 20 18Z M20 18 C30 2 40 6 34 14 C30 19 24 18 20 18Z' }));
    s.appendChild(svgEl('circle', { cx: '20', cy: '16', r: '3.2' }));
    return s;
  }

  function renderCalendar() {
    var up = unlockedUpTo();
    lastUnlocked = up;
    calEl.textContent = '';

    for (var day = 1; day <= TOTAL; day++) {
      var available = day <= up && canOpen(day);
      var opened = isOpened(day);
      var isToday = day === up && up < TOTAL + 1 && available && !opened && up === todayDayNumber();

      var b = el('button', 'door v' + ((day - 1) % 6) + ' shape-' + ['none', 'round', 'tall', 'bevel'][day % 4]);
      b.type = 'button';
      b.setAttribute('data-day', day);
      if (!available) b.classList.add('locked');
      if (opened)     b.classList.add('opened');
      if (isToday)    b.classList.add('today');
      b.setAttribute('aria-label', 'Día ' + day + ': ' + (!available ? 'bloqueado' : opened ? 'abierto' : 'disponible'));

      b.appendChild(el('span', 'gift-box'));
      b.appendChild(bowSvg());
      b.appendChild(el('span', 'door-num', String(day)));

      var ico = el('span', 'door-ico');
      if (!available) ico.appendChild(lockSvg());
      else if (opened) ico.textContent = '♥';
      else ico.textContent = '✦';
      ico.setAttribute('aria-hidden', 'true');
      b.appendChild(ico);

      calEl.appendChild(b);
    }
    updateHint();
    updateProgress();
  }

  /* Día de diciembre que corresponde a hoy (0 si no estamos en diciembre del año del calendario) */
  function todayDayNumber() {
    var n = getNow();
    return (n.getFullYear() === getCalYear() && n.getMonth() === 11 && n.getDate() <= TOTAL) ? n.getDate() : 0;
  }

  function updateHint() {
    var hint = $('#cal-hint'), up = unlockedUpTo(), t = todayDayNumber();
    if (up === 0)        hint.textContent = 'El primer regalo se abre el 1 de diciembre.';
    else if (t && !isOpened(t) && canOpen(t)) hint.textContent = 'Hoy puedes abrir el regalo del día ' + t + '.';
    else if (up >= TOTAL && openedCount() < TOTAL) hint.textContent = 'Ya puedes abrir todos los regalos que te faltan.';
    else                 hint.textContent = 'Cada regalo se abre únicamente en su día.';
  }

  /* Clic en una casilla (delegado) */
  calEl.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.door');
    if (!btn || busy) return;
    var day = parseInt(btn.getAttribute('data-day'), 10);

    /* VALIDACIÓN: se ignora cómo se vea la casilla; solo cuenta la fecha. */
    if (!canOpen(day)) {
      btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
      renderIfOutdated();
      return;
    }

    busy = true;
    var r = btn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 14);
    btn.classList.add('opening');

    setTimeout(function () {
      busy = false;
      if (!canOpen(day)) { renderCalendar(); return; }   // doble verificación al terminar la animación
      if (state.opened.indexOf(day) < 0) { state.opened.push(day); saveState(); }
      renderCalendar();
      showGift(day);
    }, 650);
  });

  /* Si el día cambió mientras la página estaba abierta, se refresca */
  function renderIfOutdated() { if (unlockedUpTo() !== lastUnlocked) renderCalendar(); }

  /* ===================================================================
     4. MODAL DEL REGALO
     =================================================================== */
  var modal = $('#modal'), finalModal = $('#final');
  var lastFocus = null, pendingFinal = false;

  function showGift(day) {
    if (!canOpen(day)) return;                       // última barrera
    var g = getGift(day) || {};
    var date = new Date(getCalYear(), 11, day);
    var fmt;
    try { fmt = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date); }
    catch (e) { fmt = day + ' de diciembre'; }
    fmt = fmt.charAt(0).toUpperCase() + fmt.slice(1);     // "sábado, 5 de…" → "Sábado, 5 de…"

    $('#gift-day').textContent = 'Día ' + day;
    $('#gift-date').textContent = fmt;

    var title = $('#gift-title');
    title.textContent = g.titulo || '';
    title.hidden = !g.titulo;

    buildContent($('#gift-content'), g);

    /* Si este regalo completa los 24, el mensaje final se mostrará al cerrar */
    pendingFinal = openedCount() === TOTAL && !state.finalSeen;

    openModal(modal);
    burst(window.innerWidth / 2, window.innerHeight * 0.38, 22);
  }

  function showFinal() {
    var f = CFG.mensajeFinal || {};
    var t = $('#final-title');
    t.textContent = f.titulo || '';
    t.hidden = !f.titulo;
    var box = $('#final-content');
    box.textContent = '';
    if (f.mensaje) box.appendChild(el('p', null, f.mensaje));
    else if (!f.titulo) box.appendChild(el('p', 'placeholder', 'Aquí irá tu mensaje final (js/gifts-data.js → mensajeFinal).'));
    state.finalSeen = true; saveState();
    openModal(finalModal);
    burst(window.innerWidth / 2, window.innerHeight * 0.35, 40);
  }

  /* --- Apertura / cierre con manejo de foco y teclado --- */
  function openModal(m) {
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    var card = $('.modal-card', m);
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
  }
  function closeModal(m) {
    if (m.hidden) return;
    m.hidden = true;
    document.body.style.overflow = '';
    if (m === modal && pendingFinal) { pendingFinal = false; setTimeout(showFinal, 250); return; }
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }
  [modal, finalModal].forEach(function (m) {
    m.addEventListener('click', function (ev) { if (ev.target.closest('[data-close]')) closeModal(m); });
  });
  document.addEventListener('keydown', function (ev) {
    var open = !modal.hidden ? modal : (!finalModal.hidden ? finalModal : null);
    if (!open) return;
    if (ev.key === 'Escape') { closeModal(open); return; }
    if (ev.key === 'Tab') {                           // mantiene el foco dentro del modal
      var f = open.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });

  /* --- Construcción del contenido (texto, imagen, video, enlace, botón) --- */
  function buildContent(box, g) {
    box.textContent = '';
    var added = 0;

    if (g.mensaje) { box.appendChild(el('p', null, g.mensaje)); added++; }
    if (g.media && addMedia(box, g.media, g.tipo, g.mediaAlt)) added++;

    (Array.isArray(g.extras) ? g.extras : []).forEach(function (b) {
      if (b && addBlock(box, b)) added++;
    });

    if (!added && !g.titulo) {
      box.appendChild(el('p', 'placeholder', 'Aquí irá la sorpresa de este día (js/gifts-data.js).'));
    }
  }

  function addBlock(box, b) {
    switch (b.tipo) {
      case 'texto':
        if (!b.contenido) return false;
        box.appendChild(el('p', null, b.contenido)); return true;
      case 'imagen': return addMedia(box, b.src, 'imagen', b.alt);
      case 'video':  return addMedia(box, b.src, 'video');
      case 'enlace': {
        var u = safeUrl(b.url, true);
        if (!u) return false;
        var a = el('a', 'btn', b.texto || 'Abrir enlace');
        a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer';
        box.appendChild(a); return true;
      }
      case 'boton': {
        var btn = el('button', 'btn', b.texto || 'Pulsa aquí');
        btn.type = 'button';
        if (b.accion === 'corazones') {
          btn.addEventListener('click', function (e) { burst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 24); });
        } else if (b.accion === 'enlace') {
          var url = safeUrl(b.url, true);
          if (!url) return false;
          btn.addEventListener('click', function () { window.open(url, '_blank', 'noopener,noreferrer'); });
        } else { return false; }
        box.appendChild(btn); return true;
      }
    }
    return false;
  }

  /* Detecta el tipo de recurso (por tipo declarado o por extensión/dominio) */
  function addMedia(box, src, tipo, alt) {
    var url = safeUrl(src, false);
    if (!url) return false;

    var embed = videoEmbed(url);
    var isVideoFile = /\.(mp4|webm|ogv|ogg|mov|m4v)(\?|#|$)/i.test(url);
    var isImageFile = /\.(jpe?g|png|gif|webp|avif|svg)(\?|#|$)/i.test(url);

    if (embed) {
      var f = el('iframe');
      f.src = embed; f.title = alt || 'Video';
      f.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', ''); f.loading = 'lazy';
      box.appendChild(f); return true;
    }
    if (tipo === 'video' || isVideoFile) {
      var v = el('video'); v.src = url; v.controls = true; v.preload = 'metadata'; v.playsInline = true;
      box.appendChild(v); return true;
    }
    if (tipo === 'imagen' || isImageFile) {
      var im = el('img'); im.src = url; im.alt = alt || ''; im.loading = 'lazy';
      box.appendChild(im); return true;
    }
    if (tipo === 'enlace' || /^https?:/i.test(url)) {
      var a = el('a', 'btn', alt || 'Abrir enlace');
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      box.appendChild(a); return true;
    }
    return false;
  }

  /* YouTube / Vimeo → URL de inserción (sin cookies de seguimiento) */
  function videoEmbed(url) {
    try {
      var u = new URL(url), h = u.hostname.replace(/^www\./, ''), id;
      if (h === 'youtu.be') id = u.pathname.slice(1);
      else if (h === 'youtube.com' || h === 'm.youtube.com') {
        id = u.searchParams.get('v') || (/^\/(embed|shorts)\/([\w-]+)/.exec(u.pathname) || [])[2];
      } else if (h === 'vimeo.com') {
        id = (/^\/(\d+)/.exec(u.pathname) || [])[1];
        return id ? 'https://player.vimeo.com/video/' + id : null;
      } else return null;
      return id && /^[\w-]{6,20}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    } catch (e) { return null; }
  }

  /* ===================================================================
     5. EFECTOS
     =================================================================== */
  var fx = $('#fx');
  var SPARK = ['✦', '✧', '♥', '♡', '✦'];

  /* Destellos y corazones que suben y se desvanecen */
  function burst(x, y, n) {
    if (fx.childElementCount > 140) return;           // protege el rendimiento
    for (var i = 0; i < n; i++) {
      var s = SPARK[Math.floor(Math.random() * SPARK.length)];
      var p = el('span', 'particle' + (s === '♥' || s === '♡' ? ' heart' : ''), s);
      p.style.left = (x - 9 + (Math.random() - .5) * 30) + 'px';
      p.style.top  = (y - 9 + (Math.random() - .5) * 30) + 'px';
      p.style.fontSize = (12 + Math.random() * 14) + 'px';
      p.style.setProperty('--dx',  ((Math.random() - .5) * 200) + 'px');
      p.style.setProperty('--dy',  (-70 - Math.random() * 130) + 'px');
      p.style.setProperty('--rot', ((Math.random() - .5) * 90) + 'deg');
      p.style.setProperty('--dur', (1.1 + Math.random() * .9) + 's');
      p.style.animationDelay = (Math.random() * .25) + 's';
      p.addEventListener('animationend', function () { this.remove(); });
      fx.appendChild(p);
    }
  }

  /* --- Nieve (canvas) --- */
  var snowCv = $('#snow'), sctx = snowCv.getContext('2d');
  var snowBtn = $('#btn-snow');
  var flakes = [], snowOn = false, raf = 0, sw = 0, sh = 0;

  function sizeSnow() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    sw = window.innerWidth; sh = window.innerHeight;
    snowCv.width = sw * dpr; snowCv.height = sh * dpr;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.max(30, Math.min(110, Math.floor(sw * sh / 14000)));
    flakes = [];
    for (var i = 0; i < count; i++) flakes.push(newFlake(true));
  }
  function newFlake(anywhere) {
    return { x: Math.random() * sw, y: anywhere ? Math.random() * sh : -10,
             r: 1 + Math.random() * 2.6, v: .35 + Math.random() * .9,
             a: Math.random() * Math.PI * 2, w: .004 + Math.random() * .012 };
  }
  function drawSnow() {
    sctx.clearRect(0, 0, sw, sh);
    sctx.fillStyle = 'rgba(255, 250, 240, .85)';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v; f.a += f.w * 12; f.x += Math.sin(f.a) * .45;
      if (f.y > sh + 10 || f.x < -10 || f.x > sw + 10) flakes[i] = newFlake(false);
      sctx.globalAlpha = .45 + f.r / 5;
      sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.2832); sctx.fill();
    }
    sctx.globalAlpha = 1;
    raf = requestAnimationFrame(drawSnow);
  }
  function setSnow(on, save) {
    snowOn = on;
    snowBtn.setAttribute('aria-pressed', String(on));
    if (on) { sizeSnow(); snowCv.classList.add('on'); if (!raf) raf = requestAnimationFrame(drawSnow); }
    else { snowCv.classList.remove('on'); setTimeout(function () { if (!snowOn) { cancelAnimationFrame(raf); raf = 0; sctx.clearRect(0, 0, sw, sh); } }, 850); }
    if (save) store.set('nuestro-adviento:nieve', on ? '1' : '0');
  }
  snowBtn.addEventListener('click', function () { setSnow(!snowOn, true); });
  window.addEventListener('resize', function () { if (snowOn) sizeSnow(); });

  /* ===================================================================
     6. MÚSICA (opcional, nunca se reproduce sola)
     ---------------------------------------------------------------------
     - Si pones tu archivo en ADVIENTO_CONFIG.musica se reproduce ese.
     - Si no, el navegador toca una melodía navideña simple de dominio
       público (Jingle Bells, 1857) sin necesidad de ningún archivo.
     =================================================================== */
  var musicBtn = $('#btn-music'), musicIco = $('.tool-ico', musicBtn);
  var playing = false, audioEl = null, actx = null, loopTimer = 0, nextLoopAt = 0;

  /* [frecuencia Hz, duración en tiempos]  (0 = silencio) */
  var N = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392.00 };
  var MELODY = [
    [N.E,1],[N.E,1],[N.E,2],  [N.E,1],[N.E,1],[N.E,2],
    [N.E,1],[N.G,1],[N.C,1.5],[N.D,.5], [N.E,4],
    [N.F,1],[N.F,1],[N.F,1.5],[N.F,.5], [N.F,1],[N.E,1],[N.E,1],[N.E,.5],[N.E,.5],
    [N.E,1],[N.D,1],[N.D,1],[N.E,1],    [N.D,2],[N.G,2],
    [0,2]
  ];
  var BEAT = .56;

  function scheduleLoop(startAt) {
    var t = startAt;
    MELODY.forEach(function (n) {
      var dur = n[1] * BEAT;
      if (n[0]) tone(n[0], t, dur);
      t += dur;
    });
    nextLoopAt = t;
  }
  /* Tono suave tipo caja de música */
  function tone(freq, t, dur) {
    var o1 = actx.createOscillator(), o2 = actx.createOscillator();
    var g = actx.createGain(), lp = actx.createBiquadFilter();
    o1.type = 'triangle'; o1.frequency.value = freq * 2;
    o2.type = 'sine';     o2.frequency.value = freq * 4;
    lp.type = 'lowpass';  lp.frequency.value = 2600;
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.11, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dur * .95, .15));
    o1.connect(g); o2.connect(g); g.connect(lp); lp.connect(actx.destination);
    o1.start(t); o2.start(t); o1.stop(t + dur + .05); o2.stop(t + dur + .05);
  }

  function startMusic() {
    if (CFG.musica) {
      if (!audioEl) { audioEl = new Audio(); audioEl.src = CFG.musica; audioEl.loop = true; audioEl.volume = .6; }
      var p = audioEl.play();
      if (p && p.catch) p.catch(function () { setMusicUi(false); });
    } else {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return setMusicUi(false);
      if (!actx) {
        actx = new AC();
        scheduleLoop(actx.currentTime + .1);
        loopTimer = setInterval(function () {            // programa la siguiente vuelta antes de que acabe
          if (actx.state === 'running' && actx.currentTime > nextLoopAt - 2) scheduleLoop(nextLoopAt);
        }, 400);
      } else { actx.resume(); }
    }
    setMusicUi(true);
  }
  function pauseMusic() {
    if (audioEl) audioEl.pause();
    if (actx) actx.suspend();
    setMusicUi(false);
  }
  function setMusicUi(on) {
    playing = on;
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.title = on ? 'Pausar música' : 'Música navideña';
    musicIco.textContent = on ? '❚❚' : '♪';
  }
  musicBtn.addEventListener('click', function () { playing ? pauseMusic() : startMusic(); });

  /* ===================================================================
     7. CUENTA REGRESIVA, PROGRESO Y ARRANQUE
     =================================================================== */
  var cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s'), label: $('#countdown-label') };
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function tickCountdown() {
    var now = getNow();
    var xmas = new Date(getCalYear(), 11, 25, 0, 0, 0);   // 25 dic 00:00, hora local
    var diff = xmas - now;
    if (diff <= 0) {
      cd.label.textContent = '¡Feliz Navidad!';
      cd.d.textContent = cd.h.textContent = cd.m.textContent = cd.s.textContent = '00';
      return;
    }
    cd.label.textContent = 'Faltan para Navidad';
    var s = Math.floor(diff / 1000);
    cd.d.textContent = Math.floor(s / 86400);
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600));
    cd.m.textContent = pad(Math.floor(s % 3600 / 60));
    cd.s.textContent = pad(s % 60);
  }

  function updateProgress() {
    var n = openedCount();
    $('#progress-text').textContent = n + ' de ' + TOTAL + ' regalos descubiertos';
    $('#progress-fill').style.width = (n / TOTAL * 100) + '%';
    var bar = $('#progress-bar'); bar.setAttribute('aria-valuenow', n);
    $('#btn-final').hidden = n < TOTAL;
  }
  $('#btn-final').addEventListener('click', showFinal);

  /* Cada segundo: cuenta regresiva y detección del cambio de día */
  setInterval(function () {
    tickCountdown();
    if (unlockedUpTo() !== lastUnlocked) {               // llegó un nuevo día con la página abierta
      renderCalendar();
      var t = $('.door.today');
      if (t) { var r = t.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 16); }
    }
  }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tickCountdown(); renderIfOutdated(); } });

  /* Arranque */
  tickCountdown();
  renderCalendar();
  if (store.get('nuestro-adviento:nieve') === '1') setSnow(true, false);
})();

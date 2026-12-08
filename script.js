'use strict';

/* =============================================================
   ICONO STUDIO BARBER — script.js
   -------------------------------------------------------------
   ÍNDICE
   1. Configuración (datos fáciles de editar)
   2. Utilidades
   3. Servicios y galería
   4. Calendario (mes, día y año)
   5. Horarios
   6. Citas (guardar, mostrar y cancelar)
   7. Apartados (cada botón del menú abre su sección)
   8. Kaiser (mini mascota)
   9. Interfaz general
   10. Arranque
   ============================================================= */


/* =============================================================
   1. CONFIGURACIÓN
   ============================================================= */

/** Servicios. Para agregar uno, añade otro objeto a la lista. */
const SERVICES = [
  { id: 'corte',   icon: '✂️', name: 'Corte de cabello',  price: 150, desc: 'Corte a tu medida con acabado limpio y perfilado.' },
  { id: 'barba-c', icon: '🪒', name: 'Corte + barba',     price: 250, desc: 'El combo completo: cabello y barba en una sola visita.' },
  { id: 'barba',   icon: '🧔', name: 'Arreglo de barba',  price: 120, desc: 'Perfilado a navaja, toalla caliente y aceites.' },
  { id: 'premium', icon: '👑', name: 'Corte premium',     price: 350, desc: 'Asesoría de estilo, lavado, masaje y peinado final.' },
  { id: 'diseno',  icon: '⚡', name: 'Diseño de cabello', price: 200, desc: 'Líneas, grecas y freestyle hechos a mano.' }
];

/**
 * Galería. Para agregar una foto, añade { name, src } (ej. src: 'img/fade.jpg').
 * Si src está vacío se muestra una ilustración de relleno.
 */
const GALLERY = [
  { name: 'Fade',              src: '' },
  { name: 'Taper Fade',        src: '' },
  { name: 'Corte clásico',     src: '' },
  { name: 'Corte moderno',     src: '' },
  { name: 'Diseño de cabello', src: '' },
  { name: 'Barba',             src: '' }
];

/** Horarios disponibles cada día. */
const HOURS = [
  '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM',
  '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'
];

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

/** Apartados del menú. */
const PAGES = ['inicio', 'servicios', 'galeria', 'citas', 'nosotros', 'contacto'];

/** Clave con la que se guardan las citas en el navegador. */
const STORAGE_KEY = 'icono_studio_citas';

/** Frases de Kaiser por apartado (y botón opcional que lleva a otro apartado). */
const KAISER = {
  inicio: {
    tips: ['¡Guau! Soy Kaiser, el dálmata de Icono Studio Barber. ¿Te ayudo a reservar?',
           'Puedes arrastrarme por la pantalla o tocarme para escuchar otro consejo.'],
    action: { label: 'Reservar cita', hash: '#citas' }
  },
  servicios: {
    tips: ['Estos son nuestros servicios. Toca "Reservar" en el que quieras.',
           'El Corte premium incluye masaje y peinado final.'],
    action: { label: 'Ver cortes', hash: '#galeria' }
  },
  galeria: {
    tips: ['Toca cualquier foto para verla en grande.',
           'Cuando encuentres tu estilo, reserva tu cita.'],
    action: { label: 'Reservar cita', hash: '#citas' }
  },
  citas: {
    tips: ['Elige mes, día y hora. Los horarios en rojo ya están ocupados.',
           'Tus citas aparecen abajo, en el registro, y ahí puedes cancelarlas.']
  },
  nosotros: {
    tips: ['En Icono cuidamos cada detalle de tu corte.',
           'Atención personalizada y sin esperas: así trabajamos.'],
    action: { label: 'Contacto', hash: '#contacto' }
  },
  contacto: {
    tips: ['¿Dudas? Escríbenos por WhatsApp con el botón verde.',
           'Te esperamos en la barbería.'],
    action: { label: 'Reservar cita', hash: '#citas' }
  }
};


/* =============================================================
   2. UTILIDADES
   ============================================================= */

/** Atajo para document.getElementById. */
const $ = (id) => document.getElementById(id);

/** Agrega un cero a la izquierda: 5 -> "05". */
const pad = (n) => String(n).padStart(2, '0');

/** Año bisiesto: divisible entre 4, salvo siglos que no lo sean entre 400. */
const isLeap = (year) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/**
 * Días que tiene un mes.
 * @param {number} month 0 = enero ... 11 = diciembre
 * @param {number} year
 */
function daysInMonth(month, year) {
  const days = [31, isLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return days[month];
}

/** Crea un elemento. Usa textContent, así el texto del usuario nunca se interpreta como HTML. */
function createElement(tag, props = {}, text) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Convierte "2026-11-05" en "5 de Noviembre de 2026". */
function formatDate(key) {
  const [year, month, day] = key.split('-');
  return `${Number(day)} de ${MONTHS[month - 1]} de ${year}`;
}

/** Ilustración de relleno (SVG) para fotos de la galería que aún no tienen imagen. */
function placeholderImage(name) {
  const label = name.replace(/[<>&"']/g, '');
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500'>` +
    `<rect width='400' height='500' fill='#1b1b1d'/>` +
    `<circle cx='200' cy='210' r='90' fill='none' stroke='#d8d3c7' stroke-width='3'/>` +
    `<path d='M130 210h140M200 120v180' stroke='#3a3a3d' stroke-width='2'/>` +
    `<text x='200' y='400' fill='#a3a3a8' font-family='Georgia' font-size='24' text-anchor='middle'>${label}</text>` +
    `</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}


/* =============================================================
   3. SERVICIOS Y GALERÍA
   ============================================================= */

/** Dibuja las tarjetas de servicios y llena la lista del formulario. */
function renderServices() {
  const grid = $('servicesGrid');
  const select = $('service');

  select.appendChild(createElement('option', { value: '' }, 'Selecciona un servicio'));

  SERVICES.forEach((service) => {
    const card = createElement('article', { className: 'card' });
    const bookBtn = createElement('a', { className: 'btn btn-sm', href: '#citas' }, 'Reservar');

    bookBtn.addEventListener('click', () => { select.value = service.id; });

    card.append(
      createElement('div', { className: 'icon' }, service.icon),
      createElement('h3', {}, service.name),
      createElement('p', {}, service.desc),
      createElement('div', { className: 'price' }, `$${service.price} MXN`),
      bookBtn
    );

    grid.appendChild(card);
    select.appendChild(createElement('option', { value: service.id }, `${service.name} — $${service.price}`));
  });
}

/** Dibuja las fotos de la galería. */
function renderGallery() {
  const grid = $('galleryGrid');

  GALLERY.forEach((item) => {
    const src = item.src || placeholderImage(item.name);
    const button = createElement('button', { className: 'g-item', type: 'button' });

    button.setAttribute('aria-label', `Ampliar ${item.name}`);
    button.append(
      createElement('img', { src, alt: item.name, loading: 'lazy' }),
      createElement('span', {}, item.name)
    );
    button.addEventListener('click', () => openLightbox(src, item.name));

    grid.appendChild(button);
  });
}

function openLightbox(src, name) {
  $('lbImg').src = src;
  $('lbImg').alt = name;
  $('lbCap').textContent = name;
  $('lightbox').hidden = false;
  $('lbClose').focus();
}

function closeLightbox() {
  $('lightbox').hidden = true;
}


/* =============================================================
   4. CALENDARIO (MES, DÍA Y AÑO)
   ============================================================= */

/** Llena mes y año, y deja seleccionado el día de hoy. */
function initDateSelectors() {
  const now = new Date();

  MONTHS.forEach((month, index) => {
    $('month').appendChild(createElement('option', { value: index }, month));
  });

  // Año actual y los dos siguientes (así también se puede elegir un año bisiesto)
  [0, 1, 2].forEach((offset) => {
    const year = now.getFullYear() + offset;
    $('year').appendChild(createElement('option', { value: year }, year));
  });

  $('month').value = now.getMonth();
  updateDays(now.getDate());
}

/**
 * Recalcula los días según el mes y el año elegidos.
 * Los días que ya pasaron quedan deshabilitados.
 * @param {number} [preferredDay] día que se intenta conservar
 */
function updateDays(preferredDay) {
  const month = Number($('month').value);
  const year = Number($('year').value);
  const totalDays = daysInMonth(month, year);
  const daySelect = $('day');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  daySelect.innerHTML = '';

  for (let day = 1; day <= totalDays; day++) {
    const option = createElement('option', { value: day }, day);
    option.disabled = new Date(year, month, day) < today;
    daySelect.appendChild(option);
  }

  // Conserva el día si existe; si no, usa el último del mes o el primero disponible.
  let pick = Math.min(preferredDay || Number(daySelect.value) || 1, totalDays);
  if (daySelect.options[pick - 1].disabled) {
    const firstFree = [...daySelect.options].find((option) => !option.disabled);
    pick = firstFree ? Number(firstFree.value) : pick;
  }

  daySelect.value = pick;
  state.selectedHour = '';
  renderSlots();
}

/** Fecha elegida en formato "AAAA-MM-DD". */
function currentDateKey() {
  const year = Number($('year').value);
  const month = Number($('month').value);
  const day = Number($('day').value);
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}


/* =============================================================
   5. HORARIOS
   ============================================================= */

/** Estado de la página. */
const state = {
  appointments: [],   // citas registradas
  selectedHour: ''    // hora elegida en el formulario
};

/** Un horario está ocupado si ya hay una cita activa en esa fecha y hora. */
function isBusy(date, time) {
  return state.appointments.some(
    (appt) => appt.date === date && appt.time === time && appt.status === 'Ocupado'
  );
}

/** Dibuja los botones de horario: disponibles, ocupados y el elegido. */
function renderSlots() {
  const container = $('slots');
  const date = currentDateKey();

  container.innerHTML = '';

  HOURS.forEach((hour) => {
    const busy = isBusy(date, hour);
    const selected = hour === state.selectedHour;
    const button = createElement(
      'button',
      { type: 'button', className: 'slot' + (selected ? ' selected' : ''), disabled: busy },
      hour
    );

    button.setAttribute('aria-label', `${hour} ${busy ? 'ocupado' : 'disponible'}`);
    button.addEventListener('click', () => {
      state.selectedHour = hour;
      renderSlots();
    });

    container.appendChild(button);
  });
}


/* =============================================================
   6. CITAS (GUARDAR, MOSTRAR Y CANCELAR)
   ============================================================= */

function loadAppointments() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

function saveAppointments() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.appointments));
  } catch (error) {
    showMessage('No se pudo guardar en este navegador.', 'err');
  }
}

/** Muestra un mensaje bajo el formulario. type: 'ok' | 'err'. */
function showMessage(text, type) {
  const box = $('formMsg');
  box.textContent = text;
  box.className = 'msg ' + (type || '');
}

/** Valida el formulario y registra la cita. */
function handleSubmit(event) {
  event.preventDefault();

  const name = $('name').value.trim().replace(/\s+/g, ' ');
  const phone = $('phone').value.replace(/[\s()-]/g, '');
  const service = SERVICES.find((item) => item.id === $('service').value);
  const date = currentDateKey();
  const hour = state.selectedHour;

  if (name.length < 3)                  return showMessage('Escribe tu nombre completo.', 'err');
  if (!/^\+?\d{10,13}$/.test(phone))    return showMessage('Escribe un teléfono válido de 10 dígitos.', 'err');
  if (!service)                         return showMessage('Selecciona un servicio.', 'err');
  if (!hour)                            return showMessage('Elige una hora disponible.', 'err');

  // Evita reservas duplicadas en la misma fecha y hora
  if (isBusy(date, hour)) {
    renderSlots();
    return showMessage('Ese horario ya fue reservado. Elige otro.', 'err');
  }

  state.appointments.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    phone,
    service: service.name,
    date,
    time: hour,
    status: 'Ocupado'
  });
  saveAppointments();

  const firstName = name.split(' ')[0];
  showMessage(`¡Cita confirmada, ${firstName}! Te esperamos el ${formatDate(date)} a las ${hour}.`, 'ok');
  kaiserSay(`¡Listo, ${firstName}! Te espero el ${formatDate(date)} a las ${hour}.`);

  // Limpia el formulario y conserva la fecha para ver el horario ya ocupado
  const [year, month, day] = date.split('-');
  $('bookingForm').reset();
  $('month').value = Number(month) - 1;
  $('year').value = year;
  updateDays(Number(day));
  renderTable();
}

/** Dibuja el registro de citas. */
function renderTable() {
  const body = $('apptBody');
  body.innerHTML = '';

  if (!state.appointments.length) {
    const row = createElement('tr');
    row.appendChild(createElement('td', { className: 'empty', colSpan: 7 }, 'Aún no hay citas. Reserva la primera arriba.'));
    body.appendChild(row);
    return;
  }

  const sorted = [...state.appointments].sort(
    (a, b) => (a.date + a.time).localeCompare(b.date + b.time)
  );

  sorted.forEach((appt) => {
    const row = createElement('tr');

    [appt.name, appt.phone, appt.service, formatDate(appt.date), appt.time].forEach((value) => {
      row.appendChild(createElement('td', {}, value));
    });

    const statusCell = createElement('td');
    statusCell.appendChild(createElement('span', { className: 'badge ' + appt.status.toLowerCase() }, appt.status));
    row.appendChild(statusCell);

    const actionCell = createElement('td');
    if (appt.status === 'Ocupado') {
      const cancelBtn = createElement('button', { className: 'cancel-btn', type: 'button' }, 'Cancelar');
      cancelBtn.addEventListener('click', () => cancelAppointment(appt.id));
      actionCell.appendChild(cancelBtn);
    }
    row.appendChild(actionCell);

    body.appendChild(row);
  });
}

/** Cancela una cita y libera su horario. */
function cancelAppointment(id) {
  const appt = state.appointments.find((item) => item.id === id);
  if (!appt || !confirm(`¿Cancelar la cita de ${appt.name}?`)) return;

  appt.status = 'Cancelado';
  saveAppointments();
  renderTable();
  renderSlots();

  showMessage('Cita cancelada. El horario vuelve a estar disponible.', 'ok');
  kaiserSay('Cita cancelada. Ese horario ya quedó libre otra vez.');
}


/* =============================================================
   7. APARTADOS (cada botón del menú abre su sección)
   ============================================================= */

/** Muestra solo el apartado indicado en la dirección (#servicios, #citas...). */
function showPage() {
  let id = location.hash.slice(1);

  if (id === 'registro') id = 'citas';        // el registro se muestra junto con las citas
  if (!PAGES.includes(id)) id = 'inicio';     // sin apartado válido, se muestra el inicio

  document.querySelectorAll('.page').forEach((section) => {
    const isActive = section.id === id || (id === 'citas' && section.id === 'registro');
    section.classList.toggle('active', isActive);
  });

  document.querySelectorAll('.nav a:not(.btn)').forEach((link) => {
    link.classList.toggle('current', link.getAttribute('href') === '#' + id);
  });

  window.scrollTo(0, 0);
  kaiserGreet(id);
}


/* =============================================================
   8. KAISER (MINI MASCOTA: DÁLMATA QUE PASEA POR LA PÁGINA)
   ============================================================= */

const KAISER_SPEED = 90;        // velocidad al caminar (píxeles por segundo)
const KAISER_MARGIN = 8;        // distancia mínima a los bordes de la pantalla
const HEADER_HEIGHT = 72;       // Kaiser no se mete debajo del menú

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const kaiser = {
  x: 0,                 // posición actual (esquina superior izquierda)
  y: 0,
  face: 'right',        // hacia dónde mira
  page: 'inicio',       // apartado actual
  tip: 0,               // consejo actual
  roaming: true,        // ¿puede pasear solo?
  pauseUntil: 0,        // no pasea hasta esta hora (ms) después de arrastrarlo
  lastDragEnd: 0,       // para no confundir un arrastre con un clic
  bubbleTimer: null,
  walkTimer: null,
  roamTimer: null,
  drag: null            // datos del arrastre en curso
};

/* ---------- Posición y movimiento ---------- */

/** Tamaño actual de Kaiser. */
function kaiserSize() {
  const rect = $('kaiser').getBoundingClientRect();
  return { w: rect.width, h: rect.height };
}

/** Mantiene a Kaiser dentro de la pantalla (y debajo del menú). */
function kaiserClamp(x, y) {
  const { w, h } = kaiserSize();
  return {
    x: Math.min(Math.max(x, KAISER_MARGIN), window.innerWidth - w - KAISER_MARGIN),
    y: Math.min(Math.max(y, HEADER_HEIGHT + KAISER_MARGIN), window.innerHeight - h - KAISER_MARGIN)
  };
}

/** Hacia dónde mira: 'left' o 'right'. */
function kaiserFace(direction) {
  kaiser.face = direction;
  $('kaiser').dataset.face = direction;
}

/** Acomoda el globo para que nunca se salga de la pantalla. */
function kaiserLayoutBubble() {
  const isPhone = window.innerWidth <= 520;
  const bubbleWidth = Math.min(isPhone ? 210 : 240, window.innerWidth - 2 * KAISER_MARGIN);
  const left = Math.min(Math.max(kaiser.x, KAISER_MARGIN), window.innerWidth - bubbleWidth - KAISER_MARGIN);

  $('kBubble').style.maxWidth = bubbleWidth + 'px';
  $('kBubble').style.left = (left - kaiser.x) + 'px';
  $('kaiser').classList.toggle('bubble-below', kaiser.y < 170);
}

/**
 * Lleva a Kaiser a un punto de la pantalla.
 * @param {boolean} animate si es false, lo coloca de golpe
 */
function kaiserMoveTo(x, y, animate = true) {
  const root = $('kaiser');
  const from = root.getBoundingClientRect();
  const target = kaiserClamp(x, y);
  const distance = Math.hypot(target.x - from.left, target.y - from.top);

  clearTimeout(kaiser.walkTimer);

  if (!animate || prefersReducedMotion || distance < 4) {
    root.style.transition = 'none';
    root.classList.remove('walking');
  } else {
    const seconds = Math.min(Math.max(distance / KAISER_SPEED, 0.4), 7);
    kaiserFace(target.x >= from.left ? 'right' : 'left');
    root.style.transition = `transform ${seconds}s linear`;
    root.classList.add('walking');
    kaiser.walkTimer = setTimeout(() => root.classList.remove('walking'), seconds * 1000);
  }

  kaiser.x = target.x;
  kaiser.y = target.y;
  root.style.transform = `translate(${target.x}px, ${target.y}px)`;
  kaiserLayoutBubble();
}

/** Camina hasta el apartado: se para junto al título (o junto a los botones en el inicio). */
function kaiserGoToAnchor(page) {
  const anchor = document.querySelector(page === 'inicio' ? '.hero-btns' : `#${page} h2`);
  if (!anchor) return;

  const rect = anchor.getBoundingClientRect();
  const { w, h } = kaiserSize();
  const fitsRight = rect.right + 16 + w <= window.innerWidth - KAISER_MARGIN;

  kaiserMoveTo(
    fitsRight ? rect.right + 16 : rect.left,
    fitsRight ? rect.bottom - h : rect.bottom + 12
  );
}

/* ---------- Paseo por toda la página ---------- */

function kaiserRoamLater() {
  clearTimeout(kaiser.roamTimer);
  kaiser.roamTimer = setTimeout(kaiserRoam, 6000 + Math.random() * 6000);
}

/** Cada cierto tiempo Kaiser camina a un lugar al azar (si no estás usando el formulario). */
function kaiserRoam() {
  const typing = $('bookingForm').contains(document.activeElement);
  const canWalk = kaiser.roaming && !prefersReducedMotion && !document.hidden && !typing &&
                  !kaiser.drag && Date.now() > kaiser.pauseUntil && $('lightbox').hidden;

  if (canWalk) {
    const { w, h } = kaiserSize();
    kaiserMoveTo(
      KAISER_MARGIN + Math.random() * (window.innerWidth - w - 2 * KAISER_MARGIN),
      HEADER_HEIGHT + Math.random() * (window.innerHeight - h - HEADER_HEIGHT)
    );
  }
  kaiserRoamLater();
}

/* ---------- Globo de texto ---------- */

/** Pequeño salto de Kaiser. */
function kaiserHop() {
  const body = $('kBody');
  body.classList.remove('hop');
  void body.offsetWidth;             // reinicia la animación
  body.classList.add('hop');
}

/** Kaiser dice un texto (con botón opcional). El globo se oculta solo a los 7 segundos (5 en celular). */
function kaiserSay(text, action) {
  const button = $('kAction');

  $('kText').textContent = text;     // textContent: seguro con textos del usuario
  button.hidden = !action;
  if (action) {
    button.textContent = action.label;
    button.dataset.hash = action.hash;
  }

  $('kBubble').hidden = false;
  kaiserLayoutBubble();
  kaiserHop();

  clearTimeout(kaiser.bubbleTimer);
  const duration = window.innerWidth <= 520 ? 5000 : 7000;   // más corto en el celular
  kaiser.bubbleTimer = setTimeout(() => { $('kBubble').hidden = true; }, duration);
}

/** Dice el consejo actual del apartado. */
function kaiserTip() {
  const data = KAISER[kaiser.page];
  kaiserSay(data.tips[kaiser.tip], data.action);
}

/** Pasa al siguiente consejo del apartado. */
function kaiserNextTip() {
  kaiser.tip = (kaiser.tip + 1) % KAISER[kaiser.page].tips.length;
  kaiserTip();
}

/** Al cambiar de apartado, Kaiser camina hasta él y saluda. */
function kaiserGreet(page) {
  kaiser.page = page;
  kaiser.tip = 0;
  kaiserGoToAnchor(page);
  kaiserTip();
}

/* ---------- Eventos ---------- */

function initKaiser() {
  const root = $('kaiser');
  const body = $('kBody');

  // Posición inicial: abajo a la izquierda
  kaiser.x = 0;
  kaiser.y = 0;
  kaiserMoveTo(16, window.innerHeight - kaiserSize().h - 16, false);

  body.addEventListener('animationend', (event) => {
    if (event.animationName === 'hop') body.classList.remove('hop');
  });

  // Tocar a Kaiser: siguiente consejo (si no fue un arrastre)
  body.addEventListener('click', () => {
    if (Date.now() - kaiser.lastDragEnd < 250) return;
    if ($('kBubble').hidden) kaiserTip();
    else kaiserNextTip();
  });

  // Arrastrar a Kaiser con el mouse o con el dedo
  body.addEventListener('pointerdown', (event) => {
    const rect = root.getBoundingClientRect();
    kaiser.drag = { startX: event.clientX, startY: event.clientY, originX: rect.left, originY: rect.top, moved: false };
    body.setPointerCapture(event.pointerId);
  });

  body.addEventListener('pointermove', (event) => {
    const drag = kaiser.drag;
    if (!drag) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;

    if (!drag.moved) {
      drag.moved = true;
      root.classList.add('dragging');
      root.classList.remove('walking');
      clearTimeout(kaiser.walkTimer);
    }
    kaiserMoveTo(drag.originX + dx, drag.originY + dy, false);
  });

  const endDrag = () => {
    const drag = kaiser.drag;
    kaiser.drag = null;
    root.classList.remove('dragging');
    if (drag && drag.moved) {
      kaiser.lastDragEnd = Date.now();
      kaiser.pauseUntil = Date.now() + 8000;   // se queda donde lo dejaste un rato
    }
  };
  body.addEventListener('pointerup', endDrag);
  body.addEventListener('pointercancel', endDrag);

  // Botón de la huella: permitir o no que pasee solo
  $('kRoam').addEventListener('click', () => {
    kaiser.roaming = !kaiser.roaming;
    $('kRoam').setAttribute('aria-pressed', kaiser.roaming);
    $('kRoam').title = kaiser.roaming ? 'Kaiser pasea por la página' : 'Kaiser se queda quieto';
    kaiserSay(kaiser.roaming ? '¡A pasear!' : 'Me quedo aquí quietecito.');
  });

  // Tocar el globo lo cierra (salvo su botón)
  $('kBubble').addEventListener('click', (event) => {
    if (event.target !== $('kAction')) $('kBubble').hidden = true;
  });

  // Botón del globo: lleva a otro apartado
  $('kAction').addEventListener('click', () => {
    location.hash = $('kAction').dataset.hash;
  });

  // Cuando está quieto, mira hacia donde está el cursor
  document.addEventListener('pointermove', (event) => {
    if (root.classList.contains('walking') || kaiser.drag) return;
    const rect = root.getBoundingClientRect();
    kaiserFace(event.clientX >= rect.left + rect.width / 2 ? 'right' : 'left');
  });

  // Si cambia el tamaño de la pantalla, vuelve a acomodarse dentro
  window.addEventListener('resize', () => kaiserMoveTo(kaiser.x, kaiser.y, false));

  // Si lleva rato callado, da otro consejo
  setInterval(() => {
    if (!document.hidden && $('kBubble').hidden) kaiserNextTip();
  }, 45000);

  kaiserRoamLater();
}


/* =============================================================
   9. INTERFAZ GENERAL
   ============================================================= */

/** Menú del celular. */
function initMenu() {
  const button = $('menuBtn');
  const nav = $('nav');

  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open);
  };

  button.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
}

/** Visor de imágenes: se cierra con la X, haciendo clic fuera o con Esc. */
function initLightbox() {
  $('lbClose').addEventListener('click', closeLightbox);
  $('lightbox').addEventListener('click', (event) => {
    if (event.target.id === 'lightbox') closeLightbox();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeLightbox();
  });
}

/** Aparición suave de las secciones al mostrarse. */
function initReveal() {
  const sections = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    sections.forEach((section) => section.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  sections.forEach((section) => observer.observe(section));
}

/** Eventos del formulario de citas. */
function initBookingForm() {
  $('month').addEventListener('change', () => updateDays());
  $('year').addEventListener('change', () => updateDays());

  $('day').addEventListener('change', () => {
    state.selectedHour = '';
    renderSlots();
  });

  $('service').addEventListener('change', () => {
    const service = SERVICES.find((item) => item.id === $('service').value);
    if (service) kaiserSay(`Buena elección: ${service.name}, $${service.price} MXN.`);
  });

  $('bookingForm').addEventListener('submit', handleSubmit);
}


/* =============================================================
   10. ARRANQUE
   ============================================================= */
document.addEventListener('DOMContentLoaded', () => {
  state.appointments = loadAppointments();

  renderServices();
  renderGallery();
  initDateSelectors();
  renderTable();

  initMenu();
  initLightbox();
  initReveal();
  initBookingForm();
  initKaiser();

  $('year-footer').textContent = new Date().getFullYear();

  showPage();
  window.addEventListener('hashchange', showPage);
});
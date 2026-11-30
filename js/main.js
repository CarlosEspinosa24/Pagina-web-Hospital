/* =========================================================
   Hospital Aurora Salud — Lógica compartida (prototipo)
   Sin librerías externas (P17 Rendimiento): un solo archivo
   cargado con "defer" para no bloquear el dibujado de la página.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtDate = (iso) => new Date(iso + 'T12:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const fmtHour = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const hash = (str) => { let h = 0; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const store = {
    get(k, d, s = localStorage) { try { return JSON.parse(s.getItem(k)) ?? d; } catch { return d; } },
    set(k, v, s = localStorage) { try { s.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } },
    del(k, s = localStorage) { try { s.removeItem(k); } catch { /* */ } },
  };
  const page = document.body.dataset.page || 'inicio';

  /* ---------- Iconos SVG en línea (sin peticiones extra) ---------- */
  const ICONS = {
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    stethoscope: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'map-pin': '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    'arrow-right': '<path d="M5 12h14M12 5l7 7-7 7"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 0 0 20z" fill="currentColor"/>',
    'thumbs-up': '<path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    'thumbs-down': '<path d="M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    baby: '<circle cx="12" cy="8" r="5"/><path d="M10 8h.01M14 8h.01M10.5 10.5a2 2 0 0 0 3 0M6 21v-1a6 6 0 0 1 12 0v1"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    brain: '<path d="M12 5a3 3 0 1 0-5.99.13A4 4 0 0 0 4 12a4 4 0 0 0 2 3.46V18a3 3 0 0 0 6 0zM12 5a3 3 0 1 1 5.99.13A4 4 0 0 1 20 12a4 4 0 0 1-2 3.46V18a3 3 0 0 1-6 0z"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    'list-checks': '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
    'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    siren: '<path d="M7 18v-6a5 5 0 1 1 10 0v6M5 21a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v1H5zM21 12h1M18.5 4.5 18 5M2 12h1M12 2v1M4.93 4.93l.71.71"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    chart: '<path d="M3 3v18h18M7 16v-5M12 16V8M17 16v-8"/>',
  };
  const svg = (name, cls = '') => name === 'cross'
    ? `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>`
    : `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
  const hydrateIcons = (root = document) => $$('[data-icon]', root).forEach((el) => { el.outerHTML = svg(el.dataset.icon, el.className); });

  /* ---------- Datos simulados ---------- */
  const SPECIALTIES = [
    { id: 'medicina-general', name: 'Medicina general', icon: 'stethoscope', desc: 'Chequeos, malestares comunes y canalización con especialistas.' },
    { id: 'cardiologia', name: 'Cardiología', icon: 'heart', desc: 'Corazón, presión arterial y circulación.' },
    { id: 'pediatria', name: 'Pediatría', icon: 'baby', desc: 'Atención para bebés, niñas, niños y adolescentes.' },
    { id: 'ginecologia', name: 'Ginecología y obstetricia', icon: 'users', desc: 'Salud de la mujer, control de embarazo y parto.' },
    { id: 'traumatologia', name: 'Traumatología', icon: 'activity', desc: 'Huesos, articulaciones, fracturas y lesiones deportivas.' },
    { id: 'neurologia', name: 'Neurología', icon: 'brain', desc: 'Dolores de cabeza, mareos y sistema nervioso.' },
    { id: 'oftalmologia', name: 'Oftalmología', icon: 'eye', desc: 'Revisión de la vista y enfermedades de los ojos.' },
    { id: 'medicina-interna', name: 'Medicina interna', icon: 'shield', desc: 'Diabetes, hipertensión y enfermedades crónicas.' },
  ];
  const spName = (id) => (SPECIALTIES.find((s) => s.id === id) || {}).name || '';

  const DOCTORS = [
    { id: 'd1', name: 'Dra. Mariana Robles Ortega', short: 'la Dra. Robles', sp: 'cardiologia', years: 14, days: 'Lun, Mié y Vie', hours: '9:00 a 14:00', today: true, place: 'Torre A · Consultorio 204' },
    { id: 'd2', name: 'Dr. Alejandro Ruiz Campos', short: 'el Dr. Ruiz', sp: 'medicina-interna', years: 20, days: 'Lun a Vie', hours: '8:00 a 13:00', today: true, place: 'Torre A · Consultorio 110' },
    { id: 'd3', name: 'Dra. Fernanda Lugo Paredes', short: 'la Dra. Lugo', sp: 'pediatria', years: 9, days: 'Mar, Jue y Sáb', hours: '10:00 a 15:00', today: false, place: 'Torre B · Consultorio 015' },
    { id: 'd4', name: 'Dr. Ricardo Salinas Mora', short: 'el Dr. Salinas', sp: 'traumatologia', years: 17, days: 'Lun a Jue', hours: '16:00 a 20:00', today: true, place: 'Torre B · Consultorio 302' },
    { id: 'd5', name: 'Dra. Paola Medina Reyes', short: 'la Dra. Medina', sp: 'ginecologia', years: 12, days: 'Lun, Mié y Vie', hours: '11:00 a 18:00', today: false, place: 'Torre C · Consultorio 120' },
    { id: 'd6', name: 'Dr. Héctor Ibarra Gil', short: 'el Dr. Ibarra', sp: 'neurologia', years: 22, days: 'Mar y Jue', hours: '9:00 a 13:00', today: false, place: 'Torre A · Consultorio 305' },
    { id: 'd7', name: 'Dra. Lucía Cárdenas Vega', short: 'la Dra. Cárdenas', sp: 'medicina-general', years: 6, days: 'Lun a Sáb', hours: '7:00 a 14:00', today: true, place: 'Planta baja · Consultorio 3' },
    { id: 'd8', name: 'Dr. Tomás Aguilar Núñez', short: 'el Dr. Aguilar', sp: 'medicina-general', years: 11, days: 'Lun a Vie', hours: '14:00 a 20:00', today: true, place: 'Planta baja · Consultorio 5' },
    { id: 'd9', name: 'Dra. Sofía Navarro León', short: 'la Dra. Navarro', sp: 'oftalmologia', years: 8, days: 'Mié a Sáb', hours: '9:00 a 15:00', today: false, place: 'Torre C · Consultorio 210' },
    { id: 'd10', name: 'Dr. Andrés Villalobos Cruz', short: 'el Dr. Villalobos', sp: 'pediatria', years: 15, days: 'Lun a Vie', hours: '15:00 a 20:00', today: true, place: 'Torre B · Consultorio 017' },
  ];
  const initials = (n) => n.replace(/^Dra?\.\s*/, '').split(' ').slice(0, 2).map((w) => w[0]).join('');

  // Pacientes hospitalizados de demostración (consulta de estado)
  const PATIENTS = {
    'HOSP-1024': { last: 'garcia', name: 'J. García', area: 'Piso 3 · Medicina interna', room: 'Habitación 312, cama A', status: 'Estable', kind: 'success', doctor: 'Dr. Alejandro Ruiz Campos', visits: '11:00 a 13:00 y 17:00 a 20:00 · hasta 2 personas', note: 'En observación. El equipo médico estima el alta en 48 horas.' },
    'HOSP-2048': { last: 'lopez', name: 'M. López', area: 'Terapia intensiva (UCI) · Piso 5', room: 'Cubículo 4', status: 'Delicado, bajo vigilancia', kind: 'warning', doctor: 'Dr. Héctor Ibarra Gil', visits: '12:00 a 12:30 y 18:00 a 18:30 · solo 1 familiar', note: 'El médico tratante da informes en persona a las 13:00 en la sala de espera del piso 5.' },
    'HOSP-3072': { last: 'martinez', name: 'A. Martínez', area: 'Maternidad · Piso 2', room: 'Habitación 208', status: 'Alta autorizada', kind: 'info', doctor: 'Dra. Paola Medina Reyes', visits: '11:00 a 20:00 · hasta 2 personas', note: 'El alta ya está firmada. Pasen a Caja (planta baja) para completar el trámite de salida.' },
  };

  /* =========================================================
     MÉTRICAS LOCALES (P20 Iteración basada en datos)
     Se guardan en el navegador y se ven en principios.html
     ========================================================= */
  const metrics = store.get('aurora-metrics', { views: {}, clicks: {}, funnel: {} });
  const saveMetrics = () => store.set('aurora-metrics', metrics);
  metrics.views[page] = (metrics.views[page] || 0) + 1;
  saveMetrics();
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-track]');
    if (!t) return;
    metrics.clicks[t.dataset.track] = (metrics.clicks[t.dataset.track] || 0) + 1;
    saveMetrics();
  });

  /* =========================================================
     TOASTS (P8 Retroalimentación inmediata + P14 Deshacer)
     ========================================================= */
  const region = document.createElement('div');
  region.className = 'toast-region';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  document.body.append(region);

  function toast(msg, { type = 'info', action, actionLabel = 'Deshacer', duration = 5000 } = {}) {
    const t = document.createElement('div');
    t.className = `toast toast--${type}`;
    t.innerHTML = `${svg(type === 'error' ? 'alert' : type === 'success' ? 'check-circle' : 'info')}<p></p>`;
    $('p', t).textContent = msg;
    const close = () => { clearTimeout(timer); t.classList.add('is-leaving'); setTimeout(() => t.remove(), 260); };
    if (action) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = actionLabel;
      b.addEventListener('click', () => { action(); close(); });
      t.append(b);
    }
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'toast-close'; c.setAttribute('aria-label', 'Cerrar aviso'); c.innerHTML = svg('x');
    c.addEventListener('click', close);
    t.append(c);
    region.append(t);
    const timer = setTimeout(close, duration);
  }

  /* =========================================================
     NAVEGACIÓN MÓVIL (P7 Responsive, P9 Navegación)
     ========================================================= */
  function initNav() {
    const toggle = $('.nav-toggle');
    const nav = $('#main-nav');
    if (!toggle || !nav) return;
    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      $('.nav-toggle-label', toggle).textContent = open ? 'Cerrar' : 'Menú';
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', () => setOpen(false));
  }

  /* =========================================================
     HERRAMIENTAS DE ACCESIBILIDAD (P6, P11, P12)
     ========================================================= */
  function initA11y() {
    const root = document.documentElement;
    const prefs = store.get('aurora-a11y', { fs: 0, hc: false });
    const labels = ['normal', 'grande', 'muy grande'];
    const apply = () => {
      root.classList.toggle('fs-lg', prefs.fs === 1);
      root.classList.toggle('fs-xl', prefs.fs === 2);
      root.classList.toggle('high-contrast', prefs.hc);
      $$('[data-a11y="contrast"]').forEach((b) => b.setAttribute('aria-pressed', String(prefs.hc)));
      store.set('aurora-a11y', prefs);
    };
    apply();
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-a11y]');
      if (!b) return;
      const a = b.dataset.a11y;
      if (a === 'bigger') prefs.fs = Math.min(2, prefs.fs + 1);
      if (a === 'smaller') prefs.fs = Math.max(0, prefs.fs - 1);
      if (a === 'contrast') prefs.hc = !prefs.hc;
      apply();
      toast(a === 'contrast' ? `Alto contraste ${prefs.hc ? 'activado' : 'desactivado'}` : `Tamaño de texto: ${labels[prefs.fs]}`);
    });
  }

  /* =========================================================
     ESTADO "ABIERTO AHORA" (P1 info útil, P8 feedback)
     data-open="660-780,1020-1200" (minutos) · data-days="1,2,3"
     ========================================================= */
  function initOpenStatus() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    $$('[data-open]').forEach((el) => {
      let open;
      if (el.dataset.open === 'always') open = true;
      else {
        const days = el.dataset.days ? el.dataset.days.split(',').map(Number) : [0, 1, 2, 3, 4, 5, 6];
        const ranges = el.dataset.open.split(',').map((r) => r.split('-').map(Number));
        open = days.includes(now.getDay()) && ranges.some(([a, b]) => mins >= a && mins < b);
        if (!open) {
          const next = ranges.find(([a]) => a > mins && days.includes(now.getDay()));
          el.title = next ? `Abre a las ${fmtHour(`${pad(Math.floor(next[0] / 60))}:${pad(next[0] % 60)}`)}` : '';
        }
      }
      el.classList.add('status-pill');
      el.classList.toggle('status-pill--closed', !open);
      el.textContent = open ? (el.dataset.openText || 'Abierto ahora') : (el.title ? el.title.replace('Abre a las', 'Abre') : 'Cerrado ahora');
    });
  }

  /* =========================================================
     VALIDACIÓN DE FORMULARIOS (P14 Prevención de errores,
     P18 Lenguaje claro en mensajes)
     Uso: <div class="field" data-validate="required phone">
     ========================================================= */
  const VALIDATORS = {
    required: (v) => v.trim() !== '',
    fullname: (v) => v.trim().split(/\s+/).length >= 2,
    phone: (v) => v.replace(/\D/g, '').length === 10,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    range: (v, el) => (!el.min || v >= el.min) && (!el.max || v <= el.max),
    notSunday: (v) => new Date(v + 'T12:00').getDay() !== 0,
    folio: (v) => /^HOSP-?\d{4}$/i.test(v.trim()),
    maxlen: (v, el) => v.length <= Number(el.maxLength > 0 ? el.maxLength : Infinity),
  };
  const MESSAGES = {
    required: 'Este dato es necesario.',
    fullname: 'Escribe tu nombre y al menos un apellido.',
    phone: 'El teléfono debe tener 10 dígitos. Ejemplo: 55 1234 5678.',
    email: 'Parece que el correo está incompleto. Ejemplo: nombre@correo.com',
    range: 'Elige una fecha dentro del rango permitido.',
    notSunday: 'Los domingos no hay atención programada. Elige otro día.',
    folio: 'El número de expediente se escribe así: HOSP-1024.',
    maxlen: 'El texto es demasiado largo.',
  };
  let uid = 0;
  function fieldValue(wrap) {
    const inputs = $$('input, select, textarea', wrap);
    const el = inputs[0];
    if (!el) return '';
    if (el.type === 'radio') { const c = inputs.find((i) => i.checked); return c ? c.value : ''; }
    if (el.type === 'checkbox') return el.checked ? 'on' : '';
    return el.value;
  }
  function validateField(wrap) {
    const rules = wrap.dataset.validate.split(/\s+/);
    const inputs = $$('input, select, textarea', wrap).filter((i) => !i.disabled || i.type === 'radio');
    const el = inputs[0] || {};
    const value = fieldValue(wrap);
    let failed = null;
    for (const r of rules) {
      if (r !== 'required' && value === '') continue;
      if (VALIDATORS[r] && !VALIDATORS[r](value, el)) { failed = r; break; }
    }
    const err = $('.field-error', wrap);
    if (failed) {
      const key = 'msg' + failed[0].toUpperCase() + failed.slice(1);
      $('.msg', err).textContent = wrap.dataset[key] || MESSAGES[failed];
      wrap.classList.add('has-error'); wrap.classList.remove('is-valid');
      inputs.forEach((i) => i.setAttribute('aria-invalid', 'true'));
    } else {
      wrap.classList.remove('has-error');
      wrap.classList.toggle('is-valid', value !== '' && el.type !== 'radio' && el.type !== 'checkbox');
      inputs.forEach((i) => i.removeAttribute('aria-invalid'));
    }
    return !failed;
  }
  function setupValidation(root) {
    $$('[data-validate]', root).forEach((wrap) => {
      if ($('.field-error', wrap)) return;
      const id = `err-${++uid}`;
      const p = document.createElement('p');
      p.className = 'field-error'; p.id = id;
      p.innerHTML = `${svg('alert')}<span class="msg"></span>`;
      wrap.append(p);
      if (wrap.tagName === 'FIELDSET') wrap.setAttribute('aria-describedby', id);
      $$('input, select, textarea', wrap).forEach((i) => {
        i.setAttribute('aria-describedby', [i.getAttribute('aria-describedby'), id].filter(Boolean).join(' '));
        if (wrap.dataset.validate.includes('required')) i.setAttribute('aria-required', 'true');
      });
      // Valida al salir del campo y corrige en vivo cuando ya hay error
      wrap.addEventListener('focusout', (e) => {
        if (wrap.contains(e.relatedTarget)) return;
        if (fieldValue(wrap) !== '' || wrap.classList.contains('has-error')) validateField(wrap);
      });
      wrap.addEventListener('input', () => { if (wrap.classList.contains('has-error')) validateField(wrap); });
      wrap.addEventListener('change', () => { if (wrap.classList.contains('has-error') || wrap.querySelector('[type=radio],[type=checkbox]')) validateField(wrap); });
    });
    // Contadores de caracteres
    $$('textarea[maxlength]', root).forEach((ta) => {
      const out = document.createElement('p');
      out.className = 'char-count'; out.setAttribute('aria-live', 'polite');
      const upd = () => { out.textContent = `${ta.value.length} de ${ta.maxLength} caracteres`; };
      ta.after(out); ta.addEventListener('input', upd); upd();
    });
  }
  function validateGroup(container, summaryEl) {
    const invalid = $$('[data-validate]', container).filter((w) => w.offsetParent !== null && !validateField(w));
    if (summaryEl) {
      if (invalid.length) {
        summaryEl.innerHTML = `${svg('alert')}<div><strong>Revisa ${invalid.length === 1 ? 'un dato' : `${invalid.length} datos`} antes de continuar:</strong><ul></ul></div>`;
        const ul = $('ul', summaryEl);
        invalid.forEach((w) => {
          const input = $('input:not(:disabled), select, textarea', w) || w;
          const label = ($('label, legend', w) || {}).textContent || '';
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = `#${input.id}`;
          a.textContent = `${label.replace(/\(opcional\)/, '').trim()}: ${$('.msg', w).textContent}`;
          a.addEventListener('click', (e) => { e.preventDefault(); input.focus(); input.scrollIntoView({ block: 'center' }); });
          li.append(a); ul.append(li);
        });
        summaryEl.classList.remove('hidden');
        summaryEl.focus();
      } else summaryEl.classList.add('hidden');
    } else if (invalid.length) $('input, select, textarea', invalid[0]).focus();
    return invalid.length === 0;
  }
  async function withLoading(btn, ms = 1000) {
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    await wait(ms);
    btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy');
  }

  /* =========================================================
     WIDGET "¿TE FUE ÚTIL?" (P20)
     ========================================================= */
  function initFeedback() {
    $$('[data-feedback]').forEach((box) => {
      const key = box.dataset.feedback;
      const all = store.get('aurora-feedback', {});
      const thanks = (msg) => { box.innerHTML = `<p role="status">${svg('check-circle')} ${msg}</p>`; box.querySelector('p').style.display = 'flex'; box.querySelector('p').style.gap = '.5rem'; };
      box.addEventListener('click', (e) => {
        const b = e.target.closest('[data-vote]');
        if (!b) return;
        const data = all[key] || { yes: 0, no: 0, comments: [] };
        data[b.dataset.vote] += 1; all[key] = data; store.set('aurora-feedback', all);
        if (b.dataset.vote === 'yes') { thanks('¡Gracias! Tu respuesta nos ayuda a mejorar este sitio.'); return; }
        box.innerHTML = `
          <form class="stack" novalidate>
            <div class="field">
              <label for="fb-${key}">¿Qué te faltó o qué fue difícil? <span class="optional">(opcional)</span></label>
              <textarea id="fb-${key}" maxlength="250" rows="3"></textarea>
            </div>
            <div><button class="btn btn--primary btn--sm" type="submit">Enviar comentario</button></div>
          </form>`;
        const f = $('form', box); setupValidation(f); $('textarea', f).focus();
        f.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const txt = $('textarea', f).value.trim();
          if (txt) { data.comments.push(txt); store.set('aurora-feedback', all); }
          thanks('Gracias por decirnos. Revisamos cada comentario para mejorar.');
        });
      });
    });
  }

  /* =========================================================
     INICIO: tarjetas de especialidades
     ========================================================= */
  function renderSpecialties() {
    const box = $('[data-render="specialties"]');
    if (!box) return;
    box.innerHTML = SPECIALTIES.map((s) => `
      <article class="card">
        <div class="card-icon">${svg(s.icon)}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <div class="card-actions"><a href="medicos.html?especialidad=${s.id}">Ver médicos <span class="visually-hidden">de ${s.name}</span> ${svg('arrow-right')}</a></div>
      </article>`).join('');
    $$('.card-actions a', box).forEach((a) => { a.style.display = 'inline-flex'; a.style.gap = '.4rem'; a.style.alignItems = 'center'; a.style.fontWeight = '700'; });
  }

  /* =========================================================
     DIRECTORIO DE MÉDICOS (filtros + esqueleto de carga)
     ========================================================= */
  function initDoctors() {
    const list = $('#doctor-list');
    if (!list) return;
    const q = $('#doctor-search'), sp = $('#doctor-specialty'), today = $('#doctor-today'), count = $('#doctor-count');
    sp.innerHTML = '<option value="">Todas las especialidades</option>' + SPECIALTIES.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
    const params = new URLSearchParams(location.search);
    if (params.get('especialidad')) sp.value = params.get('especialidad');

    // P17: esqueleto mientras "carga" la información
    list.innerHTML = Array.from({ length: 4 }, () => `
      <div class="card doctor skeleton" aria-hidden="true">
        <div class="avatar sk"></div>
        <div class="doctor-body"><div class="sk" style="height:1.2rem;width:70%"></div><div class="sk" style="height:.9rem;width:45%"></div><div class="sk" style="height:.9rem;width:85%"></div><div class="sk" style="height:2.5rem;width:55%;margin-top:.5rem"></div></div>
      </div>`).join('');
    list.setAttribute('aria-busy', 'true');

    const render = () => {
      const term = norm(q.value);
      const res = DOCTORS.filter((d) =>
        (!sp.value || d.sp === sp.value) &&
        (!today.checked || d.today) &&
        (!term || norm(d.name + ' ' + spName(d.sp)).includes(term)));
      count.textContent = `Mostrando ${res.length} de ${DOCTORS.length} médicos`;
      if (!res.length) {
        list.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${svg('search', 'icon-lg')}<p><strong>No encontramos médicos con esos filtros.</strong><br>Prueba con otra especialidad o quita la opción "Disponible hoy".</p><button type="button" class="btn btn--secondary" data-clear>Quitar filtros</button></div>`;
        return;
      }
      list.innerHTML = res.map((d) => `
        <article class="card doctor">
          <div class="avatar" aria-hidden="true">${initials(d.name)}</div>
          <div class="doctor-body">
            <h3>${d.name}</h3>
            <p>${spName(d.sp)} · ${d.years} años de experiencia</p>
            ${d.today ? `<span class="badge">${svg('check')} Disponible hoy</span>` : '<span class="badge badge--muted">Próxima fecha: mañana</span>'}
            <div class="meta"><span>${svg('clock')} ${d.days} · ${d.hours}</span><span>${svg('map-pin')} ${d.place}</span></div>
            <div class="card-actions"><a class="btn btn--primary btn--sm" data-track="cta-agendar-medico" href="citas.html?especialidad=${d.sp}&medico=${d.id}">${svg('calendar')} Agendar con ${d.short}</a></div>
          </div>
        </article>`).join('');
    };
    let t;
    q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 150); });
    sp.addEventListener('change', render);
    today.addEventListener('change', render);
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-clear]')) return;
      q.value = ''; sp.value = ''; today.checked = false; render(); q.focus();
    });
    setTimeout(() => { list.removeAttribute('aria-busy'); render(); }, 450);
  }

  /* =========================================================
     AGENDAR CITA — asistente de 4 pasos (P4, P8, P14)
     ========================================================= */
  function initBooking() {
    const form = $('#booking-form');
    if (!form) return;
    const steps = $$('.step', form);
    const stepItems = $$('.stepper li');
    const stepLabel = $('.step-mobile-label');
    const summary = $('#booking-errors');
    const spSel = $('#especialidad'), drSel = $('#medico'), dateIn = $('#fecha'), slotsBox = $('#slots'), slotsInfo = $('#slots-info');
    const DRAFT = 'aurora-cita-draft';
    const reached = new Set(store.get('aurora-funnel-session', [], sessionStorage));
    let current = 0;

    spSel.innerHTML = '<option value="">Selecciona una especialidad</option>' + SPECIALTIES.map((s) => `<option value="${s.id}">${s.name}</option>`).join('');
    const fillDoctors = () => {
      const docs = DOCTORS.filter((d) => d.sp === spSel.value);
      drSel.innerHTML = '<option value="cualquiera">Cualquier médico disponible (la opción más rápida)</option>' + docs.map((d) => `<option value="${d.id}">${d.name}</option>`).join('');
      drSel.disabled = !spSel.value;
    };
    fillDoctors();

    const tomorrow = addDays(new Date(), 1);
    dateIn.min = isoLocal(tomorrow);
    dateIn.max = isoLocal(addDays(new Date(), 60));
    dateIn.closest('.field').dataset.msgRange = `Elige una fecha entre mañana y el ${fmtDate(dateIn.max)}.`;

    const renderSlots = (keep) => {
      const d = dateIn.value;
      const ok = d && d >= dateIn.min && d <= dateIn.max && new Date(d + 'T12:00').getDay() !== 0;
      if (!ok) { slotsBox.innerHTML = ''; slotsInfo.textContent = 'Primero elige una fecha para ver los horarios.'; return; }
      const isSat = new Date(d + 'T12:00').getDay() === 6;
      const times = [];
      for (let m = 8 * 60; m <= 13 * 60 + 30; m += 30) times.push(m);
      if (!isSat) for (let m = 16 * 60; m <= 18 * 60 + 30; m += 30) times.push(m);
      const slots = times.map((m) => { const t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; return { t, busy: hash(d + drSel.value + spSel.value + t) % 3 === 0 }; });
      const free = slots.filter((s) => !s.busy).length;
      slotsInfo.textContent = `${free} horarios libres el ${fmtDate(d)}.`;
      slotsBox.innerHTML = slots.map((s) => {
        const id = `h-${s.t.replace(':', '')}`;
        const [h12, ampm] = [fmtHour(s.t).split(' ')[0], s.t < '12:00' ? 'a. m.' : 'p. m.'];
        return `<div class="slot"><input type="radio" name="hora" id="${id}" value="${s.t}" ${s.busy ? 'disabled' : ''} ${keep === s.t && !s.busy ? 'checked' : ''}><label for="${id}">${h12}<small>${s.busy ? 'Ocupado' : ampm}</small></label></div>`;
      }).join('');
    };

    spSel.addEventListener('change', () => { fillDoctors(); renderSlots(); });
    drSel.addEventListener('change', () => renderSlots());
    dateIn.addEventListener('change', () => renderSlots());

    // --- Borrador (no perder datos al recargar) ---
    const snapshot = () => {
      const fd = new FormData(form);
      const o = {}; for (const [k, v] of fd.entries()) o[k] = v;
      o.medico = drSel.value; return o;
    };
    const restore = (o) => {
      if (o.especialidad) { spSel.value = o.especialidad; fillDoctors(); }
      if (o.medico && [...drSel.options].some((op) => op.value === o.medico)) drSel.value = o.medico;
      if (o.fecha) dateIn.value = o.fecha;
      ['nombre', 'telefono', 'correo', 'motivo'].forEach((k) => { if (o[k] != null) form.elements[k].value = o[k]; });
      if (o.tipo) { const r = form.querySelector(`[name="tipo"][value="${o.tipo}"]`); if (r) r.checked = true; }
      form.elements.privacidad.checked = o.privacidad === 'on';
      renderSlots(o.hora);
      $$('textarea', form).forEach((ta) => ta.dispatchEvent(new Event('input')));
    };
    const saveDraft = () => store.set(DRAFT, snapshot(), sessionStorage);
    form.addEventListener('input', saveDraft);
    form.addEventListener('change', saveDraft);

    const params = new URLSearchParams(location.search);
    const draft = store.get(DRAFT, null, sessionStorage);
    if (params.get('especialidad')) {
      restore({ ...(draft || {}), especialidad: params.get('especialidad'), medico: params.get('medico') || 'cualquiera' });
      $('#prefill-note').classList.remove('hidden');
    } else if (draft && Object.values(draft).some((v) => v && v !== 'cualquiera')) {
      restore(draft);
      $('#draft-note').classList.remove('hidden');
    }
    $('#draft-reset')?.addEventListener('click', () => {
      form.reset(); fillDoctors(); renderSlots(); store.del(DRAFT, sessionStorage);
      $$('.field', form).forEach((f) => f.classList.remove('has-error', 'is-valid'));
      $('#draft-note').classList.add('hidden'); spSel.focus();
    });

    // --- Navegación entre pasos ---
    const names = ['Especialidad', 'Fecha y hora', 'Tus datos', 'Confirmar'];
    const go = (i) => {
      current = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      stepItems.forEach((li, n) => {
        li.classList.toggle('is-done', n < i);
        if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      stepLabel.textContent = `Paso ${i + 1} de 4: ${names[i]}`;
      summary.classList.add('hidden');
      if (i === 3) buildSummary();
      const k = `paso${i + 1}`;
      if (!reached.has(k)) {
        reached.add(k); store.set('aurora-funnel-session', [...reached], sessionStorage);
        metrics.funnel[k] = (metrics.funnel[k] || 0) + 1; saveMetrics();
      }
      const h = $('h2', steps[i]); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      form.closest('.form-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-next]')) { if (validateGroup(steps[current], summary)) go(current + 1); }
      if (e.target.closest('[data-prev]')) go(current - 1);
      const ed = e.target.closest('[data-goto]');
      if (ed) go(Number(ed.dataset.goto));
    });
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < 3) { e.preventDefault(); $('[data-next]', steps[current])?.click(); }
    });

    function buildSummary() {
      const o = snapshot();
      const dr = DOCTORS.find((d) => d.id === o.medico);
      const rows = [
        { t: 'Consulta', v: `${spName(o.especialidad)} · ${dr ? dr.name : 'Cualquier médico disponible'} · ${o.tipo === 'primera' ? 'Primera vez' : 'Seguimiento'}`, s: 0 },
        { t: 'Fecha y hora', v: `${fmtDate(o.fecha)}, ${fmtHour(o.hora)}`, s: 1 },
        { t: 'Paciente', v: `${o.nombre} · ${o.telefono} · ${o.correo}`, s: 2 },
      ];
      if (o.motivo) rows.push({ t: 'Motivo', v: o.motivo, s: 2 });
      $('#booking-summary').innerHTML = rows.map((r) => `
        <div><dt>${r.t}</dt><dd>${esc(r.v)}</dd><button type="button" class="edit-link" data-goto="${r.s}">Cambiar<span class="visually-hidden"> ${r.t.toLowerCase()}</span></button></div>`).join('');
    }

    // --- Confirmar ---
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (current !== 3) return;
      const btn = $('[type=submit]', form);
      await withLoading(btn, 1200);
      const o = snapshot();
      const folio = `AUR-${String(hash(JSON.stringify(o) + Date.now()) % 1000000).padStart(6, '0')}`;
      const dr = DOCTORS.find((d) => d.id === o.medico);
      $('#success-folio').textContent = folio;
      $('#success-detail').textContent = `${spName(o.especialidad)} con ${dr ? dr.name : 'el médico disponible'}, el ${fmtDate(o.fecha)} a las ${fmtHour(o.hora)}`;
      $$('#prefill-note, #draft-note').forEach((n) => n.classList.add('hidden'));
      $('#success-mail').textContent = o.correo;
      form.classList.add('hidden'); $('.stepper').classList.add('hidden'); stepLabel.classList.add('hidden');
      const ok = $('#booking-success'); ok.classList.remove('hidden'); $('h2', ok).focus();
      store.del(DRAFT, sessionStorage); sessionStorage.removeItem('aurora-funnel-session');
      metrics.funnel.confirmada = (metrics.funnel.confirmada || 0) + 1; saveMetrics();
      toast('Tu cita quedó agendada', { type: 'success' });

      $('#add-calendar').onclick = () => {
        const start = `${o.fecha.replace(/-/g, '')}T${o.hora.replace(':', '')}00`;
        const [h, m] = o.hora.split(':').map(Number);
        const endM = h * 60 + m + 30;
        const end = `${o.fecha.replace(/-/g, '')}T${pad(Math.floor(endM / 60))}${pad(endM % 60)}00`;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aurora Salud//Citas//ES', 'BEGIN:VEVENT', `UID:${folio}@aurorasalud.test`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:Cita de ${spName(o.especialidad)} (${folio})`, 'LOCATION:Hospital Aurora Salud', 'DESCRIPTION:Llega 15 minutos antes con identificación.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = `cita-${folio}.ics`; a.click(); URL.revokeObjectURL(a.href);
        toast('Descargamos el recordatorio para tu calendario', { type: 'success' });
      };
    });

    // --- Cancelar con confirmación + deshacer (P14) ---
    const dlg = $('#cancel-dialog');
    $('#cancel-booking').addEventListener('click', () => dlg.showModal());
    $('#cancel-keep').addEventListener('click', () => dlg.close());
    $('#cancel-confirm').addEventListener('click', () => {
      const backup = snapshot();
      const backupStep = current;
      dlg.close();
      form.reset(); fillDoctors(); renderSlots(); store.del(DRAFT, sessionStorage);
      $$('.field', form).forEach((f) => f.classList.remove('has-error', 'is-valid'));
      go(0);
      toast('Cancelaste la solicitud. Borramos los datos.', {
        action: () => { restore(backup); saveDraft(); go(backupStep); toast('Recuperamos tus datos', { type: 'success' }); },
        duration: 8000,
      });
    });

    if (!reached.has('paso1')) { reached.add('paso1'); store.set('aurora-funnel-session', [...reached], sessionStorage); metrics.funnel.paso1 = (metrics.funnel.paso1 || 0) + 1; saveMetrics(); }
  }

  /* =========================================================
     HOSPITALIZACIÓN
     ========================================================= */
  function initHospital() {
    // 1) Consulta del estado de un paciente
    const pf = $('#patient-form');
    if (pf) {
      const out = $('#patient-result');
      const errs = $('#patient-errors');
      pf.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateGroup(pf, errs)) return;
        out.innerHTML = '';
        await withLoading($('[type=submit]', pf), 900);
        let folio = pf.elements.folio.value.trim().toUpperCase();
        if (!folio.includes('-')) folio = folio.replace('HOSP', 'HOSP-');
        const p = PATIENTS[folio];
        if (!p || norm(pf.elements.apellido.value) !== p.last) {
          out.innerHTML = `<div class="alert alert--warning" role="alert">${svg('alert')}<div><strong>No encontramos un paciente con esos datos.</strong><p>Revisa que el número esté escrito como aparece en la pulsera o en la hoja de ingreso (por ejemplo, HOSP-1024) y que el apellido sea el primero del paciente. Si sigue sin aparecer, llama a Informes al <a href="tel:5555550100">55 5555 0100</a>, extensión 200.</p></div></div>`;
          return;
        }
        const pillCls = p.kind === 'success' ? '' : p.kind === 'warning' ? 'status-pill--closed' : '';
        out.innerHTML = `
          <article class="card" aria-live="polite" style="border-left:5px solid var(--c-${p.kind === 'warning' ? 'danger' : p.kind === 'info' ? 'primary' : 'accent'})">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:.75rem;align-items:center">
              <h3>${svg('user')} Paciente ${esc(p.name)} <span class="text-muted" style="font-weight:400">· ${esc(folio)}</span></h3>
              <span class="status-pill ${pillCls}">${esc(p.status)}</span>
            </div>
            <dl class="summary-list">
              <div><dt>Ubicación</dt><dd>${esc(p.area)} · ${esc(p.room)}</dd></div>
              <div><dt>Médico tratante</dt><dd>${esc(p.doctor)}</dd></div>
              <div><dt>Horario de visita para este paciente</dt><dd>${esc(p.visits)}</dd></div>
              <div><dt>Indicaciones para la familia</dt><dd>${esc(p.note)}</dd></div>
            </dl>
            <p class="text-muted" style="font-size:var(--fs-sm)">Actualizado hoy a las ${fmtHour(`${pad(new Date().getHours())}:00`)}. Por privacidad, aquí solo mostramos información general; el diagnóstico lo explica el médico en persona.</p>
          </article>`;
        hydrateIcons(out);
        toast('Información del paciente actualizada', { type: 'success' });
      });
      $$('[data-demo-folio]').forEach((b) => b.addEventListener('click', () => {
        pf.elements.folio.value = b.dataset.demoFolio; pf.elements.apellido.value = b.dataset.demoLast;
        $$('[data-validate]', pf).forEach(validateField); pf.requestSubmit();
      }));
    }

    // 2) Lista "Qué llevar" con progreso guardado
    const cl = $('#checklist');
    if (cl) {
      const KEY = 'aurora-checklist';
      const boxes = $$('input[type=checkbox]', cl);
      const saved = store.get(KEY, []);
      boxes.forEach((b) => { b.checked = saved.includes(b.value); });
      const bar = $('#checklist-bar'), txt = $('#checklist-text');
      const upd = () => {
        const done = boxes.filter((b) => b.checked).length;
        bar.style.width = `${(done / boxes.length) * 100}%`;
        txt.textContent = done === boxes.length ? '¡Todo listo para el ingreso!' : `Llevas ${done} de ${boxes.length} cosas listas`;
        store.set(KEY, boxes.filter((b) => b.checked).map((b) => b.value));
      };
      cl.addEventListener('change', upd); upd();
      $('#checklist-reset').addEventListener('click', () => {
        const prev = boxes.filter((b) => b.checked).map((b) => b.value);
        if (!prev.length) { toast('La lista ya está vacía'); return; }
        boxes.forEach((b) => { b.checked = false; }); upd();
        toast('Reiniciaste la lista', { action: () => { boxes.forEach((b) => { b.checked = prev.includes(b.value); }); upd(); } });
      });
    }

    // 3) Pre-registro de hospitalización programada
    const pre = $('#preingreso-form');
    if (pre) {
      const d = pre.elements.fechaIngreso;
      d.min = isoLocal(addDays(new Date(), 1));
      d.max = isoLocal(addDays(new Date(), 90));
      d.closest('.field').dataset.msgRange = `Elige una fecha entre mañana y el ${fmtDate(d.max)}.`;
      const errs = $('#preingreso-errors');
      // Botones "Elegir habitación" preseleccionan el tipo en el formulario
      $$('[data-room]').forEach((link) => link.addEventListener('click', () => {
        pre.elements.habitacion.value = link.dataset.room;
        validateField(pre.elements.habitacion.closest('.field'));
        toast(`Elegiste habitación ${link.dataset.room}. Completa el pre-registro.`);
      }));
      pre.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!validateGroup(pre, errs)) return;
        await withLoading($('[type=submit]', pre), 1200);
        const folio = `PRE-${String(Date.now()).slice(-5)}`;
        const room = pre.elements.habitacion.selectedOptions[0].textContent;
        const box = $('#preingreso-success');
        box.innerHTML = `
          <div class="success-panel">
            <div class="success-icon">${svg('check', 'icon-lg')}</div>
            <h3 tabindex="-1" style="font-size:var(--fs-xl)">Pre-registro recibido</h3>
            <span class="folio">${folio}</span>
            <p>Habitación solicitada: <strong>${esc(room)}</strong> para el <strong>${fmtDate(d.value)}</strong>. Te llamaremos al <strong>${esc(pre.elements.telPre.value)}</strong> en menos de 24 horas para confirmar disponibilidad.</p>
            <p class="text-muted">El día del ingreso llega a <strong>Admisión (planta baja, Torre A)</strong> a las 7:00 con este folio, tu identificación y la orden médica.</p>
            <button type="button" class="btn btn--secondary no-print" onclick="window.print()">${svg('printer')} Imprimir comprobante</button>
          </div>`;
        pre.classList.add('hidden'); box.classList.remove('hidden'); $('h3', box).focus();
        toast('Pre-registro enviado', { type: 'success' });
      });
    }
  }

  /* =========================================================
     CONTACTO
     ========================================================= */
  function initContact() {
    const f = $('#contact-form');
    if (!f) return;
    const errs = $('#contact-errors');
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validateGroup(f, errs)) return;
      await withLoading($('[type=submit]', f), 1000);
      const name = f.elements.cNombre.value.split(' ')[0];
      f.reset();
      $$('.field', f).forEach((w) => w.classList.remove('is-valid'));
      $$('textarea', f).forEach((ta) => ta.dispatchEvent(new Event('input')));
      const ok = $('#contact-success');
      ok.innerHTML = `${svg('check-circle')}<div><strong>Gracias, ${esc(name)}. Recibimos tu mensaje.</strong><p>Te responderemos por correo en un máximo de 2 días hábiles.</p></div>`;
      ok.classList.remove('hidden'); ok.focus();
      toast('Mensaje enviado', { type: 'success' });
    });
  }

  /* =========================================================
     PRINCIPIOS: panel de métricas locales (P20)
     ========================================================= */
  function initMetrics() {
    const box = $('#metrics');
    if (!box) return;
    const fb = store.get('aurora-feedback', {});
    const pages = { inicio: 'Inicio', hospitalizacion: 'Hospitalización', medicos: 'Médicos', citas: 'Agendar cita', contacto: 'Contacto', principios: 'Principios' };
    const maxV = Math.max(1, ...Object.values(metrics.views));
    const bar = (label, val, max, txt) => `<div class="metric-row"><span>${label}</span><div class="bar" role="img" aria-label="${label}: ${txt}"><span style="width:${(val / max) * 100}%"></span></div><strong>${txt}</strong></div>`;

    $('#m-views').innerHTML = Object.entries(pages).map(([k, l]) => bar(l, metrics.views[k] || 0, maxV, `${metrics.views[k] || 0}`)).join('');

    const f1 = metrics.funnel.paso1 || 0;
    const funnel = [['paso1', 'Paso 1 · Especialidad'], ['paso2', 'Paso 2 · Fecha y hora'], ['paso3', 'Paso 3 · Datos'], ['paso4', 'Paso 4 · Confirmar'], ['confirmada', 'Cita confirmada']];
    $('#m-funnel').innerHTML = f1 ? funnel.map(([k, l]) => bar(l, metrics.funnel[k] || 0, f1, `${Math.round(((metrics.funnel[k] || 0) / f1) * 100)}%`)).join('') : '<p class="text-muted">Aún no hay datos. Inicia una cita en "Agendar cita" para ver el embudo.</p>';

    const fbRows = Object.entries(fb);
    $('#m-feedback').innerHTML = fbRows.length ? fbRows.map(([k, v]) => {
      const tot = v.yes + v.no;
      return bar(pages[k] || k, v.yes, tot, `${Math.round((v.yes / tot) * 100)}% sí`);
    }).join('') + (fbRows.some(([, v]) => v.comments.length) ? `<h4 class="mt-5">Comentarios recibidos</h4><ul>${fbRows.flatMap(([k, v]) => v.comments.map((c) => `<li><strong>${pages[k] || k}:</strong> ${esc(c)}</li>`)).join('')}</ul>` : '') : '<p class="text-muted">Aún no hay respuestas. Usa el recuadro "¿Encontraste lo que buscabas?" al final de cada página.</p>';

    $('#metrics-reset').addEventListener('click', () => $('#reset-dialog').showModal());
    $('#reset-keep').addEventListener('click', () => $('#reset-dialog').close());
    $('#reset-confirm').addEventListener('click', () => {
      ['aurora-metrics', 'aurora-feedback'].forEach((k) => store.del(k));
      location.reload();
    });
  }

  /* ---------- Arranque ---------- */
  hydrateIcons();
  initNav();
  initA11y();
  initOpenStatus();
  setupValidation(document);
  initFeedback();
  renderSpecialties();
  initDoctors();
  initBooking();
  initHospital();
  initContact();
  initMetrics();
  $('#year') && ($('#year').textContent = new Date().getFullYear());
})();

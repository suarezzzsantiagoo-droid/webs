/**
 * The Cutman Co. — API de turnos sobre UN SOLO Google Calendar
 * ------------------------------------------------------------
 * Se pega en script.google.com y se publica como "Aplicación web".
 * La página llama a esta URL para:
 *   GET  ?action=busy&from=<ms>&to=<ms>   → horarios ocupados de cada barbero
 *   POST {pro, start, min, servicio, ...} → crea el turno en el calendario
 *
 * Cómo se sabe de qué barbero es cada evento del calendario:
 *   1. Los turnos creados desde la web ya vienen marcados con el barbero.
 *   2. Los eventos cargados a mano: si el título tiene el nombre de un barbero
 *      ("Almuerzo Javier", "Turno Pedro con Tadeo") bloquean SOLO a ese barbero.
 *   3. Si el título no tiene ningún nombre ("Feriado", "Cerrado"), bloquea A TODOS.
 */

const CONFIG = {
  ZONA_HORARIA: 'America/Argentina/Buenos_Aires',

  // Vacío = el calendario principal de la cuenta que publica el script.
  // Para usar otro calendario, pegar su ID (Configuración del calendario > Integrar el calendario).
  CALENDARIO_ID: '',

  // id del barbero (igual que en data.js) → nombre que se busca en los títulos de los eventos
  BARBEROS: {
    javier: 'Javier',
    staff: 'Staff',
    emiliano: 'Emiliano',
    tadeo: 'Tadeo',
    diego: 'Diego',
  },

  // Igual que en data.js. Día: 1 = lunes ... 7 = domingo. [apertura, cierre] en horas.
  HORARIOS: { 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 19] },

  MAX_DIAS: 60,  // no se aceptan turnos más allá de esto
  COLOR_EVENTO: CalendarApp.EventColor.YELLOW,
};

function doGet(e) {
  try {
    const p = e.parameter || {};
    if (p.action === 'busy') return json(ocupados(Number(p.from), Number(p.to)));
    return json({ ok: true, msg: 'API de turnos The Cutman Co. funcionando' });
  } catch (err) {
    return json({ ok: false, error: String(err.message || err) });
  }
}

/** Devuelve { busy: { javier: [[ini, fin], ...], ... }, all: [[ini, fin], ...] }.
 *  Solo horarios: nunca se envían nombres ni datos de clientes. */
function ocupados(from, to) {
  if (!isFinite(from) || !isFinite(to) || to <= from) throw new Error('rango inválido');
  const limite = Date.now() + (CONFIG.MAX_DIAS + 1) * 864e5;
  const eventos = calendario().getEvents(new Date(from), new Date(Math.min(to, limite)));
  const busy = {}, all = [];
  Object.keys(CONFIG.BARBEROS).forEach(function (id) { busy[id] = []; });
  eventos.forEach(function (ev) {
    const rango = [ev.getStartTime().getTime(), ev.getEndTime().getTime()];
    const ids = barberosDe(ev);
    if (ids.length) ids.forEach(function (id) { busy[id].push(rango); });
    else all.push(rango);
  });
  return { ok: true, busy: busy, all: all };
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // evita que dos personas reserven el mismo horario a la vez
    const d = JSON.parse(e.postData.contents);
    const pro = String(d.pro || '');
    if (!CONFIG.BARBEROS[pro]) return json({ ok: false, error: 'barbero desconocido' });

    const inicio = new Date(Number(d.start));
    const min = Number(d.min);
    const nombre = texto(d.nombre, 80);
    const tel = texto(d.tel, 25);
    const telDigitos = tel.replace(/\D/g, '');

    if (!isFinite(inicio.getTime())) return json({ ok: false, error: 'fecha inválida' });
    if (!(min >= 10 && min <= 180)) return json({ ok: false, error: 'duración inválida' });
    if (nombre.length < 2) return json({ ok: false, error: 'falta el nombre' });
    if (telDigitos.length < 8) return json({ ok: false, error: 'teléfono inválido' });
    if (inicio.getTime() < Date.now()) return json({ ok: false, error: 'ese horario ya pasó' });
    if (inicio.getTime() > Date.now() + CONFIG.MAX_DIAS * 864e5) return json({ ok: false, error: 'fecha demasiado lejana' });

    const fin = new Date(inicio.getTime() + min * 60000);
    if (!dentroDeHorario(inicio, fin)) return json({ ok: false, error: 'fuera del horario de atención' });

    const cal = calendario();
    const choca = cal.getEvents(inicio, fin).some(function (ev) {
      const ids = barberosDe(ev);
      return ids.length === 0 || ids.indexOf(pro) >= 0;
    });
    if (choca) return json({ ok: false, error: 'ocupado' });

    const barbero = CONFIG.BARBEROS[pro];
    const ev = cal.createEvent(barbero + ' · ' + texto(d.servicio, 120) + ' — ' + nombre, inicio, fin, {
      location: texto(d.sucursal, 200),
      description: [
        'Barbero: ' + barbero,
        'Cliente: ' + nombre,
        'WhatsApp: ' + tel + '  →  https://wa.me/' + telDigitos,
        'Servicio: ' + texto(d.servicio, 120),
        d.precio ? 'Precio: $' + Number(d.precio).toLocaleString('es-AR') : '',
        d.nota ? 'Comentario: ' + texto(d.nota, 300) : '',
        '',
        'Reservado desde la web.',
      ].filter(String).join('\n'),
    });
    ev.setTag('barbero', pro);
    ev.setColor(CONFIG.COLOR_EVENTO);
    return json({ ok: true, id: ev.getId() });
  } catch (err) {
    return json({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- utilidades ---------- */

function calendario() {
  const cal = CONFIG.CALENDARIO_ID ? CalendarApp.getCalendarById(CONFIG.CALENDARIO_ID) : CalendarApp.getDefaultCalendar();
  if (!cal) throw new Error('no se encontró el calendario');
  return cal;
}

/** ids de los barberos a los que corresponde un evento ([] = es para todos). */
function barberosDe(ev) {
  const tag = ev.getTag('barbero');
  if (tag && CONFIG.BARBEROS[tag]) return [tag];
  const titulo = ' ' + sinAcentos(ev.getTitle()).toLowerCase() + ' ';
  return Object.keys(CONFIG.BARBEROS).filter(function (id) {
    const nombre = sinAcentos(CONFIG.BARBEROS[id]).toLowerCase();
    return new RegExp('[^a-z0-9]' + nombre + '[^a-z0-9]').test(titulo);
  });
}

function dentroDeHorario(inicio, fin) {
  const tz = CONFIG.ZONA_HORARIA;
  const h = CONFIG.HORARIOS[Number(Utilities.formatDate(inicio, tz, 'u'))];
  if (!h) return false;
  const minutos = function (d) { return Number(Utilities.formatDate(d, tz, 'H')) * 60 + Number(Utilities.formatDate(d, tz, 'm')); };
  const mismoDia = Utilities.formatDate(inicio, tz, 'yyyyMMdd') === Utilities.formatDate(fin, tz, 'yyyyMMdd');
  return mismoDia && minutos(inicio) >= h[0] * 60 && minutos(fin) <= h[1] * 60;
}

function sinAcentos(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function texto(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Ejecutá esta función una vez desde el editor para dar permisos y ver que todo esté bien. */
function probarConfiguracion() {
  const cal = calendario();
  Logger.log('Calendario OK: ' + cal.getName());
  const r = ocupados(Date.now(), Date.now() + 7 * 864e5);
  Object.keys(r.busy).forEach(function (id) { Logger.log(id + ': ' + r.busy[id].length + ' eventos en 7 días'); });
  Logger.log('Para todos: ' + r.all.length + ' eventos en 7 días');
}

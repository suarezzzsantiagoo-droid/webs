#!/usr/bin/env node
/*
 * Prueba el script de Google (Code.gs) sin Google: simula Calendar, Mail, Lock y la hora de Argentina.
 * Cubre: ocupados por barbero, feriados, reservas, choques, horarios, validaciones,
 * calendarios personales y avisos por mail.
 * Uso:  TZ=UTC node probar-apps-script.js ruta/a/Code.gs
 * Los ids de barberos (javier, diego, tadeo, emiliano) son los de la plantilla: adaptalos si cambian.
 */
const fs = require('fs'), assert = require('assert');
const TZ = 'America/Argentina/Buenos_Aires';
// ---- mocks de Google ----
const events = [];
function mkEvent(title, start, end, tag) {
  const tags = {}; if (tag) tags.barbero = tag;
  return { title, start, end, tags, getTitle: () => title, getStartTime: () => new Date(start), getEndTime: () => new Date(end),
    getTag: (k) => tags[k] || null, setTag: (k, v) => { tags[k] = v; }, setColor() {}, getId: () => 'ev' + Math.random() };
}
const cal = { getName: () => 'Principal',
  getEvents: (a, b) => events.filter(e => e.start < b.getTime() && e.end > a.getTime()),
  createEvent: (t, a, b, o) => { const e = mkEvent(t, a.getTime(), b.getTime()); e.opts = o; events.push(e); return e; } };
const personales = {};
const mkCal = (evs) => ({ getName: () => 'personal', getEvents: (a, b) => evs.filter(e => e.start < b.getTime() && e.end > a.getTime()) });
global.CalendarApp = { EventColor: { YELLOW: 5 }, getDefaultCalendar: () => cal, getCalendarById: (id) => personales[id] || null };
global.LockService = { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) };
global.ContentService = { MimeType: { JSON: 'json' }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) };
global.Logger = { log: () => {} };
const mails = []; global.MailApp = { sendEmail: (m) => mails.push(m) };
global.Session = { getEffectiveUser: () => ({ getEmail: () => 'barberia@gmail.com' }) };
global.Utilities = { formatDate(d, tz, f) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(d).map(x => [x.type, x.value]));
  if (f === 'u') return String({ Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[p.weekday]);
  if (f === 'H') return String(Number(p.hour)); if (f === 'm') return String(Number(p.minute));
  if (f === 'yyyyMMdd') return p.year + p.month + p.day; if (f === 'dd/MM') return p.day + '/' + p.month; if (f === 'HH:mm') return p.hour + ':' + p.minute; throw new Error(f);
} };
eval(fs.readFileSync(process.argv[2] || 'google-apps-script/Code.gs', 'utf8').replace('const CONFIG', 'global.CONFIG'));

// hora de Buenos Aires (UTC-3, sin horario de verano) → ms
const ba = (daysAhead, h, m = 0) => { const n = new Date(); const d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + daysAhead, h + 3, m)); return d.getTime(); };
// próximo día de semana (1=lun..6=sáb, 0=dom) en BA
const next = (dow) => { for (let i = 1; i < 9; i++) { const d = new Date(ba(i, 12)); const w = Number(Utilities.formatDate(d, TZ, 'u')) % 7; if (w === dow) return i; } };
const post = (o) => JSON.parse(doPost({ postData: { contents: JSON.stringify(o) } }).s);
const base = { servicio: 'Corte', precio: 26000, sucursal: 'VEN', nombre: 'Juan Pérez', tel: '11 2345 6789', nota: '' };
let ok = 0; const t = (name, fn) => { fn(); ok++; console.log('✓', name); };

const lun = next(1), sab = next(6), dom = next(0), mar = next(2);
events.push(mkEvent('Almuerzo Javier', ba(lun, 13), ba(lun, 14)));
events.push(mkEvent('Feriado', ba(mar, -3 + 0) , ba(mar + 1, -3)));  // todo el día martes
events.push(mkEvent('Turno Ana con Tadeo', ba(lun, 15), ba(lun, 16)));

t('GET busy clasifica por barbero', () => {
  const r = JSON.parse(doGet({ parameter: { action: 'busy', from: String(ba(0, 0)), to: String(ba(10, 0)) } }).s);
  assert(r.ok); assert.equal(r.busy.javier.length, 1); assert.equal(r.busy.tadeo.length, 1); assert.equal(r.all.length, 1);
  assert.equal(r.busy.diego.length, 0); assert(!JSON.stringify(r).includes('Ana'), 'no expone nombres');
});
t('GET sin acción responde ok', () => assert(JSON.parse(doGet({ parameter: {} }).s).ok));
t('GET rango inválido', () => assert.equal(JSON.parse(doGet({ parameter: { action: 'busy', from: 'x', to: '1' } }).s).ok, false));
t('POST reserva OK', () => { const r = post({ ...base, pro: 'diego', start: ba(lun, 10), min: 30 }); assert(r.ok, JSON.stringify(r));
  const m = mails[mails.length - 1]; assert.equal(m.to, 'barberia@gmail.com'); assert(m.subject.startsWith('✂️ Nuevo turno:') && m.subject.includes('Diego') && m.subject.includes('Juan Pérez'), m.subject);
  assert(m.body.includes('WhatsApp: 11 2345 6789') && m.body.includes('Servicio: Corte'), m.body);
  const e = events[events.length - 1]; assert.equal(e.getTag('barbero'), 'diego'); assert(e.title.startsWith('Diego · Corte — Juan Pérez')); assert(e.opts.description.includes('wa.me/1123456789')); });
t('POST mismo barbero y hora → ocupado', () => assert.equal(post({ ...base, pro: 'diego', start: ba(lun, 10), min: 30 }).error, 'ocupado'));
t('POST solapado parcial → ocupado', () => assert.equal(post({ ...base, pro: 'diego', start: ba(lun, 9, 45) + 0, min: 30 }).error, 'fuera del horario de atención'));
t('POST solapado 10:15 → ocupado', () => assert.equal(post({ ...base, pro: 'diego', start: ba(lun, 10, 15), min: 45 }).error, 'ocupado'));
t('POST otro barbero misma hora → OK', () => assert(post({ ...base, pro: 'javier', start: ba(lun, 10), min: 30 }).ok));
t('POST justo al terminar otro turno → OK', () => assert(post({ ...base, pro: 'diego', start: ba(lun, 10, 30), min: 30 }).ok));
t('POST en almuerzo de Javier → ocupado', () => assert.equal(post({ ...base, pro: 'javier', start: ba(lun, 13, 30), min: 30 }).error, 'ocupado'));
t('POST Diego en almuerzo de Javier → OK', () => assert(post({ ...base, pro: 'diego', start: ba(lun, 13, 30), min: 30 }).ok));
t('POST en feriado → ocupado', () => assert.equal(post({ ...base, pro: 'emiliano', start: ba(mar, 11), min: 30 }).error, 'ocupado'));
t('POST domingo → fuera de horario', () => assert.equal(post({ ...base, pro: 'tadeo', start: ba(dom, 11), min: 30 }).error, 'fuera del horario de atención'));
t('POST sábado 18:45 de 30 min (cierra 19) → fuera de horario', () => assert.equal(post({ ...base, pro: 'tadeo', start: ba(sab, 18, 45), min: 30 }).error, 'fuera del horario de atención'));
t('POST sábado 18:30 de 30 min → OK', () => assert(post({ ...base, pro: 'tadeo', start: ba(sab, 18, 30), min: 30 }).ok));
t('POST en el pasado', () => assert.equal(post({ ...base, pro: 'tadeo', start: Date.now() - 3600e3, min: 30 }).error, 'ese horario ya pasó'));
t('POST demasiado lejos', () => assert.equal(post({ ...base, pro: 'tadeo', start: ba(90, 11), min: 30 }).error, 'fecha demasiado lejana'));
t('POST teléfono inválido', () => assert.equal(post({ ...base, tel: '123', pro: 'tadeo', start: ba(lun, 11), min: 30 }).error, 'teléfono inválido'));
t('POST sin nombre', () => assert.equal(post({ ...base, nombre: ' ', pro: 'tadeo', start: ba(lun, 11), min: 30 }).error, 'falta el nombre'));
t('POST barbero desconocido', () => assert.equal(post({ ...base, pro: 'pepe', start: ba(lun, 11), min: 30 }).error, 'barbero desconocido'));
t('POST duración inválida', () => assert.equal(post({ ...base, pro: 'tadeo', start: ba(lun, 11), min: 999 }).error, 'duración inválida'));
t('POST JSON roto no rompe', () => assert.equal(JSON.parse(doPost({ postData: { contents: '{mal' } }).s).ok, false));
t('POST textos largos se recortan', () => { const r = post({ ...base, nombre: 'x'.repeat(500), pro: 'emiliano', start: ba(lun, 17), min: 30 }); assert(r.ok); assert(events[events.length - 1].title.length < 250); });
t('Evento "Turno Ana con Tadeo" bloquea solo a Tadeo', () => { assert.equal(post({ ...base, pro: 'tadeo', start: ba(lun, 15), min: 30 }).error, 'ocupado'); assert(post({ ...base, pro: 'emiliano', start: ba(lun, 15), min: 30 }).ok); });
t('probarConfiguracion corre', () => probarConfiguracion());

// ---- calendarios personales ----
const medico = []; personales['diego@gmail.com'] = mkCal(medico);
CONFIG.CALENDARIOS_PERSONALES.diego = 'diego@gmail.com';
CONFIG.CALENDARIOS_PERSONALES.tadeo = 'tadeo@gmail.com';  // no compartido: no se puede leer
medico.push(mkEvent('Médico', ba(lun, 17), ba(lun, 18)));
medico.push(mkEvent('Vacaciones', ba(sab, -3), ba(sab + 1, -3)));
t('Personal: el médico de Diego aparece como ocupado SOLO para Diego', () => {
  const r = JSON.parse(doGet({ parameter: { action: 'busy', from: String(ba(0, 0)), to: String(ba(10, 0)) } }).s);
  assert(r.busy.diego.some(([a, b]) => a === ba(lun, 17) && b === ba(lun, 18)));
  assert(!r.busy.javier.some(([a]) => a === ba(lun, 17)));
  assert(!JSON.stringify(r).includes('Médico'), 'no expone el título');
});
t('Personal: no se puede reservar a Diego en su médico', () => assert.equal(post({ ...base, pro: 'diego', start: ba(lun, 17, 30), min: 30 }).error, 'ocupado'));
t('Personal: Javier sí se puede a esa hora', () => assert(post({ ...base, pro: 'javier', start: ba(lun, 17, 30), min: 30 }).ok));
t('Personal: vacaciones de todo el día bloquean a Diego el sábado', () => assert.equal(post({ ...base, pro: 'diego', start: ba(sab, 11), min: 30 }).error, 'ocupado'));
t('Personal: calendario no compartido no rompe nada (Tadeo reserva normal)', () => assert(post({ ...base, pro: 'tadeo', start: ba(lun, 18), min: 30 }).ok));
t('Personal: si Google falla al leerlo, la página sigue', () => { personales['diego@gmail.com'] = { getEvents() { throw new Error('boom'); } };
  assert(JSON.parse(doGet({ parameter: { action: 'busy', from: String(ba(0, 0)), to: String(ba(10, 0)) } }).s).ok); });
t('probarConfiguracion informa calendarios personales', () => { const logs = []; Logger.log = (m) => logs.push(m); probarConfiguracion();
  assert(logs.some(l => l.includes('tadeo') && l.includes('NO se pudo leer'))); assert(logs.some(l => l.includes('diego') && l.includes('OK'))); });
t('sinAcentos sigue funcionando ("Almuerzo Emilíano")', () => assert.deepEqual(barberosDe(mkEvent('Almuerzo Emilíano', 0, 1)), ['emiliano']));
t('Aviso: un turno rechazado (ocupado) no manda mail', () => { const n = mails.length; post({ ...base, pro: 'javier', start: ba(lun, 13, 30), min: 30 }); assert.equal(mails.length, n); });
t('Aviso: si falla el mail, el turno igual queda reservado', () => { MailApp.sendEmail = () => { throw new Error('cuota'); }; assert(post({ ...base, pro: 'emiliano', start: ba(lun, 19), min: 30 }).ok); });
t('Aviso: con MAILS_AVISO va a esos mails', () => { CONFIG.MAILS_AVISO = 'a@x.com,b@x.com'; let to; MailApp.sendEmail = (m) => { to = m.to; }; post({ ...base, pro: 'javier', start: ba(lun, 19), min: 30 }); assert.equal(to, 'a@x.com,b@x.com'); });
t('Aviso: AVISO_POR_MAIL false no manda nada', () => { CONFIG.AVISO_POR_MAIL = false; let n = 0; MailApp.sendEmail = () => n++; post({ ...base, pro: 'emiliano', start: ba(lun, 18, 30), min: 30 }); assert.equal(n, 0); });
console.log(`\n${ok} pruebas del script de Google OK`);

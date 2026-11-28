# The Cutman Co. — Reservá tu turno

Página web de **The Cutman Co. — Barber & Outfitters** (Tigre, Buenos Aires) para reservar turnos online.

**Cómo se reserva:** sucursal → servicio → día y horario → barbero disponible → datos → turno agendado en Google Calendar.

## Guías

| Para | Guía |
|---|---|
| Los dueños: cambiar precios, servicios, barberos, fotos y horarios | [GUIA-PARA-LOS-DUENOS.md](GUIA-PARA-LOS-DUENOS.md) |
| Conectar la agenda con Google Calendar | [INSTRUCCIONES-GOOGLE-CALENDAR.md](INSTRUCCIONES-GOOGLE-CALENDAR.md) |
| Publicar la página gratis y entregarla | [PUBLICAR-Y-ENTREGAR.md](PUBLICAR-Y-ENTREGAR.md) |

## Archivos

| Archivo | Qué es |
|---|---|
| `data.js` | **Lo único que se edita normalmente:** precios, servicios, barberos, sucursales, horarios y WhatsApp |
| `img/` | Fotos |
| `index.html`, `styles.css`, `app.js` | La página: diseño y funcionamiento |
| `google-apps-script/Code.gs` | La conexión con Google Calendar, que se pega en script.google.com |
| `scripts/validar-datos.js` | Revisa `data.js` antes de publicar |
| `.github/workflows/publicar.yml` | Revisa y publica automáticamente en GitHub Pages |

## Probarla en la compu

Abrí `index.html` en el navegador. Sin Google Calendar conectado (`apiUrl` vacío en `data.js`), funciona en **modo demo**, con horarios ocupados simulados.

# The Cutman Co. — Página de turnos

Página para reservar turnos online en The Cutman Co. Funciona en celular y en computadora.

**Recorrido de la reserva:** sucursal → servicio → día y horario → barbero disponible → datos → turno agendado.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `styles.css` | Colores y diseño (negro y dorado, como el Instagram) |
| `app.js` | Lógica de la reserva |
| `data.js` | **Lo que se edita:** precios, servicios, barberos, sucursales, horarios y WhatsApp |
| `img/` | Fotos del equipo |
| `google-apps-script/Code.gs` | Conexión con Google Calendar |
| `INSTRUCCIONES-GOOGLE-CALENDAR.md` | Cómo conectar el calendario, paso a paso |

## Verla en la compu

Abrí `index.html` en el navegador.

Sin Google Calendar conectado (`apiUrl` vacío en `data.js`), la página funciona en **modo demo**, con horarios ocupados simulados.

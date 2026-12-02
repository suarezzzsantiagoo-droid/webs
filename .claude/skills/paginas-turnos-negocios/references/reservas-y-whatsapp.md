# Reserva y conexión con WhatsApp

## El orden de los pasos (y por qué)

**Sucursal → Servicio → Día y horario → Profesional → Datos**

- Primero la **sucursal**: cada una tiene su equipo. Mostrá la dirección, quiénes atienden y un link "Ver en Google Maps".
- Después el **servicio**: el cliente sabe qué quiere antes que con quién.
- Luego **día y horario**: solo se ofrecen horarios donde **al menos un profesional** de esa sucursal está libre y trabaja.
- Recién ahí el **profesional**: los libres a esa hora, con foto. Los ocupados aparecen en gris ("No disponible a esa hora"). Si hay más de uno libre, sumá "El primero disponible".
- Por último los **datos**: nombre, WhatsApp y comentario opcional. Se recuerdan para la próxima vez (en el navegador).

Barra inferior fija con el resumen de lo elegido y el botón "Continuar", que solo se habilita cuando el paso está completo. Los días cerrados y los horarios pasados (o a menos de 30 minutos) no se ofrecen.

## Precio

Por defecto, **precio único por servicio** (igual con cualquier profesional y en cualquier sucursal): es más simple para el cliente y para los dueños. Si el negocio cobra distinto según el profesional, preguntá antes de agregarlo.

## Mensaje de WhatsApp (sin servidor)

El link es `https://wa.me/<NUMERO>?text=` + `encodeURIComponent(mensaje)`.
- El número va en un solo lugar (`whatsapp` en `data.js`), en formato internacional y solo con dígitos. En Argentina: `549` + código de área sin el 0 + número sin el 15. Ej.: `11 5828-5309` → `5491158285309`.
- Los botones simples (portada, pie) usan `https://wa.me/<NUMERO>` con `target="_blank" rel="noopener"`.

Formato del pedido (**sin emojis**: en algunos equipos llegan como "�"):

```
*NUEVO TURNO*
────────────
*Servicio:* {servicio}
*Día:* {Martes 02/12}
*Hora:* {15:00} h
*Sucursal:* {sucursal}
*Barbero:* {profesional}
────────────
*Nombre:* {nombre}
*WhatsApp:* {teléfono}
*Comentario:* {si escribió algo}
────────────
¡Hola! Quiero reservar este turno. ¿Me lo confirman?
```

Los asteriscos se ven antes de enviar y después WhatsApp los convierte en **negrita**: es normal.

## Validación antes de abrir WhatsApp

No abras WhatsApp si falta el horario, el nombre o un teléfono de al menos 8 dígitos. Mostrá el error **al lado del botón** y llevá el cursor al campo:
- "Te falta elegir un horario."
- "Te falta completar tu nombre."
- "Revisá tu número de WhatsApp."

## Después de tocar el botón

- Abrí WhatsApp con `window.open(url, "_blank")` **dentro del mismo toque** (si hay una espera antes, el navegador lo bloquea). Si devuelve `null`, usá `location.href = url`.
- Pantalla final: "Listo, {nombre}. Se abrió WhatsApp con tu pedido: tocá Enviar y te confirmamos el turno", con el resumen del turno y dos botones: **"Abrir WhatsApp de nuevo"** y **"Cambiar algo"** (vuelve a la reserva con todo lo elegido).
- Título de esa pantalla: "¡Ya casi!" (el turno todavía no está confirmado).

## Modo con Google Calendar

Si `apiUrl` tiene la URL del script, la página lee los ocupados reales y guarda el turno sola (ver `google-calendar.md`). La pantalla final dice "Tu turno ya quedó agendado" y ofrece "Avisar por WhatsApp" como opcional. Preguntale al negocio si además quiere que se siga abriendo WhatsApp siempre.

## Sin calendario: todos los horarios disponibles

Nunca dejes horarios "ocupados" simulados en una página real: el cliente vería horarios bloqueados sin motivo. Se ofrecen todos los del local y el negocio confirma o propone otro por WhatsApp. Avisale al negocio que, mientras no conecten el calendario, revisen su agenda antes de confirmar.

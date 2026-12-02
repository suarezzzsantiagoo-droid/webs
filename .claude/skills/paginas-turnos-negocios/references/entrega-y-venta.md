# Entrega y venta

## Qué se le manda al negocio

1. **Mensaje de presentación** (abajo).
2. **Guía de 2 páginas:** `assets/guia-cliente.html` con los `{{...}}` reemplazados + `listo.png` (captura de la pantalla final en celular).
   - `node scripts/guia-a-pdf-e-imagenes.js guia.html salida "Guia-Negocio"` → PDF + una JPG por página.
   - Por **Instagram no se pueden mandar PDFs**: mandá las JPG (se guardan manteniéndolas apretadas → Guardar imagen).
   - Que no tenga pasos técnicos: el calendario va como "Opcional: se los conecto yo".
   - Si agregás texto, revisá que no aparezca una página casi vacía.
3. **QR** (solo si lo piden): `python3 scripts/hacer-qr.py "https://<org>.github.io" "Nombre" qr.png`. El script verifica que el QR abra el link.

## Mensaje de presentación (modelo)

> ¡Hola! ¿Cómo están? Soy **[nombre]** 😊
>
> Junto con un amigo arrancamos un proyecto en el que **armamos páginas web para negocios**, pensadas para que sus clientes puedan reservar fácil desde el celular.
>
> Les preparamos una **página de turnos para [Negocio]**, con su estilo, sus colores y su equipo:
> 👉 **[link]**
>
> Sus clientes eligen sucursal, servicio, día, horario y [profesional], y el pedido les llega directo al **WhatsApp del local**.
>
> Si les gusta y la quieren para el local, el servicio tiene un **costo único** y la página pasa a ser **suya**, **sin abonos mensuales**. Con gusto les paso el precio y los detalles.
>
> Los invito a probarla desde el celular. Nos encantaría saber qué les parece. ¡Cualquier cosa, me escriben! 💈

**Para explicar la guía:**
> Les dejo también una **guía cortita** 📄 para que tengan todo a mano: cómo funciona la página, cómo les llegan los pedidos por WhatsApp y cómo empezar a usarla (por ejemplo, poniendo el link en el Instagram). Así la pueden ver tranquilos cuando tengan un rato.

(En los mensajes que manda una persona, los emojis no tienen problema: el que los rompe es el link `wa.me`.)

## Si aceptan el calendario

> ¡Genial! Para conectarles el calendario necesito solo dos cositas:
> 1️⃣ El **Gmail del negocio**.
> 2️⃣ Que me compartan su Google Calendar: desde una compu, **calendar.google.com** → ⚙️ **Configuración** → su calendario → **Compartir con personas específicas** → **Agregar personas** → **[mail]** con el permiso **Hacer cambios en eventos** → **Enviar**.
> Y si alguien del equipo tiene días u horarios distintos a los del local, me avisan.

## Precio (Argentina; revisar valores actuales antes de cotizar)

Buscá en la web los precios actuales de: su sistema de turnos (por ejemplo, AgendaPro cobra todos los meses y el plan sube con la cantidad de profesionales) y de una landing page freelance. Con esas referencias:

- **Página + WhatsApp:** en el rango de una landing freelance con experiencia.
- **Completa (con calendario y avisos):** algo más, porque reemplaza de verdad al sistema pago.
- **Argumento:** "con lo que pagan de [sistema] en un año, la página queda suya y no pagan más".
- **Primer cliente:** precio de lanzamiento a cambio de mostrarla como trabajo realizado y una recomendación.
- **Forma de pago:** 50% al aceptar y 50% al entregar. Validez de 15 días (por inflación).
- **Qué incluye:** página, conexión del calendario, traspaso de la propiedad y un mes de cambios chicos. Después: precio por cambio o mantenimiento **opcional** (que no sea un abono obligatorio, porque esa es la promesa).

## Al cerrar

- Sumar al negocio como **Propietario** (Owner) de la organización de GitHub.
- Darles `GUIA-PARA-LOS-DUENOS.md` (cambiar precios, servicios, equipo, fotos, horarios, con botones bilingües) si van a editar ellos.
- Confirmar que el link quedó en la bio de Instagram / Linktree y en Google Maps.

---
name: paginas-turnos-negocios
description: Crear, mejorar, publicar y vender páginas web de turnos/reservas para negocios locales (barberías, peluquerías, estética, uñas, spa, consultorios, estudios de tatuaje, profesores, canchas) con la identidad de su Instagram, reserva paso a paso, pedido por WhatsApp (wa.me, sin servidor), Google Calendar opcional y publicación gratis en GitHub Pages con el nombre del negocio. Usar siempre que el usuario quiera hacer o rediseñar la página de un negocio a partir de capturas de su Instagram o de su sistema de turnos actual (AgendaPro, Booksy, Calendly, Fresha, Weibook, etc.), conectar reservas a WhatsApp o Google Calendar, publicar la página con link propio, armar la guía/QR/mensaje para entregársela al cliente, o calcular cuánto cobrarla — aunque no diga "skill" ni "turnos".
---

# Páginas de turnos para negocios locales

Proceso probado con The Cutman Co. (barbería con 2 sucursales y 4 barberos) para crear una página que **reemplace el sistema de turnos pago** del negocio: con su estilo, sin abono mensual y fácil de mantener por los dueños.

Quien usa esta skill suele **no ser programador** (vende páginas a negocios). Hablale en castellano rioplatense simple, sin jerga técnica, con pasos numerados y nombres de botones **en español y entre paréntesis en inglés** (GitHub y Google pueden aparecer en cualquiera de los dos idiomas).

## Qué se lleva el negocio (el producto)

1. Una página propia con su identidad (colores, tipografías, frases y fotos de su Instagram).
2. Reserva en 5 pasos: **sucursal → servicio → día y horario → profesional disponible → datos**.
3. El pedido llega **por WhatsApp al número del local**, ya escrito. Sin servidor y sin costo.
4. Opcional: **Google Calendar** → solo muestra horarios libres reales, agenda sola y avisa por mail.
5. Publicada **gratis** en `https://<nombre-del-negocio>.github.io`, a nombre de ellos.
6. Precios, servicios, equipo y horarios en **un solo archivo** (`data.js`) con revisión automática que evita romper la página.
7. Entrega lista: guía de 2 páginas (PDF + imágenes para Instagram), QR y mensajes.

## Flujo de trabajo

Seguí estas etapas en orden. Cada una tiene su detalle en `references/`: leé la referencia cuando llegues a esa etapa, no antes.

### 1. Relevamiento → `references/relevamiento.md`
Pedí capturas del Instagram (perfil, publicaciones, historias destacadas) y de su sistema de turnos actual. De ahí sacá servicios, precios, duraciones, equipo, sucursales, horarios, WhatsApp, frases y estilo. **Si falta un dato, preguntá antes de inventarlo**, y al entregar listá lo que asumiste.

### 2. Identidad y contenido → `references/diseno-y-contenido.md`
Los colores y el tono del Instagram dicen a qué público apunta el negocio: la página tiene que verse como una extensión de su marca, no como una plantilla. Usá **sus propias frases** como títulos.

### 3. Construir la página → `assets/plantilla/`
Copiá la plantilla (sitio estático: `index.html`, `styles.css`, `app.js`, `data.js`) a la carpeta del proyecto y adaptala:
- **Todos los datos van en `data.js`** (`window.NEGOCIO`). Reemplazá el número de WhatsApp de ejemplo (`5491100000000`), el Instagram (`CAMBIAR`) y los links `CAMBIAR.github.io` en `index.html`.
- Textos de marca en `index.html` (hero, proceso/ritual, CTA final) y colores en las variables `:root` de `styles.css`.
- La plantilla tiene el contenido de The Cutman Co. como ejemplo: **reemplazá todo** lo de esa marca.
- Recortá las fotos del equipo de las capturas (cuadradas, cara centrada) y **preguntá quién es quién**: no adivines nombres por las caras.
- Reglas de la reserva y de WhatsApp: `references/reservas-y-whatsapp.md`.

### 4. Probar → `references/pruebas.md`
Antes de mostrar nada: `scripts/probar-dispositivos.js` (~200 dispositivos), `scripts/probar-whatsapp.js`, `node scripts/validar-datos.js` de la plantilla y, si hay calendario, `scripts/probar-apps-script.js`. Después **mirá capturas a ojo** (pantalla de 320 px, celular acostado, monitor grande): las pruebas automáticas no ven un título mal cortado ni un botón en dos renglones.

### 5. Publicar → `references/publicacion-github.md`
Organización de GitHub con el nombre del negocio + repositorio `<org>.github.io` + publicación con GitHub Actions (revisa `data.js` antes de publicar y reintenta si GitHub tarda). Hay pasos que solo puede hacer el usuario (crear la organización, instalar la app de Claude, activar Pages): guialo con capturas.

### 6. Google Calendar (opcional) → `references/google-calendar.md`
Ofrecelo como **agregado que hace el vendedor**, no como tarea del cliente: el cliente solo comparte su calendario.

### 7. Entregar y vender → `references/entrega-y-venta.md`
Guía de 2 páginas (`assets/guia-cliente.html` → `scripts/guia-a-pdf-e-imagenes.js`), QR verificado (`scripts/hacer-qr.py`), mensajes listos para copiar y precio.

## Qué agrega valor (y por qué)

- **Su marca, no una plantilla:** es lo que hace que el dueño diga "esto es mío". Por eso sacamos todo de su Instagram.
- **Menos pasos que su sistema actual** y pensado para celular primero: la mayoría reserva desde el link de la bio.
- **Solo muestra lo posible:** profesionales de esa sucursal y libres en ese horario; el precio se ve antes de elegir.
- **Sin abono mensual:** el argumento de venta es "con lo que pagan en un año, la página queda suya".
- **No se rompe cuando la editan:** revisión automática de `data.js` y aviso amable si igual falla.
- **Todo explicado para no técnicos:** guías cortas, botones bilingües, mensajes listos.

## Qué dejamos de lado a propósito

- **Servidor propio, base de datos o pagos online:** costo mensual y mantenimiento; WhatsApp + Google alcanza.
- **API de WhatsApp Business:** cobra por mensaje y pide verificación; `wa.me` es gratis.
- **Emojis en el mensaje de WhatsApp:** en algunos equipos llegan como "�" y se ve poco profesional.
- **Horarios ocupados inventados en producción:** solo sirven para una demo. Sin calendario se ofrecen todos los horarios del local y el negocio confirma por WhatsApp.
- **Precios distintos por profesional o sucursal**, salvo que el dueño lo pida: complica la reserva. Preguntá.
- **Pasos técnicos para el cliente:** si algo es complicado, lo hace el vendedor y el cliente solo comparte un acceso.
- **Publicar como Artifact o en hosting ajeno:** usa la marca de un negocio real; se publica en GitHub de la organización del negocio.

## Errores que ya cometimos (no repetir)

- **Traductor de Chrome:** traduce el editor de Google Apps Script y cambia el código (`America` → `América`, `doGet` → `obtener`) y los botones ("Correr", "Desplegar"). Avisalo siempre: "No traduzcan estas páginas".
- **Precios con punto:** `26.000` en JavaScript es 26. El validador lo frena; explicalo en la guía.
- **Nombre del repositorio:** para el link limpio tiene que ser exactamente `<org>.github.io` (con el guion si la organización lo tiene).
- **Datos reales en plantillas:** nunca dejes el WhatsApp de un cliente en una plantilla o demo de otro: los mensajes le llegarían a él.
- **Comandos encadenados que borran o mueven archivos:** si un paso falla, los siguientes pueden hacer lo contrario de lo esperado. Revisá `git status` antes de subir.
- **Respuestas en inglés:** el usuario habla español; todo lo visible, en español.
- **PDF que se estira:** al agregar texto, una sección queda sola en una página casi vacía. Revisá las páginas después de cada cambio.

## Límites del entorno en la nube (decíselo al usuario sin vueltas)

- No se pueden crear cuentas, organizaciones ni repositorios de GitHub, ni activar Pages: lo hace el usuario con los pasos de `references/publicacion-github.md`.
- Normalmente no se pueden abrir sitios `*.github.io` desde acá: la verificación final la hace el usuario en su celular.
- Solo hay Chromium: Safari y Firefox reales no se prueban (se emulan dispositivos y se cuidan los prefijos `-webkit-`).
- Google real no se prueba desde acá: el script se prueba con simulación y la prueba final es una reserva real a nombre de "PRUEBA".

## Checklist de entrega

- [ ] Ningún dato inventado sin avisar; lista de supuestos confirmada con el usuario.
- [ ] WhatsApp, Instagram y links de `index.html` son los del negocio.
- [ ] `validar-datos.js` ✅, `probar-whatsapp.js` ✅, `probar-dispositivos.js` sin fallas y capturas revisadas a ojo.
- [ ] Publicada en `https://<org>.github.io` con ✅ en la pestaña Acciones (Actions); links viejos redirigen.
- [ ] Guía de 2 páginas (PDF + JPG), QR verificado, mensaje de presentación y precio listos.
- [ ] Si hay calendario: reserva "PRUEBA" aparece en el calendario, llega el mail, se borra.

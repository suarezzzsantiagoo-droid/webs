# Identidad visual y contenido

## Leer la marca en el Instagram

- **Paleta:** sacá 3 o 4 colores de las publicaciones (fondo, acento, texto). En The Cutman Co.: negro/marrón muy oscuro, dorado/bronce y crema → público masculino de 25 a 45 años que paga por una experiencia premium.
- **Tipografías:** si usan una serif elegante en mayúsculas, usá Playfair Display (o similar) para títulos e Inter para textos. Si son de estilo urbano, una sans gruesa; si son de estética/spa, una serif fina o script suave.
- **Tono:** copiá su forma de hablar (voseo, frases cortas, palabras que repiten). Sus frases van como títulos: "No venís solo a cortarte el pelo", "Te vas sintiéndote mejor de lo que llegaste".
- **Detalles de estilo:** textos chicos en mayúsculas espaciadas, líneas finas, brillos suaves. Imitalos con CSS (no con imágenes de texto).

Definí los colores como variables en `:root` de `styles.css` (`--bg`, `--surface`, `--gold`, `--text`, etc.). Así cambiar la paleta para otro negocio es tocar unas pocas líneas.

## Secciones de la página (en este orden)

1. **Barra superior fija:** nombre/logo + botón "Reservar".
2. **Portada (hero):** frase principal de la marca, subtítulo, botones "Reservá tu turno" y "Escribinos por WhatsApp", y debajo rating, promo y "Confirmación por WhatsApp". Foto de ambiente con degradé (en celular, de fondo y oscurecida; en compu, a la derecha con bordes difuminados).
3. **El proceso / ritual:** los pasos de la experiencia, si el negocio los comunica.
4. **Equipo:** foto grupal + lista con foto, nombre, rol y sucursal.
5. **Servicios:** pestañas por categoría, nombre, duración, precio y descripción corta.
6. **Sucursales:** dirección, botones "Reservar acá" (abre la reserva con esa sucursal elegida) y "Cómo llegar" (Google Maps). Horarios agrupados ("Lunes a viernes 10 a 20 hs").
7. **Cierre:** otra frase de marca + botón de reserva.
8. **Pie:** WhatsApp, Instagram, beneficios (ej. "Empresa adherida a DC-FIT").
9. **Barra fija en el celular:** "Reservá tu turno · 10% OFF" (se oculta con el celular acostado).

## Reglas de diseño que ya probamos

- **Celular primero:** casi todos entran desde el link de la bio.
- Margen lateral de 20 px; nada puede generar scroll horizontal.
- Botones de al menos 44 px de alto; en pantallas de 380 px o menos, letra más chica y `white-space: nowrap` en la barra fija.
- Títulos grandes con `text-wrap: balance` y sin `<br>` forzados en pantallas angostas (evita una palabra sola en un renglón).
- Con el celular acostado (alto < 500 px): título más chico, menos espacio arriba y sin barra fija.
- `-webkit-backdrop-filter` y `-webkit-mask-image` además de la versión estándar (Safari).
- Formato de precios propio (`$30.000`), sin `toLocaleString`, para que se vea igual en todos los navegadores.
- Vista previa al compartir (Open Graph) con la **URL completa** de la imagen una vez que se conoce el link final.
- Fotos de personas: recortes cuadrados de unos 240 px para avatares. Si la única fuente es una captura chica, está bien para avatares, no para fondos grandes.

## Textos que se generan desde `data.js`

Rating, promo, horarios agrupados, título de sucursales, nota de precios y la barra fija se arman desde `data.js`. Así, si los dueños cambian un horario o la promo, la página entera se actualiza sola. No escribas esos datos a mano en `index.html`.

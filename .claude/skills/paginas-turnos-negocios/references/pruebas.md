# Pruebas antes de mostrar o entregar

Serví el sitio en local (`python3 -m http.server 8765` en la carpeta del sitio) y corré, desde la carpeta de la skill:

| Prueba | Comando | Qué cubre |
|---|---|---|
| Datos | `node <sitio>/scripts/validar-datos.js` | `data.js` bien escrito: comas, precios sin punto, fotos que existen, sucursales y categorías válidas |
| Dispositivos | `node scripts/probar-dispositivos.js http://localhost:8765/ <capturas>` | ~200 celulares, tablets y computadoras (también acostados): errores, scroll horizontal, textos cortados, botones en 2 renglones, reserva completa |
| WhatsApp | `node scripts/probar-whatsapp.js http://localhost:8765/` | Botones simples, validaciones, mensaje sin emojis, pantalla final, "Cambiar algo", ventanas bloqueadas |
| Script de Google | `TZ=UTC node scripts/probar-apps-script.js <sitio>/google-apps-script/Code.gs` | 37 casos con Google simulado: ocupados, feriados, choques, horarios, validaciones, calendarios personales y mails |

## Pruebas extra que valen la pena cuando cambia la lógica

- **Todas las combinaciones** de sucursal × servicio × profesional: que cada profesional aparezca solo en su sucursal y el total sea el correcto.
- **Fechas especiales** con `page.clock.install`: sábado después del cierre, domingo, antes de abrir, último turno del día, 31/12 a la noche y fin de febrero.
- **Página conectada al Code.gs real con Google simulado** (en el navegador, interceptando la URL del script): reserva, dos clientes reservando lo mismo a la vez (solo uno queda), feriado bloquea el día, almuerzo bloquea a una sola persona, sin conexión al cargar y al confirmar, error 500, profesional con horario propio.
- **`data.js` roto a propósito**: la página tiene que mostrar "Estamos actualizando la página" en lugar de quedar en blanco.
- **Ejemplos de la guía para los dueños**: aplicarlos sobre una copia y verificar que el validador los acepte.

Si una prueba falla, primero fijate si el error está en la prueba (ids que no existen en esa sucursal, un día que justo es domingo, una animación que todavía no terminó). Decí cuál fue el caso.

## Revisión a ojo (no se saltea)

Las pruebas automáticas no detectan cosas que se ven mal. Mirá al menos estas capturas:
- pantalla de 320 px (una palabra sola en un renglón, botón fijo partido en dos);
- celular acostado (título gigante, barra fija tapando);
- monitor grande (foto con bordes duros);
- la pantalla final de la reserva.

## Qué no se puede probar desde la nube (decirlo al entregar)

- Safari y Firefox reales (se emulan dispositivos con Chromium).
- WhatsApp real (abrir y enviar): lo prueba el usuario sin tocar Enviar, o cambiando un momento el número por el suyo.
- Google real: reserva "PRUEBA" con el negocio.
- El sitio publicado en `github.io`: lo abre el usuario en su celular.

# Google Calendar (opcional, gratis)

El código está en `assets/plantilla/google-apps-script/Code.gs` y las instrucciones paso a paso en `assets/plantilla/INSTRUCCIONES-GOOGLE-CALENDAR.md`.

## Cómo funciona

- **Un solo calendario para todo el negocio** (no uno por profesional): menos configuración.
- El script se publica como **Aplicación web** (Web app) de Google Apps Script:
  - `GET ?action=busy&from=&to=` → horarios ocupados por profesional (solo horas, nunca nombres de clientes).
  - `POST` (como `text/plain`, para evitar el preflight de CORS) → valida, revisa choques con un **bloqueo** (LockService) y crea el evento.
- **De quién es cada evento:**
  - Los creados por la página llevan una etiqueta con el profesional.
  - Los cargados a mano: si el título tiene el nombre de un profesional ("Almuerzo Javier"), bloquea solo a ese.
  - Sin ningún nombre en el título ("Feriado", "Cerrado"), bloquea a **todos**.
- **Opcional:** calendario personal de cada profesional (compartido con la cuenta del negocio): todo lo que tenga ahí bloquea su horario.
- **Aviso por mail** de cada turno nuevo (Google no notifica los eventos que crea un script): llega como notificación de Gmail.
- El servidor vuelve a validar horario de atención, pasado, distancia máxima, teléfono, nombre y duración: no confía en lo que manda la página.

## Cómo ofrecerlo (lo más simple para el cliente)

Ofrecelo como **"se los conecto yo"**. El cliente solo hace una cosa:

> Desde una compu, entren a **calendar.google.com** → ⚙️ **Configuración** (Settings) → su calendario → **Compartir con personas específicas** (Share with specific people) → **Agregar personas** (Add people) → [mail del vendedor] → permiso **Hacer cambios en eventos** (Make changes to events) → **Enviar** (Send).

El vendedor crea el script **en su propia cuenta**, con:
- `CALENDARIO_ID` = Gmail del negocio (el calendario compartido),
- `MAILS_AVISO` = Gmail del negocio (si no, los avisos le llegan al vendedor),
- `BARBEROS` (o el nombre que corresponda) con los mismos `id` que `data.js`,
- `HORARIOS` iguales a los de `data.js`.

Contra: los avisos salen desde el Gmail del vendedor, y si deja de trabajar con el negocio hay que pasar el script a la cuenta del negocio (10 minutos). Avisalo.

**Tiempos:** el cliente, 5 minutos; el vendedor, 20 a 30 minutos; conectar la URL y publicar, 5 minutos; la prueba, 5 minutos.

## Pasos que más fallan

- **Traductor de Chrome** en script.google.com: rompe el código. Si los botones dicen "Correr" o "Desplegar", la página está traducida: **Mostrar original** (Show original) → **No traducir nunca este sitio** (Never translate this site). Si el código ya se pegó traducido (`América` con tilde, `obtener` en lugar de `doGet`), borrarlo y pegarlo de nuevo con el botón **Copiar archivo sin formato** (Copy raw file) de GitHub.
- **"Google no verificó esta app"** (Google hasn't verified this app): es normal; **Configuración avanzada** (Advanced) → **Ir a … (no seguro)** (Go to … (unsafe)) → **Permitir** (Allow).
- **Acceso:** al implementar, **Ejecutar como: Yo** (Execute as: Me) y **Quién tiene acceso: Cualquier persona** (Who has access: Anyone). Si al abrir la URL pide iniciar sesión, está mal.
- **Cambios en el código:** publicar con **Gestionar implementaciones** (Manage deployments) → ✏️ → **Nueva versión** (New version), así la URL no cambia.

## La prueba (simple)

1. Abrir la URL `/exec` en el navegador: tiene que mostrar `{"ok":true,...}`.
2. Pegarla en `apiUrl` de `data.js` y publicar.
3. Reservar un turno a nombre de **PRUEBA** desde el celular.
4. Preguntar al negocio: ¿apareció en el calendario? ¿Llegó el mail? Si sí, borrar el evento. Listo.

Antes, corré `TZ=UTC node scripts/probar-apps-script.js Code.gs` (37 pruebas con Google simulado) y una prueba de punta a punta de la página contra el script simulado si cambiaste algo.

## Mantener la agenda al día (para explicarle al negocio)

| Necesitan… | En Google Calendar |
|---|---|
| Anotar un turno de WhatsApp, teléfono o en persona | Evento con el nombre del profesional en el título |
| Bloquear a un profesional | Evento con su nombre ("Almuerzo Javier") |
| Vacaciones de alguien | Evento de todo el día con su nombre |
| Cerrar el local / feriado | Evento de todo el día sin nombres ("Feriado") |
| Cancelar | Borrar el evento |

El día que dejan su sistema anterior: cargar los turnos futuros y desde ese día usar solo Google Calendar (dos agendas a la vez generan turnos superpuestos). Los feriados no se detectan solos: cargarlos a principio de mes.

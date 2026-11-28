# Conectar la página de turnos con Google Calendar

Se usa **un solo Google Calendar para toda la barbería**. No hace falta crear un calendario por barbero.

## Cómo funciona

1. El cliente elige la sucursal, el servicio y el **día y horario**.
2. La página revisa el calendario y muestra **solo los barberos libres** en ese horario.
3. Al reservar, se crea el evento en el calendario con el barbero, el cliente, su WhatsApp y el servicio. Ese barbero queda **ocupado** en ese horario.
4. Un horario se ofrece mientras haya al menos un barbero libre.

### Bloquear horarios a mano, desde el calendario

| Título del evento que cargás | Qué bloquea |
|---|---|
| `Almuerzo Javier` | Solo a Javier, en ese horario |
| `Turno Pedro con Tadeo` | Solo a Tadeo |
| `Vacaciones Emiliano` (todo el día) | A Emiliano, todo el día |
| `Feriado` o `Cerrado` (sin nombre) | A **todos** los barberos |

Para cancelar un turno, se borra el evento y el horario vuelve a quedar libre.

---

## Configuración (una sola vez, unos 10 minutos, sin costo)

### 1. Elegir la cuenta de Google

Puede ser la de la barbería o una cuenta creada para esto. Los turnos van a quedar en el **calendario principal** de esa cuenta.

Para que cada barbero vea los turnos en su celular: en Google Calendar, entrá a **Configuración** → tu calendario → **Compartir con personas específicas** y agregá el mail de cada uno.

### 2. Crear el script

1. Entrá a https://script.google.com con esa cuenta y tocá **Nuevo proyecto**.
2. Borrá lo que aparece y pegá todo el contenido de `google-apps-script/Code.gs`.
3. Revisá que los nombres de `BARBEROS` y los `HORARIOS` sean los correctos.
4. Guardá con el ícono de disquete.
5. Arriba, elegí la función `probarConfiguracion` y tocá **Ejecutar**. Google va a pedir permisos: aceptalos. En el registro tiene que aparecer `Calendario OK`.

### 3. Publicarlo

1. Tocá **Implementar** → **Nueva implementación**.
2. En el engranaje, elegí el tipo **Aplicación web**.
3. Completá así:
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** Cualquier persona
4. Tocá **Implementar** y copiá la **URL de la aplicación web**. Termina en `/exec`.

> Si después cambiás el código, publicalo desde **Implementar** → **Gestionar implementaciones** → editar → **Nueva versión**. Así la URL no cambia.

### 4. Pegar la URL en la página

En `data.js`, completá:

```js
apiUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

Listo. Para probarlo, reservá un turno de prueba y fijate que aparezca en el calendario.

---

### Preguntas frecuentes

- **¿Los clientes ven los datos de otros clientes?** No. La página solo recibe los horarios ocupados de cada barbero, sin nombres.
- **¿Qué pasa si dos personas reservan el mismo horario a la vez?** El script reserva de a una y revisa el calendario antes de crear el evento. El segundo ve el aviso de que ese barbero se acaba de ocupar y elige otro horario o barbero.
- **Un barbero no trabaja todos los días. ¿Qué hago?** En `data.js`, a ese barbero se le agrega su propio horario, por ejemplo `horarios: { 1: [10, 16], 6: [10, 19] }` (lunes de 10 a 16 y sábado de 10 a 19).
- **¿Cómo agrego un barbero nuevo?** Se suma en `profesionales` de `data.js` y en `BARBEROS` de `Code.gs`, con el mismo id.

# Publicación gratis con el nombre del negocio (GitHub Pages)

## Resultado

`https://<org>.github.io`, por ejemplo `https://thecutman-co.github.io`. Gratis, sin abono, a nombre del negocio.

## Pasos (los hace el usuario; guialo con capturas y botones bilingües)

1. **Crear una organización gratis** desde su cuenta de GitHub: https://github.com/organizations/plan → plan **Free** → nombre del negocio (si está ocupado, probar con guion o `-ar`) → "My personal account" → **Next** → **Skip this step**.
2. **Crear el repositorio** dentro de la organización: nombre exacto **`<org>.github.io`** (el mismo nombre de la organización, con guion si lo tiene), **Público** (Public), sin README.
   - Si queda con otro nombre, el link sale largo (`<org>.github.io/<repo>/`). Se arregla en **Configuración** (Settings) → **Nombre del repositorio** (Repository name) → **Cambiar nombre** (Rename).
3. **Instalar la app de Claude en la organización** (no alcanza con la cuenta personal): https://github.com/apps/claude/installations/select_target → elegir la organización → **Todos los repositorios** (All repositories) → **Instalar** (Install).
   - Para verificar: **Configuración** (Settings) → **Cambiar contexto de configuración** (Switch settings context) → la organización → **Aplicaciones de GitHub** (GitHub Apps).
4. **Vos subís el sitio** (con `add_repo` y `git push`). El repositorio lleva en la raíz: el sitio, `.nojekyll`, `.github/workflows/publicar.yml` y `scripts/validar-datos.js`.
5. **El usuario activa Pages:** **Configuración** (Settings) → **Páginas** (Pages) → **Fuente** (Source) → **GitHub Actions**. Se guarda solo.
6. **Vos lanzás la publicación** (`workflow_dispatch` o un nuevo push) y seguís el resultado en **Acciones** (Actions) por la API del repositorio.

## Por qué la publicación tiene revisión y reintento

`publicar.yml` primero corre `validar-datos.js`: si los dueños escriben mal `data.js` (falta una coma, `26.000` con punto, foto inexistente), **no publica** y la versión anterior sigue online, con un mensaje que explica qué corregir. Después publica con `actions/deploy-pages`. Si el primer intento falla porque GitHub todavía no tiene listo el paquete ("No artifacts named github-pages"), espera 30 segundos y reintenta: si no, el dueño ve un ❌ y cree que rompió algo.

## Si había un link anterior (demo)

Reemplazá el sitio viejo por una página que redirija (`meta refresh` + `location.replace`) al link nuevo, así siguen funcionando el QR y los links ya compartidos. Hacelo en pasos separados y revisá `git status` antes de subir: un comando encadenado que falló a mitad de camino ya publicó una versión rota.

## Límites desde el entorno en la nube

- `gh api` funciona solo con rutas del repositorio (`repos/<org>/<repo>/...`), y **no** permite crear repositorios, organizaciones ni tocar la configuración de Pages.
- Los sitios `*.github.io` normalmente no se pueden abrir desde acá: confirmá la dirección con el log de la publicación ("Evaluated environment url") y pedile al usuario que la abra en su celular.

## Entregar la propiedad

Cuando el negocio paga: que creen su cuenta de GitHub y sumalos a la organización como **Propietario** (Owner): pestaña **Personas** (People) → **Invitar miembro** (Invite member). El vendedor puede quedarse como miembro para dar soporte.

## Dominio propio (opcional)

`negocio.com.ar` en NIC Argentina (pago anual) → **Configuración → Páginas → Dominio personalizado** (Settings → Pages → Custom domain) → DNS según la ayuda de GitHub → **Forzar HTTPS** (Enforce HTTPS). GitHub no cobra.

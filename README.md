# Vivero Verdely · Propuestas de sitio web

Sitio de Vivero Verdely (frutales injertados, Tres Ríos de Volcán, Buenos Aires de Puntarenas): la opción 1 «Selva», escogida por el cliente, y un panel administrativo de demostración.

Las otras propuestas (`src/Presentacion.jsx`, `src/options/Op2`–`Op5`) siguen en el código por si se ocupan, pero no están enlazadas en `src/main.jsx`.

- **Ver en línea:** https://viveroverdely.com (Cloudflare Pages) · https://marugaul.github.io/Verdely_PROPUESTAS/ (GitHub Pages)
- Panel: enlace "Panel administrativo" en el pie, o `#/admin`. Entrada con correo de administrador + clave + código de un solo uso.
  - **viveroverdely.com (Cloudflare Pages)** usa el servidor de `functions/api/`. Configuración en Cloudflare Pages → Settings → Variables and Secrets:
    - `ADMIN_EMAILS` (variable): correos con acceso, separados por coma.
    - `ADMIN_CAN_CHANGE` (variable): correos que pueden cambiar su propia clave desde "Mi cuenta". Los demás quedan con clave fija.
    - `ADMIN_PASSWORD` (secreto): clave inicial. Cuando alguien la cambia desde el panel, se guarda cifrada (PBKDF2) en KV.
    - `BREVO_API_KEY` (secreto, opcional) y `MAIL_FROM` (`no-reply@viveroverdely.com`): envían el código por correo. Sin la llave, el código se muestra en pantalla (modo demo). El dominio está autenticado en Brevo con registros DNS (TXT brevo-code, `_dmarc`, `brevo1/brevo2._domainkey`, `r`, `img`) en Cloudflare.
    - Binding KV `PANEL` (Settings → Bindings): códigos, sesiones, claves cambiadas y el contenido editable.
  - Panel → "Rutas y banner": Verdely cambia las rutas de entrega (nombre, lugares, próxima entrega, color, visible) y los textos del banner. En GitHub Pages los cambios quedan solo en ese navegador.
  - **GitHub Pages** no tiene servidor: el panel funciona en modo demo con `ADMIN_EMAILS` (variable) y `ADMIN_PASSWORD` (secreto) de GitHub → Settings → Secrets and variables → Actions. Al sitio solo llegan huellas SHA-256.

## Tecnología
React 19 · Vite 8 · React Router 7 · Motion 12. Rutas con `HashRouter` y `base: './'`, así el `dist/` funciona igual en GitHub Pages y en cPanel (subir el contenido de `dist/` a `public_html`).

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera dist/
```

Cada push a `main` publica automáticamente en GitHub Pages (`.github/workflows/pages.yml`) y en Cloudflare Pages (proyecto `verdely-propuestas`, build `npm run build`, salida `dist`).

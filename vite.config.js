import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';

// Acceso al panel: se configura con variables, nunca en el código.
//   ADMIN_EMAILS   → correos de administradores separados por coma (variable de GitHub / Cloudflare)
//   ADMIN_PASSWORD → clave del panel (secreto de GitHub / Cloudflare)
// Al sitio solo llegan huellas SHA-256 (con sal), no los correos ni la clave.
const SALT = 'verdely-panel-v1:';
const h = (s) => createHash('sha256').update(SALT + s).digest('hex');

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const mails = (env.ADMIN_EMAILS || 'viveroverdely@gmail.com').split(',').map((m) => m.trim().toLowerCase()).filter(Boolean);
  const pass = env.ADMIN_PASSWORD ? h(env.ADMIN_PASSWORD) : null;
  return {
    plugins: [react()],
    // base './' permite subir el build a cualquier carpeta (GitHub Pages o cPanel)
    base: './',
    define: { __ADMIN_MAILS__: JSON.stringify(mails.map(h)), __ADMIN_PASS__: JSON.stringify(pass) },
  };
});

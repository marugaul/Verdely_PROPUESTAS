# Vivero Verdely · Propuestas de sitio web

Sitio de Vivero Verdely (frutales injertados, Tres Ríos de Volcán, Buenos Aires de Puntarenas): la opción 1 «Selva», escogida por el cliente, y un panel administrativo de demostración.

Las otras propuestas (`src/Presentacion.jsx`, `src/options/Op2`–`Op5`) siguen en el código por si se ocupan, pero no están enlazadas en `src/main.jsx`.

- **Ver en línea:** https://viveroverdely.com (Cloudflare Pages) · https://marugaul.github.io/Verdely_PROPUESTAS/ (GitHub Pages)
- Panel: `#/admin` · usuario `verdely` · clave `demo2026` (solo demostración, datos de ejemplo)

## Tecnología
React 19 · Vite 8 · React Router 7 · Motion 12. Rutas con `HashRouter` y `base: './'`, así el `dist/` funciona igual en GitHub Pages y en cPanel (subir el contenido de `dist/` a `public_html`).

```bash
npm install
npm run dev      # desarrollo
npm run build    # genera dist/
```

Cada push a `main` publica automáticamente en GitHub Pages (`.github/workflows/pages.yml`) y en Cloudflare Pages (proyecto `verdely-propuestas`, build `npm run build`, salida `dist`).

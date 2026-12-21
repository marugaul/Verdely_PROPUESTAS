import { useSyncExternalStore } from 'react';
import { RUTAS, ARBOLES } from './data';

// Contenido que Verdely edita desde el panel: rutas de entrega y textos del banner.
// En viveroverdely.com se guarda en el servidor (api/content); en GitHub Pages (demo) en este navegador.
const KEY = 'verdely-content-v1';
const MAX = { rutas: 12, banner: 60 };
export const DEF = {
  rutas: RUTAS.map(({ k, n, c, d }) => ({ k, n, c, d, fecha: '', activa: true })),
  banner: ARBOLES.map((a) => a.n),
};
const listeners = new Set();
let state = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEF; } })();
let server = false;
const emit = () => listeners.forEach((l) => l());

export const clean = (c) => ({
  rutas: (c.rutas || []).slice(0, MAX.rutas).map((r, i) => ({
    k: String(r.k || 'r' + Date.now() + i).slice(0, 40), n: String(r.n || '').trim().slice(0, 40) || 'Ruta',
    c: /^#[0-9a-f]{6}$/i.test(r.c) ? r.c : '#2f9e55', d: String(r.d || '').trim().slice(0, 160),
    fecha: String(r.fecha || '').trim().slice(0, 60), activa: r.activa !== false,
  })),
  banner: (c.banner || []).map((t) => String(t).trim().slice(0, 80)).filter(Boolean).slice(0, MAX.banner),
});

fetch('api/content', { credentials: 'same-origin' }).then((r) => r.json()).then((d) => {
  if (!d.server) return;
  server = true;
  if (d.content) { state = { ...DEF, ...clean(d.content) }; emit(); }
}).catch(() => {});

const sub = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const useContent = () => useSyncExternalStore(sub, () => state);
/** Rutas activas, con las paradas del mapa de las rutas originales. */
export const useRutas = () => {
  const c = useContent();
  return c.rutas.filter((r) => r.activa).map((r) => ({ ...r, stops: RUTAS.find((x) => x.k === r.k)?.stops || [] }));
};
export const isServer = () => server;
export async function saveContent(c) {
  const v = clean(c);
  if (server) {
    const r = await fetch('api/content', { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin', body: JSON.stringify(v) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return { ok: false, error: d.error || 'No se pudo guardar.' };
  } else {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* sin almacenamiento */ }
  }
  state = { ...DEF, ...v }; emit();
  return { ok: true };
}

import { useSyncExternalStore } from 'react';
import { RUTAS, ARBOLES } from './data';

// Contenido que Verdely edita desde el panel: rutas de entrega y textos del banner.
// En viveroverdely.com se guarda en el servidor (api/content); en GitHub Pages (demo) en este navegador.
const KEY = 'verdely-content-v1';
const MAX = { rutas: 12, banner: 60 };
export const DEF = {
  rutas: RUTAS.map(({ k, n, c, d }) => ({ k, n, c, d, fecha: '', dia: '', hi: '', hf: '', pronto: false, activa: true })),
  banner: ARBOLES.map((a) => a.n),
  hidden: [],
  adelanto: 1000, // adelanto general por árbol (₡)
  adel: {}, // adelanto propio de un árbol: { id: monto }
};
const listeners = new Set();
let state = (() => { try { return { ...DEF, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEF; } })();
let server = false;
const emit = () => listeners.forEach((l) => l());

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
export const clean = (c) => ({
  rutas: (c.rutas || []).slice(0, MAX.rutas).map((r, i) => ({
    k: String(r.k || 'r' + Date.now() + i).slice(0, 40), n: String(r.n || '').trim().slice(0, 40) || 'Ruta',
    c: /^#[0-9a-f]{6}$/i.test(r.c) ? r.c : '#2f9e55', d: String(r.d || '').trim().slice(0, 160),
    fecha: String(r.fecha || '').trim().slice(0, 60), activa: r.activa !== false,
    dia: /^\d{4}-\d{2}-\d{2}$/.test(r.dia) ? r.dia : '', hi: HORA.test(r.hi) ? r.hi : '', hf: HORA.test(r.hf) ? r.hf : '', pronto: !!r.pronto,
  })),
  banner: (c.banner || []).map((t) => String(t).trim().slice(0, 80)).filter(Boolean).slice(0, MAX.banner),
  hidden: (c.hidden || []).map(Number).filter((n) => n > 0),
  adelanto: monto(c.adelanto, 1000),
  adel: Object.fromEntries(Object.entries(c.adel || {}).filter(([id, v]) => Number(id) > 0 && v !== '' && v != null).map(([id, v]) => [id, monto(v, 0)]).slice(0, 300)),
});
const monto = (v, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(n, 1000000) : d; };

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
  const v = clean({ ...state, ...c });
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

/** Árboles apagados en el panel: del servidor en viveroverdely.com, de este navegador en la demo. */
export const useHidden = () => useContent().hidden;

/** Adelanto de un árbol: el propio si Verdely lo puso en el panel, si no el general. */
export const adelantoDe = (c, id) => (c.adel?.[id] ?? c.adelanto ?? 1000);
export const useAdelanto = () => { const c = useContent(); return (id) => adelantoDe(c, id); };
export const colones = (n) => '₡' + Number(n || 0).toLocaleString('es-CR');

/* ---------- Próxima entrega de una ruta ---------- */
const hoyCR = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10); // Costa Rica, UTC-6
const hora = (h) => {
  if (!h) return '';
  const [H, M] = h.split(':').map(Number);
  if (H === 12 && !M) return '12 m.d.';
  return `${H % 12 || 12}${M ? ':' + String(M).padStart(2, '0') : ''} ${H < 12 ? 'a. m.' : 'p. m.'}`;
};
/** { dia: 'Sábado 10 de enero', horas: '8 a. m. a 12 m.d.', cuando: 'hoy' | 'manana' | 'dias', pronto } o null si no hay nada que mostrar. Una fecha pasada se oculta sola. */
export function entrega(r) {
  const hoy = hoyCR();
  const vale = r.dia && r.dia >= hoy;
  if (!vale && !r.pronto) return null;
  let dia = '', cuando = '';
  if (vale) {
    const d = new Date(r.dia + 'T12:00:00Z');
    dia = d.toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    dia = dia.charAt(0).toUpperCase() + dia.slice(1);
    const dd = Math.round((d - new Date(hoy + 'T12:00:00Z')) / 864e5);
    cuando = dd === 0 ? 'hoy' : dd === 1 ? 'manana' : 'dias';
  }
  const horas = vale && r.hi ? (r.hf ? `${hora(r.hi)} a ${hora(r.hf)}` : `desde ${hora(r.hi)}`) : '';
  return { dia, horas, cuando, pronto: !!r.pronto };
}
/** Texto corto para listas: "Sábado 10 de enero, 8 a. m. a 12 m.d." */
export const entregaTxt = (r) => {
  const e = entrega(r);
  if (!e) return r.fecha || '';
  const t = e.dia ? (e.cuando === 'hoy' ? 'Hoy' : e.cuando === 'manana' ? 'Mañana' : e.dia) + (e.horas ? ', ' + e.horas : '') : 'Muy pronto';
  return t;
};

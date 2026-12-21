import { useSyncExternalStore } from 'react';
import { trackOrder, postOrder } from './track';

// Pequeño store persistente (localStorage) para carrito, pedidos y estado del panel.
const KEY = 'verdely-demo-v1';
const listeners = new Set();
const initial = { cart: {}, orders: [], hidden: [], connected: { facebook: true, whatsapp: true }, favorita: null, auth: false };

let state = (() => {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return initial; }
})();

const emit = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  listeners.forEach((l) => l());
};

export const set = (fn) => { state = { ...state, ...fn(state) }; emit(); };
export const get = () => state;
export const useStore = (sel = (s) => s) =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => sel(state));

export const addToCart = (id, n = 1) =>
  set((s) => {
    const q = Math.max(0, (s.cart[id] || 0) + n);
    const cart = { ...s.cart, [id]: q };
    if (!q) delete cart[id];
    return { cart };
  });
export const clearCart = () => set(() => ({ cart: {} }));

export const saveOrder = (o) => {
  trackOrder();
  postOrder(o);
  set((s) => ({ orders: [{ id: Date.now(), fecha: new Date().toISOString(), estado: 'Nuevo', ...o }, ...s.orders].slice(0, 50) }));
};

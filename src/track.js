// Contador de visitas propio (sin cookies): manda a api/hit la visita, de dónde llegó y los clics a WhatsApp.
// En GitHub Pages no hay servidor y la llamada simplemente falla en silencio.
const send = (t, extra = {}) => {
  try {
    const body = JSON.stringify({ t, p: location.hash.replace(/^#/, '') || '/', r: document.referrer, u: new URLSearchParams(location.search).get('utm_source') || '', ...extra });
    if (navigator.sendBeacon) navigator.sendBeacon('api/hit', new Blob([body], { type: 'application/json' }));
    else fetch('api/hit', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true });
  } catch { /* nada */ }
};

export function startTracking() {
  if (location.hash.startsWith('#/admin') || /localhost|127\.0\.0\.1/.test(location.hostname)) return;
  send('view');
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (a) send('wa');
  }, true);
}
export const trackOrder = () => send('order');
export const trackTree = (n) => send('tree', { p: n });
export const postOrder = (o) => {
  try { fetch('api/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o), keepalive: true }).catch(() => {}); } catch { /* nada */ }
};

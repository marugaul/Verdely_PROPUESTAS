// API del panel (Cloudflare Pages Functions). Solo corre en viveroverdely.com.
// Configuración en Cloudflare Pages → Settings:
//   ADMIN_EMAILS   (variable) correos con acceso, separados por coma
//   ADMIN_CAN_CHANGE (variable) correos que pueden cambiar su propia clave desde el panel; los demás quedan fijos
//   ADMIN_PASSWORD (secreto)  clave inicial de todos los administradores
//   BREVO_API_KEY  (secreto, opcional) envía el código por correo; sin ella el código se muestra en pantalla (modo demo)
//   MAIL_FROM      (variable, opcional) remitente verificado en Brevo
//   D1 binding "DB" → base verdely-stats, tabla ev (visitas, clics a WhatsApp y pedidos, sin cookies)
//   KV binding "PANEL" → espacio KV donde se guardan códigos, sesiones, claves cambiadas y el contenido editable (rutas y banner)
const OTP_TTL = 600, OTP_TRIES = 5, SESSION_TTL = 43200, COOL = 60, FAIL_MAX = 10;
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const list = (v) => (v || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const J = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
async function pbkdf2(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 100000, hash: 'SHA-256' }, k, 256));
}
async function passOk(env, email, pw) {
  const saved = await env.PANEL.get('pw:' + email, 'json');
  if (saved) return same(await pbkdf2(pw, saved.salt), saved.hash);
  return !!env.ADMIN_PASSWORD && same(await sha(pw), await sha(env.ADMIN_PASSWORD));
}
async function session(req, env) {
  const tok = (req.headers.get('cookie') || '').match(/(?:^|;\s*)vs=([a-f0-9]{64})/)?.[1];
  if (!tok) return null;
  const s = await env.PANEL.get('s:' + tok, 'json');
  return s ? { ...s, tok } : null;
}
async function sendMail(env, to, code) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Vivero Verdely', email: env.MAIL_FROM || 'no-reply@viveroverdely.com' },
      to: [{ email: to }],
      subject: `Tu código del panel: ${code}`,
      htmlContent: `<div style="font-family:Arial,sans-serif;font-size:16px;color:#0b2a1c"><p>Tu código para entrar al panel de Vivero Verdely es:</p><p style="font-size:32px;font-weight:bold;letter-spacing:6px">${code}</p><p>Vence en 10 minutos. Si no fuiste tú, ignora este correo.</p></div>`,
    }),
  });
  return r.ok;
}

// ---------- Visitas (D1) ----------
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|monitor/i;
function source(ref, utm, host) {
  const u = (utm || '').toLowerCase();
  if (u) return /fb|facebook/.test(u) ? 'Facebook' : /ig|insta/.test(u) ? 'Instagram' : /wa|whats/.test(u) ? 'WhatsApp' : /google/.test(u) ? 'Google' : /tiktok/.test(u) ? 'TikTok' : 'Otros';
  let h = '';
  try { h = new URL(ref).hostname.replace(/^www\./, ''); } catch { return 'Directo'; }
  if (!h || h === host || h.endsWith('.' + host)) return 'Directo';
  if (/google\./.test(h)) return 'Google';
  if (/facebook\.com|fb\.com|fb\.me/.test(h)) return 'Facebook';
  if (/instagram\.com/.test(h)) return 'Instagram';
  if (/whatsapp|wa\.me/.test(h)) return 'WhatsApp';
  if (/tiktok\.com/.test(h)) return 'TikTok';
  if (/bing\.|yahoo\.|duckduckgo\.|ecosia\./.test(h)) return 'Otros buscadores';
  return 'Otros sitios';
}
const crDay = (ts) => new Date(ts - 6 * 3600e3).toISOString().slice(0, 10); // día en hora de Costa Rica

export async function onRequest({ request: req, env, params }) {
  const route = (params.path || []).join('/');
  if (!env.PANEL) return J({ server: false }, 501);

  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

  if (route === 'hit' && req.method === 'POST') {
    if (!env.DB) return J({ ok: false }, 501);
    const ua = req.headers.get('user-agent') || '';
    if (BOT.test(ua)) return J({ ok: true });
    const b = body;
    const t = ['view', 'wa', 'order', 'tree'].includes(b.t) ? b.t : 'view';
    const now = Date.now(), day = crDay(now);
    const ip = req.headers.get('cf-connecting-ip') || '';
    const vid = (await sha(ip + '|' + ua + '|' + day + '|' + (env.ADMIN_PASSWORD || 'v'))).slice(0, 16); // anónimo, cambia cada día
    const dev = /mobile|android|iphone|ipad/i.test(ua) ? 'Celular' : 'Computadora';
    const host = new URL(req.url).hostname.replace(/^www\./, '');
    await env.DB.prepare('INSERT INTO ev (ts, day, t, p, src, dev, cc, vid) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(now, day, t, String(b.p || '/').slice(0, 80), source(String(b.r || ''), String(b.u || '').slice(0, 40), host), dev, req.cf?.country || '', vid).run();
    return J({ ok: true });
  }

  if (route === 'stats' && req.method === 'GET') {
    if (!(await session(req, env))) return J({ error: 'Tu sesión venció. Entra de nuevo.' }, 401);
    if (!env.DB) return J({ error: 'Falta la base de datos.' }, 501);
    const days = Math.min(90, Math.max(7, Number(new URL(req.url).searchParams.get('d')) || 30));
    const from = crDay(Date.now() - (days - 1) * 86400e3);
    const q = (sql) => env.DB.prepare(sql).bind(from).all().then((r) => r.results);
    const [porDia, fuentes, paginas, equipos, paises, arboles] = await Promise.all([
      q("SELECT day, SUM(t='view') AS v, COUNT(DISTINCT CASE WHEN t='view' THEN vid END) AS u, SUM(t='wa') AS wa, SUM(t='order') AS o FROM ev WHERE day >= ? GROUP BY day ORDER BY day"),
      q("SELECT src AS k, COUNT(*) AS n FROM ev WHERE day >= ? AND t='view' GROUP BY src ORDER BY n DESC"),
      q("SELECT p AS k, COUNT(*) AS n FROM ev WHERE day >= ? AND t='view' GROUP BY p ORDER BY n DESC LIMIT 8"),
      q("SELECT dev AS k, COUNT(*) AS n FROM ev WHERE day >= ? AND t='view' GROUP BY dev ORDER BY n DESC"),
      q("SELECT cc AS k, COUNT(*) AS n FROM ev WHERE day >= ? AND t='view' GROUP BY cc ORDER BY n DESC LIMIT 6"),
      q("SELECT p AS k, COUNT(*) AS n FROM ev WHERE day >= ? AND t='tree' GROUP BY p ORDER BY n DESC LIMIT 8"),
    ]);
    return J({ days, from, porDia, fuentes, paginas, equipos, paises, arboles });
  }

  // ---------- Pedidos (D1) ----------
  if (route === 'order' && req.method === 'POST') {
    if (!env.DB || BOT.test(req.headers.get('user-agent') || '')) return J({ ok: false }, 501);
    const items = (Array.isArray(body.items) ? body.items : []).slice(0, 40)
      .map((x) => ({ id: Number(x.id) || 0, n: String(x.n || '').slice(0, 60), q: Math.max(1, Math.min(500, Number(x.q) || 1)), a: Math.max(0, Math.min(1000000, Math.round(Number(x.a)) || 0)) }))
      .filter((x) => x.n);
    if (!items.length) return J({ error: 'Pedido vacío.' }, 400);
    const total = items.reduce((a, x) => a + x.q, 0);
    await env.DB.prepare('INSERT INTO orders (ts, nombre, ruta, items, total, estado) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(Date.now(), String(body.nombre || 'Cliente web').trim().slice(0, 60), String(body.ruta || '').slice(0, 60), JSON.stringify(items), total, 'Nuevo').run();
    return J({ ok: true });
  }

  if (route === 'orders' && req.method === 'GET') {
    if (!(await session(req, env))) return J({ error: 'Tu sesión venció. Entra de nuevo.' }, 401);
    const { results } = await env.DB.prepare('SELECT id, ts, nombre, ruta, items, total, estado FROM orders ORDER BY ts DESC LIMIT 300').all();
    return J({ orders: results.map((o) => ({ ...o, items: JSON.parse(o.items || '[]') })) });
  }

  if (route === 'orders/estado' && req.method === 'POST') {
    if (!(await session(req, env))) return J({ error: 'Tu sesión venció. Entra de nuevo.' }, 401);
    const est = ['Nuevo', 'Confirmado', 'Adelanto pagado', 'Entregado', 'Cancelado'];
    if (!est.includes(body.estado)) return J({ error: 'Estado no válido.' }, 400);
    await env.DB.prepare('UPDATE orders SET estado = ? WHERE id = ?').bind(body.estado, Number(body.id) || 0).run();
    return J({ ok: true });
  }
  const admins = list(env.ADMIN_EMAILS), editable = list(env.ADMIN_CAN_CHANGE);

  if (route === 'content' && req.method === 'GET') {
    return J({ server: true, content: await env.PANEL.get('content', 'json') });
  }

  if (route === 'content' && req.method === 'POST') {
    if (!(await session(req, env))) return J({ error: 'Tu sesión venció. Entra de nuevo.' }, 401);
    const str = (v, n) => String(v ?? '').trim().slice(0, n);
    const rutas = Array.isArray(body.rutas) ? body.rutas.slice(0, 12).map((r) => ({
      k: str(r.k, 40) || rand(4), n: str(r.n, 40) || 'Ruta', c: /^#[0-9a-f]{6}$/i.test(r.c) ? r.c : '#2f9e55',
      d: str(r.d, 160), fecha: str(r.fecha, 60), activa: r.activa !== false,
      dia: /^\d{4}-\d{2}-\d{2}$/.test(r.dia) ? r.dia : '', hi: /^([01]\d|2[0-3]):[0-5]\d$/.test(r.hi) ? r.hi : '',
      hf: /^([01]\d|2[0-3]):[0-5]\d$/.test(r.hf) ? r.hf : '', pronto: !!r.pronto,
    })) : [];
    const banner = Array.isArray(body.banner) ? body.banner.map((t) => str(t, 80)).filter(Boolean).slice(0, 60) : [];
    const hidden = Array.isArray(body.hidden) ? body.hidden.map(Number).filter((n) => n > 0).slice(0, 200) : [];
    const monto = (v, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(n, 1000000) : d; };
    const adelanto = monto(body.adelanto, 1000);
    const adel = Object.fromEntries(Object.entries(body.adel && typeof body.adel === 'object' ? body.adel : {})
      .filter(([id, v]) => Number(id) > 0 && v !== '' && v != null).slice(0, 300).map(([id, v]) => [String(Number(id)), monto(v, 0)]));
    if (!rutas.some((r) => r.activa)) return J({ error: 'Deja al menos una ruta activa.' }, 400);
    await env.PANEL.put('content', JSON.stringify({ rutas, banner, hidden, adelanto, adel, at: Date.now() }));
    return J({ ok: true });
  }

  if (route === 'me' && req.method === 'GET') {
    const s = await session(req, env);
    return J({ server: true, email: s?.email || null, canChange: !!s && editable.includes(s.email) });
  }

  if (route === 'login' && req.method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const fails = Number(await env.PANEL.get('fail:' + email)) || 0;
    if (fails >= FAIL_MAX) return J({ error: 'Demasiados intentos. Espera 15 minutos.' }, 429);
    if (!admins.includes(email) || !(await passOk(env, email, String(body.password || '')))) {
      await env.PANEL.put('fail:' + email, String(fails + 1), { expirationTtl: 900 });
      return J({ error: 'Correo o clave incorrectos.' }, 401);
    }
    if (await env.PANEL.get('cool:' + email)) return J({ error: 'Ya te enviamos un código. Espera un minuto para pedir otro.' }, 429);
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    await env.PANEL.put('otp:' + email, JSON.stringify({ h: await sha(code), tries: 0 }), { expirationTtl: OTP_TTL });
    await env.PANEL.put('cool:' + email, '1', { expirationTtl: COOL });
    await env.PANEL.delete('fail:' + email);
    if (env.BREVO_API_KEY) {
      if (!(await sendMail(env, email, code))) return J({ error: 'No pudimos enviar el correo. Intenta de nuevo.' }, 502);
      return J({ ok: true, sent: true });
    }
    return J({ ok: true, sent: false, demo: code });
  }

  if (route === 'verify' && req.method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const o = await env.PANEL.get('otp:' + email, 'json');
    if (!o) return J({ error: 'El código venció. Pide uno nuevo.' }, 401);
    if (o.tries >= OTP_TRIES) return J({ error: 'Demasiados intentos. Pide un código nuevo.' }, 429);
    if (!same(await sha(String(body.code || '')), o.h)) {
      await env.PANEL.put('otp:' + email, JSON.stringify({ ...o, tries: o.tries + 1 }), { expirationTtl: OTP_TTL });
      const left = OTP_TRIES - o.tries - 1;
      return J({ error: left > 0 ? `Código incorrecto. Te quedan ${left} intento${left === 1 ? '' : 's'}.` : 'Demasiados intentos. Pide un código nuevo.' }, 401);
    }
    await env.PANEL.delete('otp:' + email);
    const tok = rand(32);
    await env.PANEL.put('s:' + tok, JSON.stringify({ email }), { expirationTtl: SESSION_TTL });
    return J({ ok: true, email, canChange: editable.includes(email) }, 200, { 'set-cookie': `vs=${tok}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL}` });
  }

  if (route === 'logout' && req.method === 'POST') {
    const s = await session(req, env);
    if (s) await env.PANEL.delete('s:' + s.tok);
    return J({ ok: true }, 200, { 'set-cookie': 'vs=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0' });
  }

  if (route === 'password' && req.method === 'POST') {
    const s = await session(req, env);
    if (!s) return J({ error: 'Tu sesión venció. Entra de nuevo.' }, 401);
    if (!editable.includes(s.email)) return J({ error: 'Esta clave es fija y no se cambia desde el panel.' }, 403);
    const nw = String(body.new || '');
    if (nw.length < 8) return J({ error: 'La clave nueva debe tener al menos 8 caracteres.' }, 400);
    if (!(await passOk(env, s.email, String(body.current || '')))) return J({ error: 'La clave actual no es correcta.' }, 401);
    const salt = rand(16);
    await env.PANEL.put('pw:' + s.email, JSON.stringify({ salt, hash: await pbkdf2(nw, salt), at: Date.now() }));
    return J({ ok: true });
  }

  return J({ error: 'No encontrado' }, 404);
}

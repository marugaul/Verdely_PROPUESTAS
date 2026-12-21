// API del panel (Cloudflare Pages Functions). Solo corre en viveroverdely.com.
// Configuración en Cloudflare Pages → Settings:
//   ADMIN_EMAILS   (variable) correos con acceso, separados por coma
//   ADMIN_CAN_CHANGE (variable) correos que pueden cambiar su propia clave desde el panel; los demás quedan fijos
//   ADMIN_PASSWORD (secreto)  clave inicial de todos los administradores
//   BREVO_API_KEY  (secreto, opcional) envía el código por correo; sin ella el código se muestra en pantalla (modo demo)
//   MAIL_FROM      (variable, opcional) remitente verificado en Brevo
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

export async function onRequest({ request: req, env, params }) {
  const route = (params.path || []).join('/');
  if (!env.PANEL) return J({ server: false }, 501);
  const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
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
    })) : [];
    const banner = Array.isArray(body.banner) ? body.banner.map((t) => str(t, 80)).filter(Boolean).slice(0, 60) : [];
    if (!rutas.some((r) => r.activa)) return J({ error: 'Deja al menos una ruta activa.' }, 400);
    await env.PANEL.put('content', JSON.stringify({ rutas, banner, at: Date.now() }));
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

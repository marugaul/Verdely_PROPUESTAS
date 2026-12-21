import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, CATS, RUTAS, LOGO, CONTACTO } from '../data';
import { useStore, set } from '../store';
import { useTitle, CrvCredit } from '../components/shared';
import './admin.css';
import Marketing from './Marketing';
import Contenido from './Contenido';
import Visitas, { ResumenReal } from './Visitas';
import { useContent, saveContent, isServer } from '../content';
import { Area, Donut, fmt } from './charts';
import Ico from '../options/O1Icons';

// Acceso al panel: los correos (ADMIN_EMAILS) y la clave (ADMIN_PASSWORD) vienen de
// variables de GitHub / Cloudflare; aquí solo llegan sus huellas SHA-256 (ver vite.config.js).
// En el sitio real esto se valida en el servidor y el código se envía por correo (Brevo).
/* global __ADMIN_MAILS__, __ADMIN_PASS__ */
const MAILS = __ADMIN_MAILS__, PASS_H = __ADMIN_PASS__;
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('verdely-panel-v1:' + s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
const OTP_MIN = 10, OTP_TRIES = 5, RESEND_S = 60;
const newCode = () => String(Math.floor(100000 + Math.random() * 900000));
// Llamadas al servidor (Cloudflare Pages Functions, carpeta functions/). En GitHub Pages no existe y el panel queda en modo demo.
const api = async (path, body) => {
  const r = await fetch('api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' } : { credentials: 'same-origin' });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, ...d };
};
const mask = (m) => m.replace(/^(.)(.*)(@.*)$/, (_, a, b, c) => a + '•'.repeat(Math.min(b.length, 6)) + c);

/* ---------- Datos de demostración (deterministas) ---------- */
const rnd = (s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);
const r = rnd(7);
const DAYS = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - 29 + i);
  const base = 80 + i * 3 + Math.round(r() * 60) + (d.getDay() === 6 ? 50 : 0);
  return { d, v: base, wa: Math.round(base * (0.08 + r() * 0.05)) };
});
const FUENTES = [['Facebook', 46, '#1877f2'], ['Google', 24, '#f7c531'], ['WhatsApp', 14, '#25d366'], ['Instagram', 10, '#e1306c'], ['Directo', 6, '#94a3b8']];
const VISTOS = [16, 27, 1, 14, 20, 28, 26].map((id, i) => ({ a: ARBOLES.find((x) => x.id === id), v: 420 - i * 47 - Math.round(r() * 20) }));
const SAMPLE = [
  { id: 1, fecha: new Date(Date.now() - 864e5).toISOString(), nombre: 'Andrea M.', ruta: 'GAM', estado: 'Confirmado', items: [{ n: 'Mamón chino', q: 2 }, { n: 'Limón mesino', q: 1 }], total: 3 },
  { id: 2, fecha: new Date(Date.now() - 2 * 864e5).toISOString(), nombre: 'José R.', ruta: 'Caribe', estado: 'Adelanto pagado', items: [{ n: 'Mangostán', q: 1 }, { n: 'Aguacate Booth 7', q: 2 }], total: 3 },
  { id: 3, fecha: new Date(Date.now() - 3 * 864e5).toISOString(), nombre: 'Finca Los Ríos', ruta: 'Zona sur', estado: 'Entregado', items: [{ n: 'Manga Tommy', q: 10 }], total: 10 },
  { id: 4, fecha: new Date(Date.now() - 5 * 864e5).toISOString(), nombre: 'Karla V.', ruta: 'GAM', estado: 'Entregado', items: [{ n: 'Jabuticaba', q: 1 }, { n: 'Carambola', q: 1 }], total: 2 },
];
const ESTADOS = ['Nuevo', 'Confirmado', 'Adelanto pagado', 'Entregado', 'Cancelado'];


/* ---------- Vistas ---------- */
function Resumen() {
  const orders = useStore((s) => s.orders);
  const all = [...orders, ...SAMPLE];
  const visitas = DAYS.reduce((s, d) => s + d.v, 0), wa = DAYS.reduce((s, d) => s + d.wa, 0);
  const KP = [
    ['Visitas (30 días)', fmt(visitas), '+18%', '#2f9e55'],
    ['Clics a WhatsApp', fmt(wa), '+24%', '#25d366'],
    ['Pedidos web', fmt(74 + orders.length), '+12%', '#f59e0b'],
    ['Seguidores Facebook', '2,5 mil', 'real', '#1877f2'],
  ];
  const rutas = RUTAS.map((x) => ({ ...x, v: all.filter((o) => o.ruta?.includes(x.n)).reduce((s, o) => s + (o.total || 0), 0) + (x.k === 'gam' ? 38 : x.k === 'caribe' ? 27 : 19) }));
  const maxR = Math.max(...rutas.map((x) => x.v));
  return (
    <>
      <div className="ad-kpis">{KP.map(([l, v, d, c], i) => (
        <motion.div key={l} className="ad-kpi" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
          <span>{l}</span><b>{v}</b><em style={{ color: c }}>{d === 'real' ? 'Dato real de Facebook' : d + ' vs. mes anterior'}</em>
        </motion.div>
      ))}</div>
      <div className="ad-grid2">
        <div className="ad-card"><div className="ad-ch"><h3>Visitas al sitio</h3><span>Últimos 30 días</span></div><Area data={DAYS} /></div>
        <div className="ad-card"><div className="ad-ch"><h3>¿De dónde llegan?</h3></div><Donut data={FUENTES} /></div>
      </div>
      <div className="ad-grid2">
        <div className="ad-card"><div className="ad-ch"><h3>Árboles más vistos</h3></div>
          <div className="ad-bars">{VISTOS.map(({ a, v }, i) => (
            <div key={a.id} className="ad-bar"><img src={a.foto} alt="" /><span>{a.n}</span><div><motion.i style={{ background: a.c }} initial={{ width: 0 }} animate={{ width: `${(v / VISTOS[0].v) * 100}%` }} transition={{ delay: i * 0.06, duration: 0.8 }} /></div><b>{v}</b></div>
          ))}</div>
        </div>
        <div className="ad-card"><div className="ad-ch"><h3>Árboles pedidos por ruta</h3></div>
          <div className="ad-bars">{rutas.map((x, i) => (
            <div key={x.k} className="ad-bar"><i className="dot" style={{ background: x.c }} /><span>Ruta {x.n}</span><div><motion.i style={{ background: x.c }} initial={{ width: 0 }} animate={{ width: `${(x.v / maxR) * 100}%` }} transition={{ delay: i * 0.1, duration: 0.8 }} /></div><b>{x.v}</b></div>
          ))}</div>
          <div className="ad-ch" style={{ marginTop: 18 }}><h3>Clics a WhatsApp por día</h3></div>
          <Area data={DAYS} k="wa" color="#25d366" h={120} />
        </div>
      </div>
    </>
  );
}

const adelOrden = (o) => o.items.reduce((s, x) => s + x.q * (x.a ?? 1000), 0);

function Pedidos({ server }) {
  const local = useStore((s) => s.orders);
  const [real, setReal] = useState(null);
  const [est, setEst] = useState({});
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!server) return;
    api('orders').then((r) => r.ok ? setReal(r.orders.map((o) => ({ ...o, fecha: new Date(o.ts).toISOString() }))) : setErr(r.error || 'No se pudieron cargar los pedidos.'));
  }, [server]);
  const cambiar = async (o, v) => {
    setEst({ ...est, [o.id]: v });
    if (server) { const r = await api('orders/estado', { id: o.id, estado: v }); if (!r.ok) { setErr(r.error || 'No se pudo cambiar el estado.'); setEst({ ...est }); } }
  };
  const all = server ? real || [] : [...local, ...SAMPLE];
  return (
    <div className="ad-card">
      <div className="ad-ch"><h3>Pedidos</h3><span>{server ? 'Los pedidos que la gente arma en el sitio. Cambia el estado conforme avanzan.' : 'Los pedidos hechos desde las opciones del sitio aparecen aquí arriba como “Nuevo”.'}</span></div>
      {err && <p className="ad-err">{err}</p>}
      {server && real && !real.length && <p className="ad-note">Todavía no hay pedidos. Cuando alguien arme uno en el sitio y lo envíe por WhatsApp, aparece aquí.</p>}
      {!!all.length && <div className="ad-scroll"><table className="ad-t">
        <thead><tr><th>Fecha</th><th>Cliente</th><th>Árboles</th><th>Ruta</th><th>Adelanto</th><th>Estado</th></tr></thead>
        <tbody>{all.map((o) => {
          const e = est[o.id] || o.estado;
          return (
            <tr key={o.id}>
              <td>{new Date(o.fecha).toLocaleDateString('es-CR', { day: 'numeric', month: 'short' })}</td>
              <td><b>{o.nombre}</b></td>
              <td>{o.items.map((x) => `${x.q} ${x.n}`).join(', ')}</td>
              <td>{o.ruta}</td>
              <td>₡{fmt(adelOrden(o))}</td>
              <td><select value={e} onChange={(ev) => cambiar(o, ev.target.value)} className={'st-' + ESTADOS.indexOf(e)}>{ESTADOS.map((x) => <option key={x}>{x}</option>)}</select></td>
            </tr>
          );
        })}</tbody>
      </table></div>}
    </div>
  );
}

function Catalogo() {
  const c = useContent();
  const [hidden, setHidden] = useState(c.hidden);
  const [base, setBase] = useState(String(c.adelanto));
  const [adel, setAdel] = useState(() => Object.fromEntries(Object.entries(c.adel).map(([k, v]) => [k, String(v)])));
  const [cat, setCat] = useState('todas');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setHidden(c.hidden); setBase(String(c.adelanto)); setAdel(Object.fromEntries(Object.entries(c.adel).map(([k, v]) => [k, String(v)]))); }, [c]);
  const tog = (id) => { setMsg(null); setHidden((h) => (h.includes(id) ? h.filter((x) => x !== id) : [...h, id])); };
  const ok = (v) => v === '' || /^\d{1,7}$/.test(v.trim());
  const save = async () => {
    if (!/^\d{1,7}$/.test(base.trim())) return setMsg({ bad: true, t: 'Pon el adelanto general en colones, solo números.' });
    if (!Object.values(adel).every(ok)) return setMsg({ bad: true, t: 'Revisa los adelantos: solo números, sin puntos ni ₡.' });
    setBusy(true);
    const r = await saveContent({ hidden, adelanto: Number(base), adel: Object.fromEntries(Object.entries(adel).filter(([, v]) => v.trim() !== '').map(([k, v]) => [k, Number(v)])) });
    setBusy(false);
    setMsg(r.ok ? { bad: false, t: isServer() ? 'Guardado. Ya se ve en el sitio.' : 'Guardado en este navegador (demostración).' } : { bad: true, t: r.error });
  };
  return (
    <div className="ad-card">
      <div className="ad-ch"><h3>Catálogo</h3><span>Apaga un árbol para quitarlo del sitio y pon cuánto adelanto se pide por cada uno.</span></div>
      <label className="ad-base">Adelanto general por árbol
        <span className="ad-money"><i>₡</i><input inputMode="numeric" value={base} onChange={(e) => { setMsg(null); setBase(e.target.value.replace(/[^\d]/g, '')); }} /></span>
        <small>Se usa en los árboles que dejes en blanco.</small>
      </label>
      <div className="ad-chips">{[{ k: 'todas', n: 'Todos' }, ...CATS].map((x) => <button key={x.k} aria-pressed={cat === x.k} onClick={() => setCat(x.k)}>{x.n}</button>)}</div>
      <div className="ad-cat">{ARBOLES.filter((a) => cat === 'todas' || a.cat === cat).map((a) => {
        const on = !hidden.includes(a.id);
        return (
          <div key={a.id} className={`ad-pi ${on ? '' : 'off'}`}>
            <img src={a.foto} alt="" /><div><b>{a.n}</b><small>{CATS.find((x) => x.k === a.cat).n}</small>
            <label className="ad-adel"><span>Adelanto</span><span className="ad-money sm"><i>₡</i>
              <input inputMode="numeric" aria-label={'Adelanto de ' + a.n} placeholder={fmt(Number(base) || 0)} value={adel[a.id] ?? ''}
                onChange={(e) => { setMsg(null); setAdel({ ...adel, [a.id]: e.target.value.replace(/[^\d]/g, '') }); }} /></span>
            </label></div>
            <button className={`sw ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={'Mostrar ' + a.n} onClick={() => tog(a.id)}><i /></button>
          </div>
        );
      })}</div>
      <div className="ad-savebar">
        {msg && <p className={msg.bad ? 'ad-err' : 'ad-ok'}>{msg.t}</p>}
        <button type="button" className="ad-btn" onClick={save} disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
      </div>
    </div>
  );
}

function Login({ server, onIn }) {
  const nav = useNavigate();
  const [step, setStep] = useState('mail');
  const [mail, setMail] = useState('');
  const [pw, setPw] = useState('');
  const [otp, setOtp] = useState(null); // demo local: { code, exp, tries } · servidor: { demo? }
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const askPw = server || !!PASS_H;

  const send = async (m = mail) => {
    setErr(''); setCode('');
    if (server) {
      setBusy(true); const r = await api('login', { email: m, password: pw }); setBusy(false);
      if (!r.ok) { setErr(r.error || 'No se pudo enviar el código.'); return false; }
      setOtp({ demo: r.demo || null });
    } else setOtp({ code: newCode(), exp: Date.now() + OTP_MIN * 60000, tries: 0 });
    setWait(RESEND_S); setStep('code'); return true;
  };
  const askCode = async (e) => {
    e.preventDefault();
    const m = mail.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(m)) return setErr('Escribe un correo válido.');
    if (askPw && !pw) return setErr('Escribe tu clave.');
    if (!server) {
      const okMail = MAILS.includes(await sha(m));
      const okPw = !PASS_H || (await sha(pw)) === PASS_H;
      if (!okMail || !okPw) return setErr(PASS_H ? 'Correo o clave incorrectos.' : 'Ese correo no tiene acceso al panel.');
    }
    setMail(m); send(m);
  };
  const check = async (e) => {
    e.preventDefault();
    if (server) {
      setBusy(true); const r = await api('verify', { email: mail, code }); setBusy(false);
      if (!r.ok) return setErr(r.error || 'Código incorrecto.');
      setPw(''); onIn({ email: r.email, canChange: r.canChange }); nav('/admin'); return;
    }
    if (Date.now() > otp.exp) return setErr('El código venció. Pide uno nuevo.');
    if (otp.tries >= OTP_TRIES) return setErr('Demasiados intentos. Pide un código nuevo.');
    if (code === otp.code) { setPw(''); onIn({ email: mail, canChange: false }); nav('/admin'); return; }
    const left = OTP_TRIES - otp.tries - 1;
    setOtp({ ...otp, tries: otp.tries + 1 });
    setErr(left > 0 ? `Código incorrecto. Te quedan ${left} intento${left === 1 ? '' : 's'}.` : 'Demasiados intentos. Pide un código nuevo.');
  };
  const shown = server ? otp?.demo : otp?.code;

  return (
    <div className="ad-login">
      <motion.form className="ad-lf" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} onSubmit={step === 'mail' ? askCode : check}>
        <img src={LOGO} alt="Vivero Verdely" />
        <h1>Panel administrativo</h1>
        <AnimatePresence mode="wait">
          {step === 'mail' ? (
            <motion.div key="m" className="ad-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <p className="ad-sub">Entra con el correo del administrador{askPw ? ' y tu clave' : ''}. Luego te enviamos un código de un solo uso.</p>
              <label>Correo del administrador<input type="email" value={mail} onChange={(e) => { setMail(e.target.value); setErr(''); }} autoComplete="email" placeholder="nombre@correo.com" autoFocus /></label>
              {askPw && <label>Clave<input type="password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} autoComplete="current-password" /></label>}
              {err && <p className="ad-err">{err}</p>}
              <button className="ad-btn" type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Enviarme el código'}</button>
            </motion.div>
          ) : (
            <motion.div key="c" className="ad-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <p className="ad-sub">Enviamos un código de 6 dígitos a <b>{mask(mail)}</b>. Vence en {OTP_MIN} minutos.</p>
              <label>Código<input className="ad-otp" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr(''); }} inputMode="numeric" autoComplete="one-time-code" placeholder="••••••" autoFocus /></label>
              {err && <p className="ad-err">{err}</p>}
              <button className="ad-btn" type="submit" disabled={code.length !== 6 || busy}>{busy ? 'Revisando…' : 'Entrar'}</button>
              <div className="ad-otpl">
                <button type="button" className="link" disabled={wait > 0 || busy} onClick={() => send()}>{wait > 0 ? `Reenviar código en ${wait} s` : 'Reenviar código'}</button>
                <button type="button" className="link" onClick={() => { setStep('mail'); setErr(''); }}>Cambiar correo</button>
              </div>
              {shown && <p className="ad-demo">Demostración · mientras no esté conectado el envío por correo, el código se muestra aquí: <b>{shown}</b></p>}
            </motion.div>
          )}
        </AnimatePresence>
        <Link to="/" className="link">← Volver al sitio</Link>
        <CrvCredit className="ad-crv" />
      </motion.form>
    </div>
  );
}

function Cuenta({ acct, server }) {
  const [f, setF] = useState({ current: '', new: '', rep: '' });
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    if (f.new.length < 8) return setMsg({ bad: true, t: 'La clave nueva debe tener al menos 8 caracteres.' });
    if (f.new !== f.rep) return setMsg({ bad: true, t: 'Las claves nuevas no coinciden.' });
    setBusy(true); const r = await api('password', { current: f.current, new: f.new }); setBusy(false);
    if (!r.ok) return setMsg({ bad: true, t: r.error || 'No se pudo cambiar la clave.' });
    setF({ current: '', new: '', rep: '' }); setMsg({ bad: false, t: 'Listo, tu clave quedó cambiada. Úsala la próxima vez que entres.' });
  };
  const ch = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setMsg(null); };
  return (
    <div className="ad-card ad-acct">
      <div className="ad-ch"><h3>Mi cuenta</h3><span>Entraste como <b>{acct?.email || 'administrador'}</b></span></div>
      {!server ? <p className="ad-note">Cambiar la clave funciona en viveroverdely.com, donde el panel guarda la clave cifrada en el servidor.</p>
        : !acct?.canChange ? <p className="ad-note">La clave de esta cuenta es fija y no se cambia desde el panel.</p>
        : (
          <form className="ad-pw" onSubmit={save}>
            <label>Clave actual<input type="password" value={f.current} onChange={ch('current')} autoComplete="current-password" required /></label>
            <label>Clave nueva<input type="password" value={f.new} onChange={ch('new')} autoComplete="new-password" minLength={8} required /></label>
            <label>Repite la clave nueva<input type="password" value={f.rep} onChange={ch('rep')} autoComplete="new-password" minLength={8} required /></label>
            {msg && <p className={msg.bad ? 'ad-err' : 'ad-ok'}>{msg.t}</p>}
            <button className="ad-btn" type="submit" disabled={busy}>{busy ? 'Guardando…' : 'Cambiar clave'}</button>
          </form>
        )}
    </div>
  );
}

export default function Admin() {
  useTitle('Panel administrativo · Vivero Verdely');
  const auth = useStore((s) => s.auth);
  const [menu, setMenu] = useState(false);
  const nuevos = useStore((s) => s.orders.length);
  const today = useMemo(() => new Date().toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' }), []);
  const [server, setServer] = useState(null); // null = revisando
  const content = useContent();
  const [acct, setAcct] = useState(null);
  useEffect(() => {
    api('me').then((r) => {
      if (r.server) { setServer(true); setAcct(r.email ? { email: r.email, canChange: r.canChange } : null); set(() => ({ auth: !!r.email })); }
      else setServer(false);
    }).catch(() => setServer(false));
  }, []);
  const onIn = (a) => { setAcct(a); set(() => ({ auth: true })); };
  const out = async () => { if (server) await api('logout', {}); setAcct(null); set(() => ({ auth: false })); };
  if (server === null) return <div className="ad-login" />;
  if (!auth) return <Login server={server} onIn={onIn} />;
  const L = [['', 'Resumen', 'resumen'], ['visitas', 'Visitas reales', 'visitas'], ['pedidos', 'Pedidos', 'pedidos'], ['catalogo', 'Catálogo', 'arbol'], ['redes', 'Redes y campañas', 'redes'], ['sitio', 'Rutas y banner', 'camion'], ['cuenta', 'Mi cuenta', 'candado']];
  return (
    <div className={`ad ${menu ? 'open' : ''}`}>
      <aside className="ad-side">
        <div className="ad-brand"><img src={LOGO} alt="" /><span>Verdely<small>Panel</small></span></div>
        <nav>{L.map(([p, n, ic]) => <NavLink key={n} end to={'/admin' + (p ? '/' + p : '')} onClick={() => setMenu(false)}><Ico n={ic} size={20} />{n}{p === 'pedidos' && nuevos > 0 && <em>{nuevos}</em>}</NavLink>)}</nav>
        <div className="ad-sf">
          <Link to="/"><Ico n="sitio" size={18} />Ver el sitio</Link>
          <button onClick={out}><Ico n="salir" size={18} />Cerrar sesión</button>
        </div>
      </aside>
      <main className="ad-main">
        <header className="ad-top">
          <button className="ad-menu" onClick={() => setMenu(!menu)} aria-label="Menú">☰</button>
          <div><h2>¡Hola, Verdely!</h2><small>{today}</small></div>
          {!server && <span className="ad-demo-b">Datos de demostración</span>}
        </header>
        <Routes>
          <Route index element={server ? <ResumenReal ARBOLES={ARBOLES} rutas={content.rutas} /> : <Resumen />} />
          <Route path="pedidos" element={<Pedidos server={server} />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="redes" element={<>{server && <p className="ad-note">Esta sección es un ejemplo de cómo se verán las estadísticas de Facebook e Instagram. Se llena con datos reales cuando conectemos la cuenta de Meta.</p>}<Marketing /></>} />
          <Route path="visitas" element={<Visitas server={server} />} />
          <Route path="sitio" element={<Contenido />} />
          <Route path="cuenta" element={<Cuenta acct={acct} server={server} />} />
        </Routes>
      </main>
    </div>
  );
}

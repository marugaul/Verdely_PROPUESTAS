import { useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, CATS, RUTAS, LOGO, CONTACTO } from '../data';
import { useStore, set } from '../store';
import { useTitle, CrvCredit } from '../components/shared';
import './admin.css';
import Marketing from './Marketing';

const USER = 'verdely', PASS = 'demo2026';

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
const ESTADOS = ['Nuevo', 'Confirmado', 'Adelanto pagado', 'Entregado'];

const fmt = (n) => n.toLocaleString('es-CR');

/* ---------- Gráficos SVG ---------- */
function Area({ data, k = 'v', color = '#2f9e55', h = 220 }) {
  const [hov, setHov] = useState(null);
  const W = 700, max = Math.max(...data.map((d) => d[k])) * 1.15;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * W, h - (d[k] / max) * h]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  return (
    <div className="ad-chart">
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" onMouseLeave={() => setHov(null)}>
        {[0.25, 0.5, 0.75].map((y) => <line key={y} x1="0" x2={W} y1={h * y} y2={h * y} stroke="#0000000f" />)}
        <motion.path d={line + `L${W} ${h}L0 ${h}Z`} fill={color} opacity=".14" initial={{ opacity: 0 }} animate={{ opacity: 0.14 }} />
        <motion.path d={line} fill="none" stroke={color} strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} vectorEffect="non-scaling-stroke" />
        {pts.map((p, i) => <rect key={i} x={p[0] - W / data.length / 2} y="0" width={W / data.length} height={h} fill="transparent" onMouseEnter={() => setHov(i)} />)}
        {hov != null && <><line x1={pts[hov][0]} x2={pts[hov][0]} y1="0" y2={h} stroke={color} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /><circle cx={pts[hov][0]} cy={pts[hov][1]} r="6" fill={color} /></>}
      </svg>
      {hov != null && <div className="ad-tip" style={{ left: `${(hov / (data.length - 1)) * 100}%` }}>{data[hov].d.toLocaleDateString('es-CR', { day: 'numeric', month: 'short' })}<b>{fmt(data[hov][k])}</b></div>}
    </div>
  );
}

function Donut({ data }) {
  let acc = 0;
  const C = 2 * Math.PI * 70;
  return (
    <div className="ad-donut">
      <svg viewBox="0 0 180 180">
        {data.map(([n, p, c], i) => {
          const el = <motion.circle key={n} cx="90" cy="90" r="70" fill="none" stroke={c} strokeWidth="26" strokeDasharray={`${(p / 100) * C} ${C}`} strokeDashoffset={-acc / 100 * C} transform="rotate(-90 90 90)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12 }} />;
          acc += p; return el;
        })}
        <text x="90" y="86" textAnchor="middle" fontSize="13" fill="#64748b">Fuentes</text><text x="90" y="106" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">de visitas</text>
      </svg>
      <ul>{data.map(([n, p, c]) => <li key={n}><i style={{ background: c }} />{n}<b>{p}%</b></li>)}</ul>
    </div>
  );
}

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

function Pedidos() {
  const orders = useStore((s) => s.orders);
  const [est, setEst] = useState({});
  const all = [...orders, ...SAMPLE];
  return (
    <div className="ad-card">
      <div className="ad-ch"><h3>Pedidos</h3><span>Los pedidos hechos desde las opciones del sitio aparecen aquí arriba como “Nuevo”.</span></div>
      <div className="ad-scroll"><table className="ad-t">
        <thead><tr><th>Fecha</th><th>Cliente</th><th>Árboles</th><th>Ruta</th><th>Adelanto</th><th>Estado</th></tr></thead>
        <tbody>{all.map((o) => (
          <tr key={o.id}>
            <td>{new Date(o.fecha).toLocaleDateString('es-CR', { day: 'numeric', month: 'short' })}</td>
            <td><b>{o.nombre}</b></td>
            <td>{o.items.map((x) => `${x.q} ${x.n}`).join(', ')}</td>
            <td>{o.ruta}</td>
            <td>₡{fmt((o.total || 0) * 1000)}</td>
            <td><select value={est[o.id] || o.estado} onChange={(e) => setEst({ ...est, [o.id]: e.target.value })} className={'st-' + ESTADOS.indexOf(est[o.id] || o.estado)}>{ESTADOS.map((s) => <option key={s}>{s}</option>)}</select></td>
          </tr>
        ))}</tbody>
      </table></div>
    </div>
  );
}

function Catalogo() {
  const hidden = useStore((s) => s.hidden);
  const [cat, setCat] = useState('todas');
  const tog = (id) => set((s) => ({ hidden: s.hidden.includes(id) ? s.hidden.filter((x) => x !== id) : [...s.hidden, id] }));
  return (
    <div className="ad-card">
      <div className="ad-ch"><h3>Catálogo</h3><span>Apaga un árbol y desaparece del catálogo en las 5 opciones del sitio.</span></div>
      <div className="ad-chips">{[{ k: 'todas', n: 'Todos' }, ...CATS].map((c) => <button key={c.k} aria-pressed={cat === c.k} onClick={() => setCat(c.k)}>{c.n}</button>)}</div>
      <div className="ad-cat">{ARBOLES.filter((a) => cat === 'todas' || a.cat === cat).map((a) => {
        const on = !hidden.includes(a.id);
        return (
          <div key={a.id} className={`ad-pi ${on ? '' : 'off'}`}>
            <img src={a.foto} alt="" /><div><b>{a.n}</b><small>{CATS.find((c) => c.k === a.cat).n}</small></div>
            <button className={`sw ${on ? 'on' : ''}`} role="switch" aria-checked={on} aria-label={'Mostrar ' + a.n} onClick={() => tog(a.id)}><i /></button>
          </div>
        );
      })}</div>
    </div>
  );
}

function Login() {
  const nav = useNavigate();
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  return (
    <div className="ad-login">
      <motion.form className="ad-lf" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        onSubmit={(e) => { e.preventDefault(); if (u.trim().toLowerCase() === USER && p === PASS) { set(() => ({ auth: true })); nav('/admin'); } else setErr('Usuario o clave incorrectos. Usa los datos de prueba de abajo.'); }}>
        <img src={LOGO} alt="Vivero Verdely" />
        <h1>Panel Verdely</h1>
        <label>Usuario<input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></label>
        <label>Clave<input type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="ad-err">{err}</p>}
        <button className="ad-btn" type="submit">Entrar</button>
        <p className="ad-demo">Demostración · usuario <b>verdely</b> · clave <b>demo2026</b></p>
        <Link to="/" className="link">← Volver a las propuestas</Link>
        <CrvCredit className="ad-crv" />
      </motion.form>
    </div>
  );
}

export default function Admin() {
  useTitle('Panel administrativo · Vivero Verdely');
  const auth = useStore((s) => s.auth);
  const [menu, setMenu] = useState(false);
  const nuevos = useStore((s) => s.orders.length);
  const today = useMemo(() => new Date().toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' }), []);
  if (!auth) return <Login />;
  const L = [['', 'Resumen', '▦'], ['pedidos', 'Pedidos', '🧾'], ['catalogo', 'Catálogo', '🌳'], ['redes', 'Redes y campañas', '📣']];
  return (
    <div className={`ad ${menu ? 'open' : ''}`}>
      <aside className="ad-side">
        <div className="ad-brand"><img src={LOGO} alt="" /><span>Verdely<small>Panel</small></span></div>
        <nav>{L.map(([p, n, ic]) => <NavLink key={n} end to={'/admin' + (p ? '/' + p : '')} onClick={() => setMenu(false)}><span>{ic}</span>{n}{p === 'pedidos' && nuevos > 0 && <em>{nuevos}</em>}</NavLink>)}</nav>
        <div className="ad-sf">
          <Link to="/">← Propuestas</Link>
          <button onClick={() => set(() => ({ auth: false }))}>Cerrar sesión</button>
        </div>
      </aside>
      <main className="ad-main">
        <header className="ad-top">
          <button className="ad-menu" onClick={() => setMenu(!menu)} aria-label="Menú">☰</button>
          <div><h2>¡Hola, Verdely!</h2><small>{today}</small></div>
          <span className="ad-demo-b">Datos de demostración</span>
        </header>
        <Routes>
          <Route index element={<Resumen />} />
          <Route path="pedidos" element={<Pedidos />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="redes" element={<Marketing />} />
        </Routes>
      </main>
    </div>
  );
}

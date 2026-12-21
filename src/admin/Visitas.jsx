import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Area, Donut, fmt } from './charts';

/* Panel → "Visitas reales": datos del contador propio (api/stats, base D1 en Cloudflare). */
const COL = { Google: '#f7c531', Facebook: '#1877f2', Instagram: '#e1306c', WhatsApp: '#25d366', TikTok: '#111827', Directo: '#94a3b8', 'Otros buscadores': '#0ea5e9', 'Otros sitios': '#a78bfa', Otros: '#cbd5e1' };
const PAIS = { CR: 'Costa Rica', US: 'Estados Unidos', PA: 'Panamá', NI: 'Nicaragua', MX: 'México', ES: 'España', CO: 'Colombia', '': 'Desconocido' };
const PAG = (p) => (p === '/' || p === '' ? 'Página principal' : p.startsWith('/admin') ? 'Panel' : p);

export default function Visitas({ server }) {
  const [d, setD] = useState(30);
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!server) return;
    setS(null); setErr('');
    fetch('api/stats?d=' + d, { credentials: 'same-origin' }).then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'No se pudieron cargar las visitas.');
      setS(j);
    }).catch((e) => setErr(e.message));
  }, [d, server]);

  if (!server) return <div className="ad-card"><div className="ad-ch"><h3>Visitas reales</h3></div><p className="ad-note">Las visitas reales se ven en viveroverdely.com. Esta copia de demostración no tiene servidor.</p></div>;

  const head = (
    <div className="ad-vh">
      <p>Datos reales de viveroverdely.com, sin cookies. Cada persona cuenta una vez por día.</p>
      <div className="chips">{[7, 30, 90].map((n) => <button key={n} className="chip" aria-pressed={d === n} onClick={() => setD(n)}>{n} días</button>)}</div>
    </div>
  );
  if (err) return <>{head}<div className="ad-card"><p className="ad-err">{err}</p></div></>;
  if (!s) return <>{head}<div className="ad-card"><p className="ad-note">Cargando visitas…</p></div></>;

  const map = Object.fromEntries(s.porDia.map((x) => [x.day, x]));
  const days = Array.from({ length: s.days }, (_, i) => {
    const dt = new Date(Date.now() - 6 * 3600e3 - (s.days - 1 - i) * 864e5);
    const k = dt.toISOString().slice(0, 10), x = map[k] || {};
    return { d: new Date(k + 'T12:00:00'), v: x.v || 0, u: x.u || 0, wa: x.wa || 0, o: x.o || 0 };
  });
  const tot = (k) => days.reduce((a, x) => a + x[k], 0);
  const views = tot('v');
  const KP = [['Visitas', tot('v'), '#2f9e55'], ['Personas (por día)', tot('u'), '#0ea5e9'], ['Clics a WhatsApp', tot('wa'), '#25d366'], ['Pedidos armados', tot('o'), '#f59e0b']];
  const fuentes = s.fuentes.map((x) => [x.k, views ? Math.round((x.n / views) * 100) : 0, COL[x.k] || '#cbd5e1']);
  const List = ({ rows, label }) => {
    const max = Math.max(1, ...rows.map((x) => x.n));
    return rows.length ? <div className="ad-vl">{rows.map((x) => (
      <div key={x.k} className="ad-vr"><span>{label(x.k)}</span><div><motion.i initial={{ width: 0 }} animate={{ width: `${(x.n / max) * 100}%` }} /></div><b>{fmt(x.n)}</b></div>
    ))}</div> : <p className="ad-note">Todavía no hay datos.</p>;
  };

  return (
    <>
      {head}
      <div className="ad-kpis">{KP.map(([l, v, c], i) => (
        <motion.div key={l} className="ad-kpi" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
          <span>{l}</span><b>{fmt(v)}</b><em style={{ color: c }}>Últimos {s.days} días</em>
        </motion.div>
      ))}</div>
      <div className="ad-grid2">
        <div className="ad-card"><div className="ad-ch"><h3>Visitas por día</h3><span>Pasa el mouse para ver cada día</span></div><Area data={days} /></div>
        <div className="ad-card"><div className="ad-ch"><h3>¿De dónde llegan?</h3></div>{fuentes.length ? <Donut data={fuentes} /> : <p className="ad-note">Todavía no hay visitas registradas.</p>}</div>
      </div>
      <div className="ad-grid3">
        <div className="ad-card"><div className="ad-ch"><h3>Desde qué equipo</h3></div><List rows={s.equipos} label={(k) => k} /></div>
        <div className="ad-card"><div className="ad-ch"><h3>Países</h3></div><List rows={s.paises} label={(k) => PAIS[k] || k} /></div>
        <div className="ad-card"><div className="ad-ch"><h3>Páginas</h3></div><List rows={s.paginas} label={PAG} /></div>
      </div>
    </>
  );
}

/* Resumen con datos reales (viveroverdely.com): visitas, WhatsApp, pedidos, árboles más vistos y pedidos por ruta. */
export function ResumenReal({ ARBOLES, rutas }) {
  const [s, setS] = useState(null);
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    Promise.all([
      fetch('api/stats?d=30', { credentials: 'same-origin' }).then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(new Error(j.error || 'Error'))))),
      fetch('api/orders', { credentials: 'same-origin' }).then((r) => r.json()).catch(() => ({ orders: [] })),
    ]).then(([st, o]) => { setS(st); setOrders(o.orders || []); }).catch((e) => setErr(e.message));
  }, []);
  if (err) return <div className="ad-card"><p className="ad-err">{err}</p></div>;
  if (!s) return <div className="ad-card"><p className="ad-note">Cargando…</p></div>;
  const map = Object.fromEntries(s.porDia.map((x) => [x.day, x]));
  const days = Array.from({ length: 30 }, (_, i) => {
    const k = new Date(Date.now() - 6 * 3600e3 - (29 - i) * 864e5).toISOString().slice(0, 10), x = map[k] || {};
    return { d: new Date(k + 'T12:00:00'), v: x.v || 0, wa: x.wa || 0 };
  });
  const tot = (k) => days.reduce((a, x) => a + x[k], 0);
  const views = tot('v');
  const desde = Date.now() - 30 * 864e5;
  const o30 = orders.filter((o) => o.ts >= desde);
  const nuevos = orders.filter((o) => o.estado === 'Nuevo').length;
  const KP = [['Visitas (30 días)', fmt(views), '#2f9e55'], ['Clics a WhatsApp', fmt(tot('wa')), '#25d366'], ['Pedidos (30 días)', fmt(o30.length), '#f59e0b'], ['Pedidos por atender', fmt(nuevos), '#e2283a']];
  const fuentes = s.fuentes.map((x) => [x.k, views ? Math.round((x.n / views) * 100) : 0, COL[x.k] || '#cbd5e1']);
  const vistos = s.arboles.map((x) => ({ a: ARBOLES.find((t) => t.n === x.k), n: x.n, k: x.k }));
  const porRuta = rutas.map((r) => ({ ...r, v: orders.filter((o) => (o.ruta || '').includes(r.n)).reduce((a, o) => a + (o.total || 0), 0) }));
  const maxV = Math.max(1, ...vistos.map((x) => x.n)), maxR = Math.max(1, ...porRuta.map((x) => x.v));
  return (
    <>
      <div className="ad-kpis">{KP.map(([l, v, c], i) => (
        <motion.div key={l} className="ad-kpi" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
          <span>{l}</span><b>{v}</b><em style={{ color: c }}>Datos reales del sitio</em>
        </motion.div>
      ))}</div>
      <div className="ad-grid2">
        <div className="ad-card"><div className="ad-ch"><h3>Visitas al sitio</h3><span>Últimos 30 días</span></div><Area data={days} /></div>
        <div className="ad-card"><div className="ad-ch"><h3>¿De dónde llegan?</h3></div>{fuentes.length ? <Donut data={fuentes} /> : <p className="ad-note">Todavía no hay visitas registradas.</p>}</div>
      </div>
      <div className="ad-grid2">
        <div className="ad-card"><div className="ad-ch"><h3>Árboles más vistos</h3><span>Veces que abrieron la ficha</span></div>
          {vistos.length ? <div className="ad-bars">{vistos.map((x, i) => (
            <div key={x.k} className="ad-bar">{x.a ? <img src={x.a.foto} alt="" /> : <span />}<span>{x.k}</span><div><motion.i style={{ background: x.a?.c || '#2f9e55' }} initial={{ width: 0 }} animate={{ width: `${(x.n / maxV) * 100}%` }} transition={{ delay: i * 0.05 }} /></div><b>{fmt(x.n)}</b></div>
          ))}</div> : <p className="ad-note">Aparecen cuando la gente abra las fichas de los árboles.</p>}
        </div>
        <div className="ad-card"><div className="ad-ch"><h3>Árboles pedidos por ruta</h3></div>
          <div className="ad-bars">{porRuta.map((x, i) => (
            <div key={x.k} className="ad-bar"><i className="dot" style={{ background: x.c }} /><span>Ruta {x.n}</span><div><motion.i style={{ background: x.c }} initial={{ width: 0 }} animate={{ width: `${(x.v / maxR) * 100}%` }} transition={{ delay: i * 0.05 }} /></div><b>{fmt(x.v)}</b></div>
          ))}</div>
        </div>
      </div>
    </>
  );
}

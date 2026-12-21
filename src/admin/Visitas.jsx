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

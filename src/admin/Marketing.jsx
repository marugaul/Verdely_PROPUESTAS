import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, FINCA, CONTACTO, RUTAS } from '../data';
import { useStore, set } from '../store';
import './marketing.css';

/* Vista "Redes y campañas": misma estructura que el panel de referencia,
   con datos de demostración pensados para un vivero de frutales. */

const rnd = (s) => () => ((s = (s * 9301 + 49297) % 233280) / 233280);
const r = rnd(41);
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('es-CR') : n);
const mil = (n) => (n >= 1000 ? (n / 1000).toLocaleString('es-CR', { maximumFractionDigits: 1 }) + ' mil' : fmt(n));
const col = (n) => '₡' + Math.round(n).toLocaleString('es-CR');
const A = (id) => ARBOLES.find((x) => x.id === id);
const dia = (d) => d.toLocaleDateString('es-CR', { day: 'numeric', month: 'short' });
const hace = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

const RED = {
  facebook: { n: 'Facebook', c: '#1877f2', ic: 'f' },
  instagram: { n: 'Instagram', c: '#e1306c', ic: '◎' },
  tiktok: { n: 'TikTok', c: '#111827', ic: '♪' },
  whatsapp: { n: 'WhatsApp Business', c: '#25d366', ic: '✆' },
  google: { n: 'Perfil de Google', c: '#f2b01e', ic: 'G' },
};

const PERIODOS = [['ayer', 'Desde ayer', 1], ['7', 'Últimos 7 días', 7], ['30', 'Últimos 30 días', 30]];

/* Series diarias de 30 días */
const DIAS = Array.from({ length: 30 }, (_, i) => {
  const d = hace(29 - i);
  const sab = d.getDay() === 6 || d.getDay() === 0;
  const personas = Math.round(38 + i * 1.4 + r() * 30 + (sab ? 22 : 0));
  return {
    d, personas,
    facebook: Math.round(1800 + r() * 2600 + (i === 21 ? 9000 : 0)),
    instagram: Math.round(250 + r() * 500 + i * 12),
    tiktok: Math.round(120 + r() * 600 + i * 20),
    gasto: i > 9 ? Math.round(900 + r() * 1700) : 0,
  };
});

const PUBS = [
  { id: 1, red: 'facebook', tipo: 'REEL', d: 1, t: '🌳 Así llega su mamón chino R167: injertado, con raíz fuerte y listo para sembrar. Entregas en GAM este sábado.', img: A(16).foto, v: 34812, al: 21430, mg: 1290, co: 214, cp: 388, gu: 96, mas: 2140, pag: 6500 },
  { id: 2, red: 'tiktok', tipo: 'VIDEO', d: 1, t: '¿Cómo se injerta un mangostán? Le enseñamos en 40 segundos #frutales #costarica', img: A(27).foto, v: 9480, al: null, mg: 712, co: 58, cp: 140, gu: 210, mas: 1810 },
  { id: 3, red: 'instagram', tipo: 'REEL', d: 2, t: '⭐ Carambola, la fruta estrella. Pedidos con ₡1.000 de adelanto por árbol.', img: A(20).foto, v: 4120, al: 3010, mg: 388, co: 31, cp: 44, gu: 71, mas: 412 },
  { id: 4, red: 'facebook', tipo: 'FOTO', d: 3, t: '🚚 Ruta Caribe: Guápiles, Guácimo, Siquirres y Limón centro. Últimos campos para la entrega de este mes.', img: FINCA[2], v: 6210, al: 5120, mg: 214, co: 67, cp: 91, gu: 12, mas: 96 },
  { id: 5, red: 'facebook', tipo: 'REEL', d: 4, t: '🍋 Limón mesino: produce todo el año y aguanta maceta grande. ¿Ya tiene el suyo?', img: A(14).foto, v: 12904, al: 9870, mg: 603, co: 88, cp: 120, gu: 44, mas: 58 },
  { id: 6, red: 'instagram', tipo: 'REEL', d: 5, t: '🟣 Jabuticaba: la fruta que nace pegada al tronco. Exótica y muy pedida.', img: A(28).foto, v: 5630, al: 4410, mg: 502, co: 47, cp: 66, gu: 120, mas: 40 },
  { id: 7, red: 'facebook', tipo: 'REEL', d: 6, t: '🎁 Promo: 4 árboles por ₡20.000 (3 frutales + 1 exótico). Válido para las tres rutas.', img: FINCA[6], v: 18233, al: 14002, mg: 940, co: 301, cp: 455, gu: 80, mas: 31, pag: 4200 },
  { id: 8, red: 'tiktok', tipo: 'VIDEO', d: 8, t: 'Un día en el vivero en Pérez Zeledón ⛰️ con el Chirripó de fondo', img: FINCA[3], v: 22410, al: null, mg: 1820, co: 133, cp: 260, gu: 300, mas: 22 },
  { id: 9, red: 'facebook', tipo: 'REEL', d: 10, t: '🥑 Aguacate Booth 7 y Puerto Rico: ¿cuál le conviene según su zona?', img: A(1).foto, v: 7820, al: 6011, mg: 377, co: 64, cp: 58, gu: 33, mas: 12 },
  { id: 10, red: 'instagram', tipo: 'FOTO', d: 12, t: 'Cosecha de manga Tommy en la finca 🥭', img: A(26).foto, v: 2140, al: 1880, mg: 260, co: 12, cp: 9, gu: 18, mas: 6 },
];

const ARBOLES_TOP = [[16, 214, 61, 48], [27, 133, 22, 19], [20, 120, 30, 21], [14, 98, 27, 25], [28, 91, 14, 12], [1, 77, 19, 15]];
const PAGINAS = [['Portada', 182, 140], ['Catálogo de árboles', 151, 109], ['Mamón chino', 96, 81], ['Rutas de entrega', 74, 66], ['Promo 4 por ₡20.000', 52, 49], ['Mangostán', 41, 37]];
const CLICS = [['Pedir por WhatsApp', 'Catálogo de árboles', 96, 71], ['Agregar al pedido', 'Mamón chino', 61, 44], ['¿Llegamos a tu zona?', 'Portada', 48, 41], ['Ver rutas', 'Portada', 33, 29], ['Armar mi combo', 'Promo 4 por ₡20.000', 27, 22], ['Llamar 8541 8804', 'Contacto', 14, 14], ['Enviar pedido', 'Carrito', 22, 20]];
const ORIGENES = [
  ['Facebook', 'PAID_SOCIAL', 'reel_mamon_r167', 141, 128, 9, 7, 63000],
  ['Facebook', 'PUBLICACIÓN', 'promo_4x20mil', 88, 80, 6, 5, 100000],
  ['TikTok', 'ORGANIC', 'injerto_mangostan', 61, 59, 3, 2, 16000],
  ['Instagram', 'ORGANIC', 'carambola_estrella', 33, 31, 2, 1, 6000],
  ['Google', 'BÚSQUEDA', '—', 29, 27, 2, 2, 14000],
  ['Facebook', 'GRUPO', 'ruta_caribe', 18, 17, 1, 1, 8000],
];
const CAMPANAS = [
  { n: 'Mamón chino R167 · Reel · Mensajes', st: 'ACTIVA', obj: 'Mensajes a WhatsApp', ini: 9, gasto: 18450, imp: 41280, al: 22105, cl: 1290, res: 214, rn: 'Conversaciones' },
  { n: 'Promo 4 por ₡20.000 · Tráfico', st: 'ACTIVA', obj: 'Tráfico', ini: 6, gasto: 9800, imp: 19750, al: 12340, cl: 610, res: 588, rn: 'Clics al enlace' },
  { n: 'Ruta Zona Sur · Alcance local', st: 'PAUSADA', obj: 'Alcance', ini: 20, gasto: 4120, imp: 15300, al: 11020, cl: 180, res: 11020, rn: 'Personas alcanzadas' },
];

function Kpi({ l, v, s, ic, c }) {
  return (
    <motion.div className="mk-kpi" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <span><i style={{ color: c }}>{ic}</i>{l}</span><b>{v}</b>{s && <em>{s}</em>}
    </motion.div>
  );
}

function Bars({ data, k, color = '#1f6b3f', h = 150, money }) {
  const [hov, setHov] = useState(null);
  const max = Math.max(...data.map((d) => d[k])) || 1;
  return (
    <div className="mk-bars" style={{ height: h }} onMouseLeave={() => setHov(null)}>
      {data.map((d, i) => (
        <div key={i} className="mk-bcol" onMouseEnter={() => setHov(i)}>
          <motion.i style={{ background: hov === i ? '#f2b01e' : color }} initial={{ height: 0 }} animate={{ height: `${(d[k] / max) * 100}%` }} transition={{ delay: i * 0.015, duration: 0.5 }} />
          {hov === i && <div className="mk-tip">{dia(d.d)}<b>{money ? col(d[k]) : fmt(d[k])}</b></div>}
        </div>
      ))}
      <div className="mk-axis"><span>{dia(data[0].d)}</span><span>{dia(data[14].d)}</span><span>hoy</span></div>
    </div>
  );
}

function Lines({ data, keys }) {
  const W = 700, H = 200;
  const max = Math.max(...data.flatMap((d) => keys.map((k) => d[k]))) * 1.1;
  const path = (k) => data.map((d, i) => `${i ? 'L' : 'M'}${((i / (data.length - 1)) * W).toFixed(1)} ${(H - (d[k] / max) * H).toFixed(1)}`).join('');
  return (
    <div className="mk-lines">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((y) => <line key={y} x1="0" x2={W} y1={H * y} y2={H * y} stroke="#0000000f" />)}
        {keys.map((k) => <motion.path key={k} d={path(k)} fill="none" stroke={RED[k].c} strokeWidth="2.5" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1 }} />)}
      </svg>
      <div className="mk-axis"><span>{dia(data[0].d)}</span><span>{dia(data[14].d)}</span><span>hoy</span></div>
    </div>
  );
}

function Conexiones() {
  const con = useStore((s) => s.connected);
  const [busy, setBusy] = useState(null);
  const conectar = (k) => { setBusy(k); setTimeout(() => { set((s) => ({ connected: { ...s.connected, [k]: !s.connected[k] } })); setBusy(null); }, 1100); };
  const DET = { facebook: 'Página Vivero Verdely', instagram: 'Cuenta del vivero', tiktok: 'Reels también aquí', whatsapp: CONTACTO.whatsappTxt + ' · pedidos', google: 'Aparecer en Google Maps' };
  return (
    <div className="mk-conn">{Object.entries(RED).map(([k, x]) => {
      const on = !!con[k];
      return (
        <div key={k} className={`mk-cx ${on ? 'on' : ''}`}>
          <i style={{ background: x.c }}>{x.ic}</i>
          <div><b>{x.n}</b><small>{DET[k]}</small></div>
          <button className={on ? 'off' : ''} onClick={() => conectar(k)} disabled={busy === k}>{busy === k ? 'Conectando…' : on ? 'Conectado ✓' : 'Conectar'}</button>
        </div>
      );
    })}</div>
  );
}

function Publicar() {
  const con = useStore((s) => s.connected);
  const [post, setPost] = useState('🌳 ¡Nueva entrega de frutales injertados! Mamón chino, mangostán y limón mesino. Aparte el suyo con ₡1.000 al WhatsApp 7064 3193.');
  const [sel, setSel] = useState({ facebook: true, instagram: true, tiktok: false });
  const [cuando, setCuando] = useState('mañana 7:00 p. m.');
  const [sched, setSched] = useState([]);
  return (
    <div className="mk-g2">
      <div className="mk-card">
        <h3>Programar publicación</h3>
        <p className="mk-sub">Escriba una vez y publique en las redes conectadas.</p>
        <textarea className="mk-ta" rows="4" value={post} onChange={(e) => setPost(e.target.value)} />
        <div className="mk-tabs">{['facebook', 'instagram', 'tiktok'].map((k) => (
          <button key={k} aria-pressed={!!sel[k] && !!con[k]} disabled={!con[k]} onClick={() => setSel({ ...sel, [k]: !sel[k] })}>{RED[k].n}{!con[k] ? ' (sin conectar)' : ''}</button>
        ))}</div>
        <label className="mk-lbl">Cuándo<select value={cuando} onChange={(e) => setCuando(e.target.value)}>{['hoy 6:00 p. m.', 'mañana 7:00 p. m.', 'sábado 9:00 a. m.'].map((x) => <option key={x}>{x}</option>)}</select></label>
        <button className="mk-btn" onClick={() => setSched([{ t: post, a: Object.keys(sel).filter((k) => sel[k] && con[k]), c: cuando, id: Date.now() }, ...sched])}>Programar</button>
      </div>
      <div className="mk-card">
        <h3>Programadas</h3>
        <AnimatePresence initial={false}>{sched.length ? sched.map((s) => (
          <motion.div key={s.id} className="mk-sch" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <small>{s.c} · {s.a.map((k) => RED[k].n).join(', ') || 'sin redes'}</small><p>{s.t}</p>
            <button className="mk-link" onClick={() => setSched(sched.filter((x) => x.id !== s.id))}>Cancelar</button>
          </motion.div>
        )) : <p className="mk-sub">Aún no hay publicaciones programadas.</p>}</AnimatePresence>
      </div>
    </div>
  );
}

function Enlace() {
  const [arbol, setArbol] = useState('16');
  const [red, setRed] = useState('facebook');
  const [fmtx, setFmtx] = useState('reel');
  const [nom, setNom] = useState(new Date().toISOString().slice(0, 10).replaceAll('-', ''));
  const [ok, setOk] = useState(false);
  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const url = `${base}?utm_source=${red}&utm_medium=${fmtx}&utm_campaign=${encodeURIComponent((A(+arbol)?.n || '').toLowerCase().replace(/\s+/g, '_'))}_${nom}#/opcion-1`;
  return (
    <div className="mk-card">
      <h3>🔗 Armar el enlace de un reel o video</h3>
      <p className="mk-sub">Póngalo en la descripción o el comentario fijado. Así cada visita y cada pedido queda contado en la tabla de arriba.</p>
      <div className="mk-form">
        <label className="mk-lbl">Árbol<select value={arbol} onChange={(e) => setArbol(e.target.value)}>{ARBOLES.map((a) => <option key={a.id} value={a.id}>{a.n}</option>)}</select></label>
        <label className="mk-lbl">Red<select value={red} onChange={(e) => setRed(e.target.value)}>{['facebook', 'instagram', 'tiktok', 'whatsapp'].map((k) => <option key={k} value={k}>{RED[k].n}</option>)}</select></label>
        <label className="mk-lbl">Formato<select value={fmtx} onChange={(e) => setFmtx(e.target.value)}><option value="reel">Reel</option><option value="post">Publicación</option><option value="historia">Historia</option></select></label>
        <label className="mk-lbl">Qué video<input value={nom} onChange={(e) => setNom(e.target.value.replace(/\s+/g, '_'))} /></label>
      </div>
      <div className="mk-url"><code>{url}</code><button className="mk-btn" onClick={() => { navigator.clipboard?.writeText(url); setOk(true); setTimeout(() => setOk(false), 1600); }}>{ok ? '¡Copiado!' : 'Copiar enlace'}</button></div>
    </div>
  );
}

export default function Marketing() {
  const [per, setPer] = useState('ayer');
  const [filtro, setFiltro] = useState('todas');
  const [orden, setOrden] = useState('recientes');
  const [ahora, setAhora] = useState(new Date());
  const [cargando, setCargando] = useState(false);
  const con = useStore((s) => s.connected);
  const pedidosWeb = useStore((s) => s.orders.length);
  const f = PERIODOS.find((p) => p[0] === per)[2];
  const desde = f === 1 ? 'desde ayer' : `en ${f} días`;
  const ult = DIAS.slice(-f);
  const sum = (k) => ult.reduce((s, d) => s + d[k], 0);

  const vistas = sum('facebook') + sum('instagram') + sum('tiktok');
  const pubs = useMemo(() => {
    let p = PUBS.filter((x) => filtro === 'todas' || x.red === filtro);
    if (orden === 'vistas') p = [...p].sort((a, b) => b.v - a.v);
    if (orden === 'crecieron') p = [...p].sort((a, b) => b.mas - a.mas);
    return p;
  }, [filtro, orden]);
  const crecieron = [...PUBS].sort((a, b) => b.mas - a.mas).slice(0, 3);
  const gasto30 = DIAS.reduce((s, d) => s + d.gasto, 0);
  const personas = sum('personas');
  const fuentes = [['Facebook', 0.58, '#1877f2'], ['Directo (WhatsApp, escribieron la dirección)', 0.17, '#25d366'], ['TikTok', 0.12, '#111827'], ['Google', 0.08, '#f2b01e'], ['Instagram', 0.05, '#e1306c']];
  const aparatos = [['📱 Celular', 0.78], ['💻 Computadora', 0.18], ['📟 Tablet', 0.04]];
  const actualizar = () => { setCargando(true); setTimeout(() => { setAhora(new Date()); setCargando(false); }, 900); };

  return (
    <div className="mk">
      <section className="mk-head">
        <h1>📣 Redes y campañas</h1>
        <p>Facebook, Instagram, TikTok y la pauta de Meta en un solo lugar. Cada día se guarda una foto para ver cuánto creció cada publicación y cuántos pedidos trajo.</p>
        <div className="mk-row">
          <small>🕑 Actualizado {cargando ? 'ahora mismo…' : `a las ${ahora.toLocaleTimeString('es-CR', { hour: 'numeric', minute: '2-digit' })}`}</small>
          <button className="mk-ghost" onClick={actualizar} disabled={cargando}>{cargando ? 'Actualizando…' : '↻ Actualizar ahora'}</button>
          <a className="mk-ghost" href="#conexiones">🔌 Conexiones</a>
        </div>
      </section>

      <div className="mk-row mk-between">
        <div className="mk-tabs">{PERIODOS.map(([k, l]) => <button key={k} aria-pressed={per === k} onClick={() => setPer(k)}>{l}</button>)}</div>
        <small className="mk-sub">Los números en verde comparan contra la foto de ayer.</small>
      </div>

      <div className="mk-kpis">
        <Kpi ic="👥" l="Seguidores" v="2.534" s={<><b className="up">+{f === 1 ? 14 : f === 7 ? 96 : 388}</b> {desde}</>} />
        <Kpi ic="▶" l="Vistas" v={mil(vistas)} s={<><b className="up">+{mil(Math.round(vistas * 0.06))}</b> {desde}</>} />
        <Kpi ic="♥" l="Interacciones" v={fmt(Math.round(vistas * 0.071))} s={<><b className="up">+{fmt(Math.round(vistas * 0.004))}</b> {desde}</>} />
        <Kpi ic="▦" l="Publicaciones" v="126" s={<><b className="up">+{f === 1 ? 2 : f === 7 ? 6 : 21}</b> nuevas</>} />
        <Kpi ic="💳" l="Gasto en pauta · 30 días" v={col(gasto30)} s={<>2 campañas activas · histórico {col(gasto30 + 41500)}</>} />
      </div>

      <div className="mk-nets">{['facebook', 'instagram', 'tiktok'].map((k) => {
        const x = RED[k];
        const v = sum(k);
        const data = { facebook: ['Vivero Verdely', '2.534', 'Seguidores', 74], instagram: ['@viveroverdely', '612', 'Seguidores', 31], tiktok: ['@viveroverdely', '1.180', 'Seguidores', 21] }[k];
        return (
          <div key={k} className="mk-net" style={{ '--c': x.c }}>
            <div className="mk-nh"><i>{x.ic}</i><div><b>{x.n}</b><small>{data[0]}</small></div>{!con[k] && <span>Sin conectar</span>}</div>
            {con[k] ? (
              <div className="mk-nm">
                <div><small>{data[2]}</small><b>{data[1]}</b><em className="up">+{Math.max(1, Math.round(f * (k === 'facebook' ? 12 : 4)))}</em></div>
                <div><small>Vistas</small><b>{fmt(v)}</b><em className="up">+{fmt(Math.round(v / f * 0.3))}</em></div>
                <div><small>Interacciones</small><b>{fmt(Math.round(v * 0.07))}</b><em className="up">+{Math.round(v * 0.004)}</em></div>
                <div><small>Publicaciones</small><b>{data[3]}</b><em className="up">+{f === 1 ? 1 : Math.round(f / 3)} nuevas</em></div>
              </div>
            ) : <p className="mk-sub">Conéctela abajo en <a href="#conexiones">Conexiones</a> para ver seguidores, vistas y publicaciones.</p>}
          </div>
        );
      })}</div>

      <section className="mk-card">
        <h3>🌐 Gente que entra al sitio</h3>
        <p className="mk-sub">Todas las personas que abren la página de Verdely, vengan de donde vengan, y qué hacen. Se mide en el propio sitio, sin guardar datos personales.</p>
        <div className="mk-kpis sm">
          <Kpi l="Personas" v={fmt(personas)} s={`${fmt(Math.round(personas * 0.82))} por primera vez`} />
          <Kpi l="Páginas vistas" v={fmt(Math.round(personas * 2.6))} s="2,6 por persona" />
          <Kpi l="Abrieron un árbol" v={fmt(Math.round(personas * 0.41))} s="41 % de las personas" />
          <Kpi l="Escribieron al WhatsApp" v={fmt(Math.round(personas * 0.13))} s="13 % · botón «Pedir»" />
          <Kpi l="Enviaron un pedido" v={fmt(Math.round(personas * 0.045) + pedidosWeb)} s={`adelantos de ₡1.000 por árbol`} />
        </div>
        <p className="mk-sub mk-mt">Personas por día, últimos 30 días · el día más alto: {Math.max(...DIAS.map((d) => d.personas))}</p>
        <Bars data={DIAS} k="personas" />
      </section>

      <div className="mk-g3">
        <div className="mk-card mk-top" style={{ '--t': '#1877f2' }}>
          <h3>📍 De dónde llegan</h3>
          {fuentes.map(([n, p, c]) => (
            <div key={n} className="mk-src"><span><i style={{ background: c }} />{n}</span><b>{Math.round(personas * p)}</b><em>{Math.round(p * 100)} %</em>
              <div className="mk-meter"><motion.i style={{ background: c }} initial={{ width: 0 }} animate={{ width: `${p * 100}%` }} /></div></div>
          ))}
          <h3 className="mk-mt">Desde qué aparato</h3>
          {aparatos.map(([n, p]) => <div key={n} className="mk-src"><span>{n}</span><b>{Math.round(personas * p)}</b><em>{Math.round(p * 100)} %</em></div>)}
        </div>
        <div className="mk-card mk-top" style={{ '--t': '#f2b01e' }}>
          <h3>📄 Páginas más vistas</h3>
          <table className="mk-t"><tbody>{PAGINAS.map(([n, v, p]) => <tr key={n}><td>{n}</td><td className="n">{Math.round(v * f / 7) || v}</td><td className="n mk-sub">{Math.round(p * f / 7) || p} pers.</td></tr>)}</tbody></table>
        </div>
        <div className="mk-card mk-top" style={{ '--t': '#2f9e55' }}>
          <h3>🌳 Árboles que más abren</h3>
          <table className="mk-t"><thead><tr><th>Árbol</th><th>Abrieron</th><th>Pedido</th><th>WhatsApp</th></tr></thead>
            <tbody>{ARBOLES_TOP.map(([id, ab, ca, w]) => { const a = A(id); return <tr key={id}><td><span className="mk-tree"><img src={a.foto} alt="" />{a.n}</span></td><td className="n">{Math.round(ab * f / 7) || ab}</td><td className="n">{Math.round(ca * f / 7) || ca}</td><td className="n">{Math.round(w * f / 7) || w}</td></tr>; })}</tbody></table>
        </div>
      </div>

      <section className="mk-card">
        <h3>👆 Dónde dan clic</h3>
        <div className="mk-scroll"><table className="mk-t wide"><thead><tr><th>Botón o enlace</th><th>Página</th><th>Clics</th><th>Personas</th></tr></thead>
          <tbody>{CLICS.map(([b, p, c, pe]) => <tr key={b}><td><b>{b}</b></td><td>{p}</td><td className="n">{Math.round(c * f / 7) || c}</td><td className="n">{Math.round(pe * f / 7) || pe}</td></tr>)}</tbody></table></div>
      </section>

      <section className="mk-card">
        <h3>🧾 Visitas y pedidos por origen</h3>
        <p className="mk-sub">Qué red y qué video trajo a la gente al sitio y quién terminó pidiendo. El pedido se acredita a la última red que trajo a la persona en 30 días.</p>
        <div className="mk-kpis sm three">
          <Kpi l="Visitas desde redes y Google" v={fmt(ORIGENES.reduce((s, o) => s + o[3], 0))} s={`${fmt(ORIGENES.reduce((s, o) => s + o[4], 0))} personas distintas`} />
          <Kpi l="Pedidos iniciados" v={fmt(ORIGENES.reduce((s, o) => s + o[5], 0) + pedidosWeb)} s="carrito enviado por WhatsApp" />
          <Kpi l="Adelantos pagados" v={fmt(ORIGENES.reduce((s, o) => s + o[6], 0))} s={col(ORIGENES.reduce((s, o) => s + o[7], 0)) + ' en árboles'} />
        </div>
        <div className="mk-scroll"><table className="mk-t wide"><thead><tr><th>Origen</th><th>Árbol / video</th><th>Visitas</th><th>Personas</th><th>Pedidos</th><th>Pagados</th><th>Monto</th></tr></thead>
          <tbody>{ORIGENES.map(([o, tag, v, vi, pe, pi, pa, m]) => (
            <tr key={v}><td><b style={{ color: RED[o.toLowerCase()]?.c }}>{o}</b><small className="mk-tag">{tag}</small></td><td><code>{v}</code></td><td className="n">{vi}</td><td className="n">{pe}</td><td className="n">{pi}</td><td className="n">{pa}</td><td className="n">{col(m)}</td></tr>
          ))}</tbody></table></div>
        <p className="mk-sub">«Directo» son pedidos de gente que llegó escribiendo la dirección o desde un WhatsApp sin enlace etiquetado.</p>
      </section>

      <Enlace />

      <div className="mk-g2 wide">
        <div className="mk-card">
          <h3>📈 Vistas nuevas por día</h3>
          <p className="mk-sub">Últimos 30 días, sumando todas las publicaciones de cada red.</p>
          <div className="mk-legend">{['facebook', 'instagram', 'tiktok'].map((k) => <span key={k}><i style={{ background: RED[k].c }} />{RED[k].n}</span>)}</div>
          <Lines data={DIAS} keys={['facebook', 'instagram', 'tiktok']} />
        </div>
        <div className="mk-card">
          <h3>🚀 Lo que más creció</h3>
          <p className="mk-sub">Vistas nuevas desde ayer.</p>
          {crecieron.map((p) => (
            <div key={p.id} className="mk-grow"><img src={p.img} alt="" /><div><b>{p.t.slice(0, 48)}…</b><small>{p.tipo} · {RED[p.red].n} · {fmt(p.v)} vistas</small></div><em className="up">+{fmt(p.mas)}</em></div>
          ))}
        </div>
      </div>

      <section className="mk-card">
        <h3>🎬 Publicaciones</h3>
        <p className="mk-sub">Reels, videos y fotos de las redes. Debajo de cada número, lo que creció desde ayer.</p>
        <div className="mk-row">
          <div className="mk-tabs">{[['todas', 'Todas'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']].map(([k, l]) => <button key={k} aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{l}</button>)}</div>
          <div className="mk-tabs">{[['recientes', 'Recientes'], ['vistas', 'Más vistas'], ['crecieron', 'Más crecieron']].map(([k, l]) => <button key={k} aria-pressed={orden === k} onClick={() => setOrden(k)}>{l}</button>)}</div>
        </div>
        <div className="mk-scroll"><table className="mk-t wide pubs"><thead><tr><th>Publicación</th><th>Vistas</th><th>Alcance</th><th>Me gusta</th><th>Coment.</th><th>Compart.</th><th>Guardados</th></tr></thead>
          <tbody><AnimatePresence initial={false}>{pubs.map((p) => (
            <motion.tr key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <td><div className="mk-pub"><img src={p.img} alt="" /><div><p>{p.t}</p><small><span className="mk-chip" style={{ background: RED[p.red].c }}>{p.tipo}</span>{p.pag && <span className="mk-chip paid">PAGADO {col(p.pag)}</span>} {dia(hace(p.d))} · <a href={CONTACTO.facebook} target="_blank" rel="noreferrer">Ver ↗</a></small></div></div></td>
              <td className="n"><b>{fmt(p.v)}</b><em className="up">+{fmt(p.mas)}</em></td>
              <td className="n">{p.al ? fmt(p.al) : '—'}</td><td className="n">{fmt(p.mg)}</td><td className="n">{fmt(p.co)}</td><td className="n">{fmt(p.cp)}</td><td className="n">{fmt(p.gu)}</td>
            </motion.tr>
          ))}</AnimatePresence></tbody></table></div>
      </section>

      <section className="mk-card">
        <h3>💳 Pauta pagada en Meta</h3>
        <p className="mk-sub">Todo lo que se ha pagado en anuncios de Facebook e Instagram. Solo se lee: desde aquí no se enciende ni se pausa nada.</p>
        <div className="mk-ads"><div><small>Vivero Verdely Ads</small><b>{col(gasto30 + 41500)}</b><span>Gasto histórico · {fmt(76330)} impresiones</span></div></div>
        <p className="mk-sub mk-mt">Gasto por día, últimos 30 días · el día más alto: {col(Math.max(...DIAS.map((d) => d.gasto)))}</p>
        <Bars data={DIAS} k="gasto" color="#e1306c" h={120} money />
        <h3 className="mk-mt">Por campaña</h3>
        <div className="mk-scroll"><table className="mk-t wide"><thead><tr><th>Campaña</th><th>Gasto</th><th>Impresiones</th><th>Alcance</th><th>Clics</th><th>CTR</th><th>Resultados</th><th>Costo / resultado</th></tr></thead>
          <tbody>{CAMPANAS.map((c) => (
            <tr key={c.n}><td><b>{c.n}</b><small className="mk-tag"><span className={`mk-st ${c.st === 'ACTIVA' ? 'on' : ''}`}>{c.st}</span> {c.obj} · {dia(hace(c.ini))} → hoy</small></td>
              <td className="n">{col(c.gasto)}</td><td className="n">{fmt(c.imp)}</td><td className="n">{fmt(c.al)}</td><td className="n">{fmt(c.cl)}</td><td className="n">{((c.cl / c.imp) * 100).toLocaleString('es-CR', { maximumFractionDigits: 2 })} %</td>
              <td className="n">{fmt(c.res)}<small className="mk-tag">{c.rn}</small></td><td className="n">{col(c.gasto / c.res)}</td></tr>
          ))}</tbody></table></div>
        <p className="mk-sub">Por ruta: {RUTAS.map((x) => x.n).join(' · ')}. La campaña de mensajes trae conversaciones directas al WhatsApp del vivero.</p>
      </section>

      <Publicar />

      <section className="mk-card" id="conexiones">
        <h3>🔌 Conexiones</h3>
        <p className="mk-sub">Cuentas de Meta, TikTok, WhatsApp y Google. Las llaves se guardan fuera de la carpeta pública y no se vuelven a mostrar.</p>
        <Conexiones />
      </section>
    </div>
  );
}

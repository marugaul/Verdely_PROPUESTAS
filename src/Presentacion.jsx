import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { HERO, LOGO, FINCA, byId } from './data';
import { Reveal, useTitle, CrvCredit } from './components/shared';
import { useStore, set } from './store';
import './presentacion.css';

// Número de WhatsApp de quien presenta la propuesta (para recibir la elección). Vacío = copiar mensaje.
const WA_PRESENTADOR = '';

const OPS = [
  { n: 1, name: 'Selva', tag: 'Elegante y oscura', bg: '#0b2a1c', acc: '#c8f169', font: '"DM Serif Display", serif', img: FINCA[3], prod: 16,
    f: ['Portada con la finca en movimiento (parallax)', 'Test “¿Qué árbol es para ti?”', 'Catálogo con buscador y fichas', 'Mapa de rutas de entrega'] },
  { n: 2, name: 'Fresca', tag: 'Moderna y luminosa', bg: '#ffffff', acc: '#d4693f', font: '"Plus Jakarta Sans", sans-serif', img: FINCA[11], prod: 14, light: true,
    f: ['Elegir árboles por espacio: maceta, patio o finca', 'Mi lista de pedido con WhatsApp', 'Carrusel de catálogo por categoría', 'Galería de la finca'] },
  { n: 3, name: 'Tropical', tag: 'Alegre y colorida', bg: '#ffd23f', acc: '#e83f6f', font: 'Unbounded, sans-serif', img: FINCA[13], prod: 20, light: true,
    f: ['Portada con frutas flotando', 'Categorías de colores que filtran el catálogo', 'Sección con la finca de fondo', 'Preguntas frecuentes'] },
  { n: 4, name: 'Huerta', tag: 'Premium de finca', bg: '#14402a', acc: '#f7c531', font: 'Fraunces, serif', img: FINCA[0], prod: 1,
    f: ['Finca y montañas del sur a pantalla completa', 'Selector de variedades con foto grande', 'Animación de cómo funciona el injerto', 'Armador de pedido con cantidades'] },
  { n: 5, name: 'Cosecha', tag: 'Llamativa, como los reels', bg: '#0b3b24', acc: '#ffd21f', font: 'Anton, sans-serif', img: FINCA[5], prod: 27,
    f: ['Títulos grandes estilo reels', '“Arma tu combo”: 3 favoritos + 1 exótico', 'Tarjetas que giran', 'Videos de Facebook'] },
];

export default function Presentacion() {
  useTitle('Vivero Verdely · Propuestas de sitio web');
  const fav = useStore((s) => s.favorita);
  const [nota, setNota] = useState('');
  const [copied, setCopied] = useState(false);
  const elegido = OPS.find((o) => o.n === fav);
  const msg = elegido ? `Hola, desde Vivero Verdely escogimos la Opción ${elegido.n} (${elegido.name}) para nuestra página web.${nota ? ' Comentarios: ' + nota : ''}` : '';
  const enviar = async () => {
    if (WA_PRESENTADOR) { window.open(`https://wa.me/${WA_PRESENTADOR}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); return; }
    try { await navigator.clipboard.writeText(msg); setCopied(true); } catch { setCopied(true); }
  };
  return (
    <div className="pres">
      <header className="pr-hero">
        <motion.img className="pr-bg" src={HERO} alt="" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 6, ease: 'easeOut' }} />
        <div className="pr-ov" />
        <div className="wrap pr-hc">
          <motion.img src={LOGO} alt="Vivero Verdely" className="pr-logo" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 14 }} />
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>Propuestas de sitio web para Vivero Verdely</motion.h1>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>Preparamos 5 diseños con sus fotos, su catálogo de 26 frutales injertados y sus rutas de entrega. Entren a cada uno, naveguen como si fueran clientes y marquen su favorito.</motion.p>
          <motion.a href="#opciones" className="pr-btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>Ver las 5 opciones ↓</motion.a>
        </div>
      </header>

      <section className="pr-how"><div className="wrap">
        {[['1', 'Entren a cada opción', 'Todas funcionan: catálogo, pedidos por WhatsApp, mapa de rutas.'], ['2', 'Marquen su favorita', 'Con el botón “Me gusta esta” de la barra de abajo.'], ['3', 'Envíennos su elección', 'Al final de esta página, con sus comentarios.']].map(([n, t, d], i) => (
          <Reveal key={n} delay={i * 0.1} className="pr-step"><em>{n}</em><b>{t}</b><p>{d}</p></Reveal>
        ))}
      </div></section>

      <section id="opciones" className="pr-ops"><div className="wrap">
        {OPS.map((o, i) => (
          <Reveal key={o.n} delay={0.05} className={`pr-op ${i % 2 ? 'rev' : ''}`}>
            <Link to={`/opcion-${o.n}`} className="pr-prev" style={{ background: o.bg }} aria-label={`Ver opción ${o.n}`}>
              <img className="pr-pimg" src={o.img} alt="" loading="lazy" />
              <div className="pr-pmock" style={{ background: o.bg, color: o.light ? '#132218' : '#fff' }}>
                <span className="pr-pbar"><i /><i /><i /></span>
                <b style={{ fontFamily: o.font, color: o.acc }}>Frutales injertados</b>
                <span className="pr-pbtn" style={{ background: o.acc }} />
                <img src={byId(o.prod).foto} alt="" />
              </div>
              <span className="pr-pgo">Abrir opción {o.n} →</span>
            </Link>
            <div className="pr-info">
              <span className="pr-num" style={{ background: o.acc, color: o.light ? '#132218' : o.bg }}>Opción {o.n}</span>
              <h2 style={{ fontFamily: o.font }}>{o.name}</h2>
              <p className="pr-tag">{o.tag}</p>
              <ul>{o.f.map((x) => <li key={x}>{x}</li>)}</ul>
              <div className="pr-act">
                <Link to={`/opcion-${o.n}`} className="pr-btn dark">Ver opción {o.n}</Link>
                <button className={`pr-fav ${fav === o.n ? 'on' : ''}`} onClick={() => set(() => ({ favorita: fav === o.n ? null : o.n }))}>{fav === o.n ? '★ Nuestra favorita' : '☆ Me gusta esta'}</button>
              </div>
            </div>
          </Reveal>
        ))}
      </div></section>

      <section className="pr-admin"><div className="wrap pr-ag">
        <div>
          <span className="pr-num" style={{ background: '#f7c531', color: '#0d2b1c' }}>Incluido en todas</span>
          <h2>Panel administrativo</h2>
          <p>Un panel privado para Verdely: estadísticas de visitas y clics a WhatsApp, pedidos que llegan desde la web, catálogo (mostrar u ocultar árboles) y conexión con sus redes sociales.</p>
          <p className="pr-cred">Entrada con correo de administrador y código de un solo uso.</p>
          <Link to="/admin" className="pr-btn">Entrar al panel →</Link>
        </div>
        <Link to="/admin" className="pr-amock" aria-label="Entrar al panel administrativo">
          <div className="pr-aside"><img src={LOGO} alt="" /><i /><i /><i /><i /></div>
          <div className="pr-amain">
            <div className="pr-kpis">{['Visitas', 'WhatsApp', 'Pedidos', 'Seguidores'].map((k) => <span key={k}><small>{k}</small><b /></span>)}</div>
            <svg viewBox="0 0 300 90" preserveAspectRatio="none"><path d="M0 70 C40 60 60 30 100 40 S160 70 200 30 S260 20 300 10 V90 H0Z" fill="#c8f16955" /><path d="M0 70 C40 60 60 30 100 40 S160 70 200 30 S260 20 300 10" fill="none" stroke="#2f9e55" strokeWidth="3" /></svg>
          </div>
        </Link>
      </div></section>

      <section className="pr-pick"><div className="wrap">
        <h2>Su elección</h2>
        {elegido ? (
          <motion.div className="pr-chosen" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <p>Marcaron como favorita la <b>Opción {elegido.n} · {elegido.name}</b>.</p>
            <label>Comentarios o cambios que les gustaría (opcional)<textarea id="pr-nota" rows="3" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej.: nos gusta esta, pero con los colores de la opción 3" /></label>
            <button className="pr-btn" onClick={enviar}>{WA_PRESENTADOR ? 'Enviar elección por WhatsApp' : 'Copiar mensaje con nuestra elección'}</button>
            {copied && <p className="pr-ok">Mensaje copiado. Péguenlo en WhatsApp y envíenlo a quien les presentó la propuesta:<br /><q>{msg}</q></p>}
          </motion.div>
        ) : (
          <p className="pr-none">Todavía no han marcado una favorita. Entren a las opciones y usen “Me gusta esta”.</p>
        )}
      </div></section>

      <footer className="pr-f"><div className="wrap"><img src={LOGO} alt="" width="40" height="40" /><span>Vivero Verdely · Frutales injertados · Buenos Aires de Puntarenas, Costa Rica</span><CrvCredit /></div></footer>
    </div>
  );
}

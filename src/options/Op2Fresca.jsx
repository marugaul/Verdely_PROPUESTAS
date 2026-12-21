import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, FINCA, PZ, CATS, byId } from '../data';
import { Reveal, Logo, Catalog, CartButton, RoutesMap, Faq, ContactCards, WaFab, ProposalBar, ProductModal, useTitle, CrvCredit } from '../components/shared';
import { addToCart, useStore } from '../store';
import './op2.css';

const ESP = [
  { k: 'maceta', n: 'Maceta grande', ic: '🪴', t: 'Árboles de porte bajo que dan fruta en terrazas y patios pequeños.', ids: [25, 14, 29, 17, 21, 28], img: FINCA[11] },
  { k: 'patio', n: 'Patio de la casa', ic: '🏡', t: 'Para tener fruta fresca todo el año a pocos pasos de la cocina.', ids: [16, 20, 14, 1, 21, 15], img: FINCA[13] },
  { k: 'finca', n: 'Finca o lote', ic: '🌄', t: 'Árboles productivos para cosechar en cantidad o vender.', ids: [16, 26, 1, 2, 4, 27], img: FINCA[3] },
];

export default function Op2() {
  useTitle('Vivero Verdely · Opción 2 Fresca');
  const [esp, setEsp] = useState('patio');
  const [open, setOpen] = useState(null);
  const cart = useStore((s) => s.cart);
  const e = ESP.find((x) => x.k === esp);
  return (
    <div className="theme op2">
      <header className="o2-h"><div className="wrap o2-nav">
        <Logo size={40} />
        <nav className="o2-links"><a href="#espacios">Por espacio</a><a href="#catalogo">Catálogo</a><a href="#entregas">Entregas</a><a href="#finca">La finca</a><a href="#contacto">Contacto</a></nav>
        <CartButton label="Mi lista" />
      </div></header>

      <section className="o2-hero"><div className="wrap o2-hg">
        <div>
          <Reveal><span className="o2-eye">Vivero en la Zona Sur</span></Reveal>
          <Reveal delay={0.1} as="h1">Tu propio árbol de fruta, <span>injertado</span> y listo para sembrar.</Reveal>
          <Reveal delay={0.2} as="p">Cultivamos 26 variedades de frutales en nuestra finca de Tres Ríos de Volcán, Buenos Aires y los llevamos por encargo al GAM, al Caribe y a la zona sur.</Reveal>
          <Reveal delay={0.3} className="o2-cta"><a className="btn" href="#espacios">Elegir por espacio</a><a className="btn ghost" href="#catalogo">Ver catálogo</a></Reveal>
          <Reveal delay={0.4} className="o2-stats"><div><b>26</b><span>variedades</span></div><div><b>3</b><span>rutas al mes</span></div><div><b>₡1.000</b><span>aparta tu árbol</span></div></Reveal>
        </div>
        <div className="o2-stage">
          <motion.img className="o2-main" src={FINCA[3]} alt="Vivero Verdely" initial={{ clipPath: 'inset(0 0 100% 0 round 32px)' }} animate={{ clipPath: 'inset(0 0 0% 0 round 32px)' }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} />
          {[16, 14, 27].map((id, i) => {
            const a = byId(id);
            return (
              <motion.button key={id} className={`o2-float f${i}`} onClick={() => setOpen(a)} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: [0, -8, 0] }}
                transition={{ opacity: { delay: 0.8 + i * 0.2 }, y: { delay: 0.8 + i * 0.2, duration: 4, repeat: Infinity, ease: 'easeInOut' } }}>
                <img src={a.foto} alt="" /><span><b>{a.n}</b><small>Injertado</small></span>
              </motion.button>
            );
          })}
        </div>
      </div></section>

      <section id="espacios" className="o2-esp"><div className="wrap">
        <Reveal><span className="o2-eye">Elige por espacio</span></Reveal>
        <Reveal as="h2">¿Dónde lo vas a sembrar?</Reveal>
        <div className="o2-tabs" role="tablist">
          {ESP.map((x) => (
            <button key={x.k} role="tab" aria-selected={esp === x.k} onClick={() => setEsp(x.k)}>
              {esp === x.k && <motion.span layoutId="o2tab" className="o2-tabbg" />}<span className="o2-tl">{x.ic} {x.n}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={esp} className="o2-eg" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="o2-ei"><img src={e.img} alt="" /><div><h3>{e.ic} {e.n}</h3><p>{e.t}</p></div></div>
            <div className="o2-el">
              {e.ids.map(byId).map((a, i) => (
                <motion.div key={a.id} className="o2-it" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                  <button className="o2-itb" onClick={() => setOpen(a)}><img src={a.foto} alt="" /><span><b>{a.n}</b><small>{CATS.find((c) => c.k === a.cat).n}</small></span></button>
                  <button className={`o2-add ${cart[a.id] ? 'on' : ''}`} onClick={() => addToCart(a.id, cart[a.id] ? -cart[a.id] : 1)} aria-label={(cart[a.id] ? 'Quitar ' : 'Agregar ') + a.n}>{cart[a.id] ? '✓' : '+'}</button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div></section>

      <section id="catalogo"><div className="wrap">
        <Reveal><span className="o2-eye">Catálogo</span></Reveal>
        <Reveal as="h2">Todas nuestras variedades</Reveal>
        <Catalog variant="rail" />
      </div></section>

      <section className="o2-graft"><div className="wrap o2-gg">
        <div>
          <Reveal><span className="o2-eye">¿Por qué injertado?</span></Reveal>
          <Reveal as="h2">La fruta buena, desde el primer día</Reveal>
          <Reveal as="p" className="muted">Un injerto une la yema de un árbol productor de calidad con una raíz fuerte. Así tu árbol conserva la variedad.</Reveal>
        </div>
        <div className="o2-steps">
          {[['Produce antes', 'Suele dar fruta bastante antes que un árbol de semilla.'], ['Fruta igual a la madre', 'Mismo tamaño, sabor y calidad de la variedad.'], ['Más manejable', 'Forma más fácil de podar y de cosechar.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1} className="o2-step"><em>0{i + 1}</em><b>{t}</b><p>{d}</p></Reveal>
          ))}
        </div>
      </div></section>

      <section id="entregas" className="o2-rt"><div className="wrap">
        <Reveal><span className="o2-eye">Entregas</span></Reveal>
        <Reveal as="h2">Salimos de Buenos Aires cada mes</Reveal>
        <RoutesMap land="#f3e6d8" sea="#fbf6f0" ink="#1b211c" />
      </div></section>

      <section id="finca" className="o2-fin"><div className="wrap">
        <div className="o2-fh">
          <div><Reveal><span className="o2-eye">La finca</span></Reveal><Reveal as="h2">Así crecen nuestros árboles</Reveal></div>
          <div className="o2-pz">{PZ.slice(0, 2).map((f) => <div key={f.b}><b>{f.b}</b><span>{f.t}</span></div>)}</div>
        </div>
        <div className="o2-gal">
          {FINCA.slice(0, 8).map((s, i) => <Reveal key={s} delay={(i % 4) * 0.08} className={`o2-g g${i}`}><img src={s} alt="Finca Verdely" loading="lazy" /></Reveal>)}
        </div>
      </div></section>

      <section className="o2-faq"><div className="wrap o2-fg"><div><Reveal as="h2">Preguntas frecuentes</Reveal></div><Faq /></div></section>

      <section id="contacto" className="o2-ct"><div className="wrap">
        <Reveal as="h2">¿Buscas un árbol en especial?</Reveal>
        <p className="lead">Escríbenos y te ayudamos a escoger los frutales ideales para tu espacio.</p>
        <ContactCards />
      </div></section>
      <footer className="o2-f"><div className="wrap"><Logo size={34} /><span>© {new Date().getFullYear()} Vivero Verdely · Frutales injertados · Buenos Aires de Puntarenas</span><CrvCredit /></div></footer>

      <ProductModal a={open} onClose={() => setOpen(null)} />
      <WaFab />
      <ProposalBar n={2} name="Fresca" />
    </div>
  );
}

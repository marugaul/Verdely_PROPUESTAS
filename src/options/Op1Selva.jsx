import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, FINCA, HERO, PZ, byId } from '../data';
import { Reveal, Parallax, Logo, Catalog, CartButton, RoutesMap, Faq, ContactCards, WaFab, ProductModal, useTitle, CrvCredit } from '../components/shared';
import O1Pedido from './O1Pedido';
import O1Nosotros from './O1Nosotros';
import Ico from './O1Icons';
import { useContent } from '../content';
import './op1.css';

const QS = [
  { k: 'esp', q: '¿Dónde lo vas a sembrar?', o: [['maceta', 'En maceta grande', 'Terraza o patio pequeño', 'maceta'], ['patio', 'En el patio de la casa', 'Espacio de tierra mediano', 'patio'], ['finca', 'En finca o lote', 'Mucho espacio', 'finca']] },
  { k: 'gusto', q: '¿Qué frutas te gustan más?', o: [['citricos', 'Cítricos', 'Limones, naranjas, mandarinas', 'citricos'], ['tropicales', 'Tropicales', 'Mamón chino, mango, carambola', 'tropicales'], ['exoticos', 'Algo exótico', 'Mangostán, jabuticaba, limón caviar', 'exoticos']] },
  { k: 'uso', q: '¿Para qué lo quieres?', o: [['jugo', 'Jugos y refrescos', 'Fruta para la casa', 'jugo'], ['cosecha', 'Cosechar y compartir', 'Mucha producción', 'cosecha'], ['regalo', 'Regalar', 'Un árbol especial', 'regalo']] },
];
const pick = (a) => {
  const pool = ARBOLES.filter((x) => (a.gusto === 'exoticos' ? x.exo : x.cat === a.gusto || (a.gusto === 'tropicales' && x.cat === 'aguacates')));
  const small = { maceta: [25, 14, 29, 22, 17, 28, 21, 20], patio: [14, 20, 16, 21, 4, 1, 27, 28], finca: [16, 26, 1, 2, 4, 11, 27, 23] }[a.esp];
  return [...pool].sort((x, y) => (small.indexOf(y.id) > -1) - (small.indexOf(x.id) > -1) || (y.top ? 1 : 0) - (x.top ? 1 : 0)).slice(0, 3);
};

export default function Op1() {
  useTitle('Vivero Verdely · Frutales injertados');
  const content = useContent();
  const banner = content.banner.length ? content.banner : ARBOLES.map((a) => a.n);
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState({});
  const [open, setOpen] = useState(null);
  const [lb, setLb] = useState(null);
  const res = step >= QS.length ? pick(ans) : null;
  const fan = [16, 27, 1].map(byId);
  return (
    <div className="theme op1">
      <header className="o1-h">
        <div className="wrap o1-nav">
          <Logo size={42} />
          <nav className="o1-links"><a href="#nosotros">Quiénes somos</a><a href="#test">Árbol ideal</a><a href="#catalogo">Catálogo</a><a href="#entregas">Entregas</a><a href="#pedido">Hacer pedido</a><a href="#contacto">Contacto</a></nav>
          <CartButton />
        </div>
      </header>

      <Parallax src={HERO} className="o1-hero" overlay="linear-gradient(100deg,#071a10f2 0%,#0b2a1cc0 45%,#0b2a1c40 100%)">
        <div className="wrap o1-hg">
          <div>
            <Reveal><span className="o1-k">Productores en la Zona Sur</span></Reveal>
            <Reveal delay={0.1} as="h1">Frutales injertados que <em>dan cosecha</em></Reveal>
            <Reveal delay={0.2} as="p">Árboles de excelentes variedades genéticas, cultivados en nuestra finca de Tres Ríos de Volcán, Buenos Aires y llevados por encargo hasta tu zona.</Reveal>
            <Reveal delay={0.3} className="o1-cta"><a className="btn" href="#test">Encuentra tu árbol ideal →</a><a className="btn ghost" href="#catalogo">Ver 26 variedades</a></Reveal>
          </div>
          <div className="o1-fan" aria-hidden="true">
            {fan.map((a, i) => (
              <motion.img key={a.id} src={a.foto} alt="" initial={{ opacity: 0, y: 60, rotate: 0 }} animate={{ opacity: 1, y: 0, rotate: (i - 1) * 9 }}
                transition={{ delay: 0.4 + i * 0.15, type: 'spring', damping: 16 }} whileHover={{ scale: 1.06, rotate: 0, zIndex: 5 }} style={{ x: (i - 1) * 120 }} />
            ))}
          </div>
        </div>
      </Parallax>

      <div className="o1-mq" aria-hidden="true"><div>{[...banner, ...banner].map((t, i) => <span key={i}>{t} ✦</span>)}</div></div>

      <O1Nosotros />

      <section id="test" className="o1-quiz"><div className="wrap">
        <Reveal><span className="o1-k">Test de 30 segundos</span></Reveal>
        <Reveal as="h2">¿Qué árbol es <em>para ti</em>?</Reveal>
        <div className="o1-qg">
          <div className="o1-qc">
            <div className="o1-qbar"><motion.i animate={{ width: `${(Math.min(step, 3) / 3) * 100}%` }} /></div>
            <AnimatePresence mode="wait">
              {!res ? (
                <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
                  <small>Pregunta {step + 1} de 3</small>
                  <h3>{QS[step].q}</h3>
                  <div className="o1-opts">
                    {QS[step].o.map(([ic, t, d, v]) => (
                      <motion.button key={v} whileHover={{ x: 6 }} whileTap={{ scale: 0.98 }} onClick={() => { setAns({ ...ans, [QS[step].k]: v }); setStep(step + 1); }}>
                        <span className="ic"><Ico n={ic} size={26} /></span><span><b>{t}</b><small>{d}</small></span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="r" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <small>¡Listo!</small><h3>Estos árboles son para ti</h3>
                  <p className="muted">Toca uno para ver detalles y agregarlo a tu pedido.</p>
                  <button className="btn" onClick={() => { setStep(0); setAns({}); }}>Repetir test</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="o1-res">
            {res ? res.map((a, i) => (
              <motion.button key={a.id} onClick={() => setOpen(a)} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12 }} whileHover={{ y: -6 }}>
                <img src={a.foto} alt={a.n} /><b>{a.n}</b>
              </motion.button>
            )) : <div className="o1-empty">Tus recomendaciones aparecerán aquí, con fotos de los árboles de nuestro vivero.</div>}
          </div>
        </div>
      </div></section>

      <section id="catalogo" className="o1-cat"><div className="wrap">
        <Reveal><span className="o1-k">Catálogo</span></Reveal>
        <Reveal as="h2">26 variedades <em>injertadas</em></Reveal>
        <Reveal as="p" className="muted lead">Toca cualquier árbol para verlo en grande, agregarlo a tu pedido o preguntarnos por WhatsApp.</Reveal>
        <Catalog />
      </div></section>

      <section id="tierra" className="o1-pz">
        <div className="wrap o1-pzg">
          <div>
            <Reveal><span className="o1-k">Nuestra tierra</span></Reveal>
            <Reveal as="h2">Crecen entre <em>montañas</em></Reveal>
            <Reveal as="p" className="lead">Nuestra finca está en Tres Ríos de Volcán, Buenos Aires de Puntarenas, en la Zona Sur. Días cálidos, noches frescas y lluvias generosas hacen que cada injerto salga fuerte del vivero.</Reveal>
            <div className="o1-facts">{PZ.map((f, i) => <Reveal key={f.b} delay={i * 0.08} className="o1-fact"><b>{f.b}</b><span>{f.t}</span></Reveal>)}</div>
          </div>
          <div className="o1-col">
            {[FINCA[2], FINCA[10], FINCA[6], FINCA[12]].map((s, i) => (
              <Reveal key={s} delay={i * 0.1} as="button" onClick={() => setLb(s)} className="o1-ph"><img src={s} alt="Vivero Verdely" loading="lazy" /></Reveal>
            ))}
          </div>
        </div>
        <svg className="o1-mt" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150L120 100 220 130 340 60 450 100 560 20 650 70 760 40 880 110 1000 80 1200 130V220H0z" fill="#123a2a" /><path d="M560 20l-18 28 11-3 7 10 8-13 11 8z" fill="#e8f3e6" /><path d="M0 190L160 150 320 175 500 140 700 170 880 145 1040 175 1200 160V220H0z" fill="#0b2a1c" /></svg>
      </section>

      <section id="entregas" className="o1-rt"><div className="wrap">
        <Reveal><span className="o1-k">Entregas</span></Reveal>
        <Reveal as="h2">Llevamos tus árboles por <em>todo el país</em></Reveal>
        <RoutesMap land="#1f5a40" sea="#123a2a" ink="#e9f3ec" />
      </div></section>

      <O1Pedido />

      <section className="o1-faq"><div className="wrap o1-fg">
        <div><Reveal as="h2">Preguntas <em>frecuentes</em></Reveal><p className="muted">¿Otra duda? Escríbenos al WhatsApp 7064 3193.</p></div>
        <Faq />
      </div></section>

      <section id="contacto" className="o1-ct"><div className="wrap">
        <Reveal as="h2">Hablemos de tus <em>frutales</em></Reveal>
        <ContactCards />
      </div></section>

      <footer className="o1-f"><div className="wrap"><Logo size={36} /><span>© {new Date().getFullYear()} Vivero Verdely · Buenos Aires de Puntarenas, Costa Rica</span><a className="o1-adm" href="#/admin"><Ico n="candado" size={18} />Panel administrativo</a></div><div className="wrap o1-credit"><CrvCredit tone="dark" /></div></footer>

      <ProductModal a={open} onClose={() => setOpen(null)} />
      <AnimatePresence>{lb && <motion.div className="modal-bg" onClick={() => setLb(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.img src={lb} alt="Finca Verdely" style={{ maxHeight: '88vh', borderRadius: 18 }} initial={{ scale: 0.9 }} animate={{ scale: 1 }} /></motion.div>}</AnimatePresence>
      <WaFab />
    </div>
  );
}

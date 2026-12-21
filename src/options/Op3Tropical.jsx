import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CATS, ARBOLES, FINCA, HERO, PZ, byId } from '../data';
import { Reveal, Parallax, Logo, Catalog, CartButton, RoutesMap, Faq, ContactCards, WaFab, ProposalBar, useTitle, CrvCredit } from '../components/shared';
import './op3.css';

const BUB = [[16, 6, 8, 190], [20, 58, 2, 150], [27, 70, 50, 170], [14, 18, 56, 140], [1, 42, 34, 130], [28, 4, 34, 110]];

export default function Op3() {
  useTitle('Vivero Verdely · Opción 3 Tropical');
  const [cat, setCat] = useState('todas');
  const rail = useRef(null);
  const go = (d) => rail.current?.scrollBy({ left: d * 340, behavior: 'smooth' });
  const pick = (k) => { setCat(k); document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <div className="theme op3">
      <header className="o3-h"><div className="wrap o3-nav">
        <Logo size={40} />
        <nav className="o3-links"><a href="#plantas">Frutales</a><a href="#galeria">Galería</a><a href="#entregas">Entregas</a><a href="#preguntas">Preguntas</a></nav>
        <CartButton />
      </div></header>

      <section className="o3-hero"><div className="wrap o3-hg">
        <div>
          <Reveal as="h1">Llena tu patio de fruta y color</Reveal>
          <Reveal delay={0.1} as="p">Mamón chino, mangostán, limones, naranjas, aguacates y más: 26 frutales injertados desde la Zona Sur, listos para sembrar.</Reveal>
          <Reveal delay={0.2} className="o3-cta"><a className="btn" href="#plantas">Conoce los frutales</a><a className="btn g" href="#contacto">Pide por WhatsApp</a></Reveal>
        </div>
        <div className="o3-bub" aria-hidden="true">
          {BUB.map(([id, x, y, s], i) => (
            <motion.img key={id} src={byId(id).foto} alt="" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s }}
              initial={{ scale: 0 }} animate={{ scale: 1, y: [0, -12, 0] }}
              transition={{ scale: { delay: 0.2 + i * 0.1, type: 'spring' }, y: { duration: 3 + i * 0.4, repeat: Infinity, ease: 'easeInOut' } }}
              whileHover={{ scale: 1.12 }} />
          ))}
        </div>
      </div></section>

      <section id="plantas"><div className="wrap">
        <Reveal as="h2">Encuentra tu frutal</Reveal>
        <p className="lead">Toca una categoría para ver sus árboles.</p>
        <div className="o3-cats">
          {CATS.map((c, i) => (
            <Reveal key={c.k} delay={i * 0.06} as="button" className="o3-c" style={{ background: c.c }} onClick={() => pick(c.k)}>
              <img src={ARBOLES.find((a) => a.cat === c.k).foto} alt="" />
              <span><b>{c.n}</b><small>{ARBOLES.filter((a) => a.cat === c.k).length} variedades →</small></span>
            </Reveal>
          ))}
        </div>
      </div></section>

      <section id="catalogo" style={{ paddingTop: 0 }}><div className="wrap"><Catalog initialCat={cat} /></div></section>

      <Parallax src={HERO} className="o3-why" overlay="linear-gradient(#1b5e3add,#1b5e3aee)" strength={80}>
        <div className="wrap">
          <Reveal as="h2">¿Por qué Verdely?</Reveal>
          <div className="o3-nums">
            {[['Injertados', 'Conservan la variedad del árbol madre y producen antes.'], ['Finca propia', 'Cultivados por nosotros en Tres Ríos de Volcán, Buenos Aires.'], ['Hasta tu zona', 'Rutas mensuales al GAM, Caribe y zona sur.']].map(([b, t], i) => (
              <Reveal key={b} delay={i * 0.1}><b>{b}</b><p>{t}</p></Reveal>
            ))}
          </div>
          <div className="o3-pz">{PZ.map((f) => <span key={f.b}><b>{f.b}</b> {f.t}</span>)}</div>
        </div>
      </Parallax>

      <section id="galeria"><div className="wrap">
        <div className="o3-gh"><Reveal as="h2">Galería de la finca</Reveal>
          <div className="o3-arr"><button onClick={() => go(-1)} aria-label="Anterior">←</button><button onClick={() => go(1)} aria-label="Siguiente">→</button></div></div>
        <div className="o3-rail" ref={rail} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); }}>
          {FINCA.map((s, i) => <motion.div key={s} className="o3-slide" whileHover={{ rotate: i % 2 ? 1.5 : -1.5 }}><img src={s} alt="Finca Verdely" loading="lazy" /></motion.div>)}
        </div>
      </div></section>

      <section id="entregas" className="o3-rt"><div className="wrap"><Reveal as="h2">Rutas de entrega</Reveal><RoutesMap land="#ffe07a" sea="#fff6d6" ink="#1d1a12" /></div></section>

      <section id="preguntas"><div className="wrap o3-fg"><Reveal as="h2">Preguntas frecuentes</Reveal><Faq /></div></section>

      <section id="contacto" className="o3-ct"><div className="wrap">
        <Reveal as="h2">Te esperamos en el vivero</Reveal>
        <p className="lead">Escríbenos y te atendemos al momento.</p>
        <ContactCards />
      </div></section>
      <footer className="o3-f"><div className="wrap"><Logo size={34} /><span>© {new Date().getFullYear()} Vivero Verdely · Buenos Aires de Puntarenas</span><CrvCredit /></div></footer>
      <WaFab />
      <ProposalBar n={3} name="Tropical" />
    </div>
  );
}

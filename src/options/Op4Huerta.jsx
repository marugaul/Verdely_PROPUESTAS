import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, CATS, FINCA, HERO, PZ, RUTAS, wa } from '../data';
import { Reveal, Parallax, Logo, CartButton, RoutesMap, Faq, ContactCards, WaFab, ProposalBar, useTitle, CrvCredit } from '../components/shared';
import { addToCart, useStore, saveOrder } from '../store';
import './op4.css';

export default function Op4() {
  useTitle('Vivero Verdely · Opción 4 Huerta');
  const [cat, setCat] = useState('tropicales');
  const [sel, setSel] = useState(16);
  const [oc, setOc] = useState('todas');
  const [nombre, setNombre] = useState('');
  const [ruta, setRuta] = useState('caribe');
  const [done, setDone] = useState(false);
  const cart = useStore((s) => s.cart);
  const a = ARBOLES.find((x) => x.id === sel);
  const list = ARBOLES.filter((x) => x.cat === cat);
  const items = ARBOLES.filter((x) => cart[x.id]);
  const n = items.reduce((s, x) => s + cart[x.id], 0);
  const r = RUTAS.find((x) => x.k === ruta);
  const msg = `Hola Vivero Verdely, soy ${nombre || '…'}. Quiero encargar: ${items.map((x) => cart[x.id] + ' ' + x.n).join(', ')}. Ruta: ${r.n}.`;
  return (
    <div className="theme op4">
      <header className="o4-h"><div className="wrap o4-nav">
        <Logo size={42} />
        <nav className="o4-links"><a href="#variedades">Variedades</a><a href="#injerto">Injerto</a><a href="#entregas">Entregas</a><a href="#pedido">Hacer pedido</a></nav>
        <CartButton />
      </div></header>

      <Parallax src={HERO} className="o4-hero" overlay="linear-gradient(180deg,#0d2b1c99 0%,#0d2b1c22 40%,#0d2b1cdd 80%,#0d2b1c 100%)">
        <svg className="o4-mt" viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 220L130 160 230 190 360 110 470 150 600 60 700 120 820 90 940 160 1060 120 1200 170V300H0z" fill="#0d2b1c" opacity=".55" /><path d="M600 60l-22 32 13-4 9 12 9-15 13 9z" fill="#fff" opacity=".75" /><path d="M0 260L170 210 330 240 520 190 700 230 880 200 1050 240 1200 220V300H0z" fill="#0d2b1c" /></svg>
        <div className="wrap o4-hg">
          <div>
            <Reveal><span className="o4-eye">Productores en la Zona Sur</span></Reveal>
            <Reveal delay={0.1} as="h1">Frutales injertados que <em>dan cosecha</em></Reveal>
            <Reveal delay={0.2} as="p">Producimos árboles frutales con excelentes variedades genéticas en nuestra finca de Tres Ríos de Volcán, Buenos Aires.</Reveal>
            <Reveal delay={0.3} className="o4-cta"><a className="btn" href="#variedades">Ver variedades</a><a className="btn ghost" href="#pedido">Armar mi pedido</a></Reveal>
          </div>
          <Reveal delay={0.4} className="o4-next">
            <small>Entregas mensuales por ruta</small><b>¿Llegamos a tu zona?</b>
            <ul>{RUTAS.map((x) => <li key={x.k}><i style={{ background: x.c }} /><span><strong>{x.n}:</strong> {x.d}</span></li>)}</ul>
          </Reveal>
        </div>
      </Parallax>

      <div className="o4-stats"><div className="wrap">
        {[['26', 'variedades injertadas'], ['3 rutas', 'GAM, Caribe y zona sur'], ['₡1.000', 'de adelanto aparta tu árbol'], ['2,5 mil', 'seguidores en Facebook']].map(([b, s]) => <div key={b}><b>{b}</b><span>{s}</span></div>)}
      </div></div>

      <section id="variedades"><div className="wrap">
        <Reveal><span className="o4-eye">Variedades</span></Reveal>
        <Reveal as="h2">Escoge tu próximo árbol</Reveal>
        <div className="chips o4-cats">{CATS.map((c) => <button key={c.k} className="chip" aria-pressed={cat === c.k} onClick={() => { setCat(c.k); setSel(ARBOLES.find((x) => x.cat === c.k).id); }}>{c.n}</button>)}</div>
        <div className="o4-thumbs">{list.map((x) => (
          <button key={x.id} aria-pressed={sel === x.id} onClick={() => setSel(x.id)}><img src={x.foto} alt="" /><span>{x.n}</span></button>
        ))}</div>
        <div className="o4-vg">
          <AnimatePresence mode="wait">
            <motion.img key={a.id} src={a.foto} alt={a.n} className="o4-vimg" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} />
          </AnimatePresence>
          <motion.div key={'c' + a.id} className="o4-vc" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <span className="o4-eye">Árbol injertado</span>
            <h3>{a.n}</h3>
            <p>{a.d}</p>
            <div className="o4-vb">
              <button className="btn" onClick={() => addToCart(a.id, 1)}>Agregar al pedido {cart[a.id] ? `(${cart[a.id]})` : ''}</button>
              <a className="btn ghost" href={wa(`Hola Vivero Verdely, me interesa el árbol de ${a.n} injertado.`)} target="_blank" rel="noopener">Preguntar</a>
            </div>
          </motion.div>
        </div>
      </div></section>

      <section id="injerto" className="o4-gr"><div className="wrap o4-gg">
        <div>
          <Reveal><span className="o4-eye">¿Por qué injertado?</span></Reveal>
          <Reveal as="h2">La variedad buena, desde el primer día</Reveal>
          {[['Produce antes', 'Suele dar fruta bastante antes que un árbol sembrado de semilla.'], ['Fruta igual a la madre', 'Mantiene tamaño, sabor y calidad de la variedad seleccionada.'], ['Más manejable', 'Crece con una forma más fácil de podar y de cosechar.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1} className="o4-why"><i>{i + 1}</i><p><b>{t}</b><span>{d}</span></p></Reveal>
          ))}
        </div>
        <svg className="o4-svg" viewBox="-70 0 540 420" aria-label="Animación de un injerto">
          <ellipse cx="200" cy="400" rx="150" ry="14" fill="#0d2b1c" />
          <path d="M90 330h220l-22 70H112z" fill="#1e1e1e" /><rect x="84" y="318" width="232" height="20" rx="6" fill="#2b2b2b" />
          <path d="M200 330V170" stroke="#8a5a36" strokeWidth="16" strokeLinecap="round" />
          <motion.g initial={{ x: -120, y: -40, opacity: 0 }} whileInView={{ x: 0, y: 0, opacity: 1 }} viewport={{ once: false }} transition={{ duration: 1.2 }}>
            <path d="M200 170V70" stroke="#5a8f3a" strokeWidth="12" strokeLinecap="round" /><rect x="186" y="160" width="28" height="26" rx="4" fill="#f7c531" />
          </motion.g>
          <motion.g style={{ originX: '200px', originY: '110px' }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: false }} transition={{ delay: 1.2, duration: 0.8 }}>
            <path d="M200 110c-50-10-70-50-60-80 40 6 60 40 60 80z" fill="#3c9a4f" /><path d="M200 90c50-14 76-50 66-84-42 8-66 44-66 84z" fill="#5fbf6c" /><circle cx="232" cy="122" r="12" fill="#d8343f" /><circle cx="246" cy="132" r="10" fill="#e3505a" />
          </motion.g>
          <text x="120" y="250" fill="#c3d8c8" fontSize="15" textAnchor="end">Patrón (raíz fuerte)</text>
          <text x="270" y="178" fill="#f7c531" fontSize="15">Unión del injerto</text>
          <text x="280" y="60" fill="#c3d8c8" fontSize="15">Variedad productora</text>
        </svg>
      </div></section>

      <section id="entregas"><div className="wrap">
        <Reveal><span className="o4-eye">Entregas</span></Reveal>
        <Reveal as="h2">Llevamos tus árboles por todo el país</Reveal>
        <RoutesMap />
        <div className="o4-steps">
          {[['Escoge tus árboles', 'Mira las variedades o pregúntanos.'], ['Escríbenos', 'Pedidos al WhatsApp 7064 3193.'], ['Aparta con ₡1.000', 'Adelanto por cada árbol.'], ['Recíbelo en la ruta', 'O retíralo en el vivero.']].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="o4-st"><em>{i + 1}</em><b>{t}</b><p>{d}</p></Reveal>
          ))}
        </div>
      </div></section>

      <section className="o4-pz">
        <div className="wrap o4-pzg">
          <div>
            <Reveal><span className="o4-eye">Nuestra tierra</span></Reveal>
            <Reveal as="h2">Cultivados entre las montañas del sur</Reveal>
            <div className="o4-pzf">{PZ.map((f) => <div key={f.b}><b>{f.b}</b><span>{f.t}</span></div>)}</div>
          </div>
          <div className="o4-gal">{[FINCA[0], FINCA[4], FINCA[8], FINCA[9]].map((s) => <img key={s} src={s} alt="Finca Verdely" loading="lazy" />)}</div>
        </div>
      </section>

      <section id="pedido" className="o4-or"><div className="wrap">
        <Reveal><span className="o4-eye">Hacer pedido</span></Reveal>
        <Reveal as="h2">Arma tu pedido en un minuto</Reveal>
        <div className="o4-og">
          <div className="o4-ob">
            <div className="chips">{[{ k: 'todas', n: 'Todos' }, ...CATS].map((c) => <button key={c.k} className="chip" aria-pressed={oc === c.k} onClick={() => setOc(c.k)}>{c.n}</button>)}</div>
            {ARBOLES.filter((x) => oc === 'todas' || x.cat === oc).map((x) => (
              <div className="o4-oi" key={x.id}>
                <img src={x.foto} alt="" /><b>{x.n}</b>
                <div className="qty"><button onClick={() => addToCart(x.id, -1)} aria-label={'Quitar ' + x.n}>−</button><output>{cart[x.id] || 0}</output><button onClick={() => addToCart(x.id, 1)} aria-label={'Agregar ' + x.n}>+</button></div>
              </div>
            ))}
          </div>
          <div className="o4-sum">
            <h3>Tu pedido</h3>
            <ul>{items.length ? items.map((x) => <li key={x.id}>{cart[x.id]} × {x.n}</li>) : <li>Todavía no has escogido árboles.</li>}</ul>
            {!!n && <p className="o4-tot">{n} árbol{n > 1 ? 'es' : ''} · adelanto ₡{(n * 1000).toLocaleString('es-CR')}</p>}
            <label>Tu nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></label>
            <label>Ruta<select value={ruta} onChange={(e) => setRuta(e.target.value)}>{RUTAS.map((x) => <option key={x.k} value={x.k}>Ruta {x.n}: {x.d}</option>)}</select></label>
            <a className="btn wide" aria-disabled={!n} href={n ? wa(msg) : undefined} target="_blank" rel="noopener"
              onClick={() => { if (n) { saveOrder({ nombre: nombre || 'Cliente web', ruta: r.n, items: items.map((x) => ({ id: x.id, n: x.n, q: cart[x.id] })), total: n }); setDone(true); } }}>
              {n ? 'Enviar pedido por WhatsApp' : 'Agrega árboles para continuar'}</a>
            {done && <p className="o4-ok">¡Listo! Tu pedido quedó registrado y aparece en el panel administrativo.</p>}
          </div>
        </div>
      </div></section>

      <section className="o4-faq"><div className="wrap o4-fg"><Reveal as="h2">Preguntas frecuentes</Reveal><Faq /></div></section>
      <section id="contacto" style={{ paddingTop: 0 }}><div className="wrap"><Reveal as="h2">Hablemos de tus frutales</Reveal><ContactCards /></div></section>
      <footer className="o4-f"><div className="wrap"><Logo size={34} /><span>© {new Date().getFullYear()} Vivero Verdely · Frutales injertados · Buenos Aires de Puntarenas</span><CrvCredit /></div></footer>
      <WaFab />
      <ProposalBar n={4} name="Huerta" />
    </div>
  );
}

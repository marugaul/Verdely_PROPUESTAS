import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ARBOLES, FINCA, HERO, PZ, RUTAS, CONTACTO, wa } from '../data';
import { Reveal, Parallax, Logo, CartButton, Faq, ContactCards, WaFab, ProposalBar, useTitle, CrvCredit } from '../components/shared';
import { saveOrder } from '../store';
import './op5.css';

const SPOT = [16, 27, 26, 1, 28, 20].map((id) => ARBOLES.find((a) => a.id === id));
const FAV = ARBOLES.filter((a) => !a.exo);
const EXO = ARBOLES.filter((a) => a.exo);
const REELS = ['Entregas en Limón', 'Mamón chino', 'Curridabat y Caribe', 'Top 3 frutales más vendidos', 'Cosecha en el vivero', 'Ruta del mes'];

export default function Op5() {
  useTitle('Vivero Verdely · Opción 5 Cosecha');
  const [si, setSi] = useState(0);
  const [fav, setFav] = useState([]);
  const [exo, setExo] = useState(null);
  const [flip, setFlip] = useState(null);
  const [toast, setToast] = useState('');
  useEffect(() => { const t = setInterval(() => setSi((i) => (i + 1) % SPOT.length), 3500); return () => clearInterval(t); }, []);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2000); return () => clearTimeout(t); } }, [toast]);
  const s = SPOT[si];
  const n = fav.length + (exo ? 1 : 0);
  const tog = (id) => setFav((f) => (f.includes(id) ? f.filter((x) => x !== id) : f.length < 3 ? [...f, id] : (setToast('Ya escogiste 3 favoritos'), f)));
  const by = (id) => ARBOLES.find((a) => a.id === id);
  const msg = n === 4 ? `Hola Vivero Verdely, quiero el combo de 4 árboles: ${fav.map((id) => by(id).n).join(', ')} + ${by(exo).n} (exótico). ¿Cuándo es la próxima entrega en mi zona?` : '';
  return (
    <div className="theme op5">
      <header className="o5-h"><div className="wrap o5-nav">
        <Logo size={40} />
        <nav className="o5-links"><a href="#combo">Combo</a><a href="#frutales">Frutales</a><a href="#entregas">Entregas</a><a href="#videos">Videos</a><a href="#preguntas">Preguntas</a></nav>
        <CartButton />
      </div></header>

      <section className="o5-hero">
        <img className="o5-bg" src={HERO} alt="" aria-hidden="true" />
        <div className="wrap o5-hg">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}><small>Productores de</small>frutales injertados</motion.h1>
            <Reveal delay={0.2} as="p">Desde nuestra finca en Tres Ríos de Volcán, Buenos Aires, árboles de excelentes variedades genéticas listos para sembrar. Encárgalos y te los llevamos.</Reveal>
            <Reveal delay={0.3} className="o5-cta"><a className="btn" href="#combo">Armar mi combo</a><a className="btn wa" href={wa('Hola Vivero Verdely, quiero información.')} target="_blank" rel="noopener">WhatsApp {CONTACTO.whatsappTxt}</a></Reveal>
          </div>
          <div className="o5-spot">
            <motion.div className="o5-disc" animate={{ backgroundColor: si % 2 ? '#e2283a' : '#ffd21f', rotate: si * 30 }} transition={{ duration: 0.8 }} />
            <AnimatePresence mode="wait">
              <motion.img key={s.id} src={s.foto} alt={s.n} className="o5-card" initial={{ opacity: 0, rotate: 8, y: 30 }} animate={{ opacity: 1, rotate: -3, y: 0 }} exit={{ opacity: 0, rotate: -12, y: -20 }} transition={{ duration: 0.5 }} />
            </AnimatePresence>
            <motion.div key={'l' + s.id} className="o5-lab" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{s.n}</motion.div>
            <div className="o5-dots">{SPOT.map((x, i) => <button key={x.id} aria-label={x.n} aria-pressed={i === si} onClick={() => setSi(i)} />)}</div>
          </div>
        </div>
      </section>
      <div className="o5-tick" aria-hidden="true"><div>{[...ARBOLES, ...ARBOLES].map((a, i) => <span key={i}>{a.n} ★</span>)}</div></div>

      <section id="combo" className="o5-combo"><div className="wrap">
        <Reveal as="h2">Arma tu combo</Reveal>
        <p className="lead">Escoge 3 de tus favoritos y 1 exótico. Te preparamos el mensaje para encargarlo por WhatsApp.</p>
        <div className="o5-cg">
          <div>
            <h3>3 favoritos <span>{fav.length} de 3</span></h3>
            <div className="o5-opts">{FAV.map((a) => (
              <motion.button key={a.id} whileTap={{ scale: 0.95 }} className={fav.length >= 3 && !fav.includes(a.id) ? 'dis' : ''} aria-pressed={fav.includes(a.id)} onClick={() => tog(a.id)}>
                <img src={a.foto} alt="" /><b>{a.n}</b>
              </motion.button>
            ))}</div>
            <h3>1 exótico <span>{exo ? 1 : 0} de 1</span></h3>
            <div className="o5-opts">{EXO.map((a) => (
              <motion.button key={a.id} whileTap={{ scale: 0.95 }} aria-pressed={exo === a.id} onClick={() => setExo(exo === a.id ? null : a.id)}><img src={a.foto} alt="" /><b>{a.n}</b></motion.button>
            ))}</div>
          </div>
          <div className="o5-box">
            <h3>Tu combo</h3>
            <div className="o5-price">4 árboles</div>
            <div className="o5-slots">
              {[0, 1, 2, 3].map((i) => {
                const id = i < 3 ? fav[i] : exo;
                return (
                  <div key={i} className={`o5-slot ${id ? 'f' : ''} ${i === 3 ? 'x' : ''}`}>
                    <AnimatePresence>{id ? <motion.img key={id} src={by(id).foto} alt={by(id).n} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} /> : <span>{i === 3 ? 'Exótico' : 'Favorito ' + (i + 1)}</span>}</AnimatePresence>
                  </div>
                );
              })}
            </div>
            <div className="o5-bar"><motion.i animate={{ width: `${(n / 4) * 100}%` }} /></div>
            <a className="btn wide" aria-disabled={n < 4} href={n === 4 ? wa(msg) : undefined} target="_blank" rel="noopener"
              onClick={() => n === 4 && saveOrder({ nombre: 'Combo web', ruta: 'Por confirmar', items: [...fav, exo].map((id) => ({ id, n: by(id).n, q: 1 })), total: 4 })}>
              {n === 4 ? 'Encargar combo por WhatsApp' : `Te faltan ${4 - n} árbol${4 - n > 1 ? 'es' : ''}`}</a>
            <p className="small">Precio del combo según la promoción vigente; se confirma por WhatsApp.</p>
          </div>
        </div>
      </div></section>

      <section id="frutales" className="o5-top"><div className="wrap">
        <Reveal as="h2">Los más pedidos</Reveal>
        <p className="lead">Toca una tarjeta para darle vuelta.</p>
        <div className="o5-flips">
          {ARBOLES.filter((a) => a.top).concat(ARBOLES.filter((a) => !a.top).slice(0, 1)).map((a) => (
            <button key={a.id} className="o5-flip" onClick={() => setFlip(flip === a.id ? null : a.id)} aria-pressed={flip === a.id}>
              <motion.div className="o5-in" animate={{ rotateY: flip === a.id ? 180 : 0 }} transition={{ duration: 0.6 }}>
                <div className="o5-fa"><img src={a.foto} alt={a.n} /><h3>{a.n}</h3></div>
                <div className="o5-ba"><h3>{a.n}</h3><p>{a.d}</p><span>Árbol injertado →</span></div>
              </motion.div>
            </button>
          ))}
        </div>
      </div></section>

      <section id="entregas"><div className="wrap">
        <Reveal as="h2">Rutas de entrega</Reveal>
        <p className="lead">Salimos de Buenos Aires una vez al mes por ruta. Pedidos por encargo, con ₡1.000 de adelanto por árbol.</p>
        <div className="o5-rts">{RUTAS.map((r, i) => (
          <Reveal key={r.k} delay={i * 0.1} className="o5-rt" style={{ '--c': r.c }}>
            <div className="o5-rh"><h3>Ruta {r.n}</h3></div>
            <ul>{r.stops.map((s) => <li key={s[0]}>{s[0]}</li>)}</ul>
            <a className="btn" href={wa(`Hola Vivero Verdely, ¿cuándo es la próxima entrega de la ruta ${r.n}?`)} target="_blank" rel="noopener">Próxima fecha</a>
          </Reveal>
        ))}</div>
      </div></section>

      <Parallax src={FINCA[3]} className="o5-pz" overlay="linear-gradient(#0b3b24cc,#0b3b24ee)" strength={100}>
        <div className="wrap o5-pzg">
          <div><Reveal as="h2">Hechos en el sur</Reveal><p className="lead">Nuestros árboles crecen en Tres Ríos de Volcán, Buenos Aires de Puntarenas.</p></div>
          <div className="o5-big">{PZ.map((f) => <div key={f.b}><b>{f.b}</b><span>{f.t}</span></div>)}</div>
        </div>
      </Parallax>

      <section id="videos"><div className="wrap">
        <Reveal as="h2">Míranos en acción</Reveal>
        <p className="lead">Entregas, cosechas y el día a día del vivero en nuestros reels de Facebook.</p>
        <div className="o5-reels">{REELS.map((t, i) => (
          <motion.a key={t} href={CONTACTO.reels} target="_blank" rel="noopener" className="o5-reel" whileHover={{ y: -8, rotate: -1 }}>
            <img src={FINCA[(i * 2 + 1) % FINCA.length]} alt="" loading="lazy" /><b>{t}</b><span><i>▶</i>Ver en Facebook</span>
          </motion.a>
        ))}</div>
      </div></section>

      <section id="preguntas" className="o5-faq"><div className="wrap o5-fg"><Reveal as="h2">Preguntas frecuentes</Reveal><Faq /></div></section>
      <section className="o5-ct"><div className="wrap"><Reveal as="h2">¿Listo para sembrar?</Reveal><ContactCards /></div></section>
      <footer className="o5-f"><div className="wrap"><Logo size={34} /><span>© {new Date().getFullYear()} Vivero Verdely · Buenos Aires de Puntarenas</span><CrvCredit /></div></footer>
      <AnimatePresence>{toast && <motion.div className="o5-toast" initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }}>{toast}</motion.div>}</AnimatePresence>
      <WaFab />
      <ProposalBar n={5} name="Cosecha" />
    </div>
  );
}

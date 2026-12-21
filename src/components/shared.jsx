import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { ARBOLES, CATS, CONTACTO, FAQ, wa, byId, LOGO, img } from '../data';
import { useRutas, useHidden, useAdelanto, colones, entrega, entregaTxt } from '../content';
import { trackTree } from '../track';
import { useStore, addToCart, clearCart, saveOrder, set } from '../store';

/* ---------- Animación al aparecer ---------- */
export function Reveal({ children, delay = 0, y = 28, as = 'div', ...p }) {
  const M = motion[as];
  return (
    <M initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }} {...p}>
      {children}
    </M>
  );
}

/* ---------- Fondo con parallax ---------- */
export function Parallax({ src, strength = 120, className = '', children, overlay }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [0, strength]);
  return (
    <div ref={ref} className={`plx ${className}`}>
      <motion.img src={src} alt="Finca de Vivero Verdely en Tres Ríos de Volcán, Buenos Aires" style={{ y, scale: 1.15 }} />
      {overlay && <div className="plx-ov" style={{ background: overlay }} />}
      <div className="plx-c">{children}</div>
    </div>
  );
}

export function Logo({ size = 44, text = true }) {
  return (
    <span className="logo">
      <img src={LOGO} width={size} height={size} alt="Vivero Verdely" />
      {text && <span>Vivero <b>Verdely</b></span>}
    </span>
  );
}

/* ---------- Catálogo ---------- */
export function Catalog({ variant = 'grid', initialCat = 'todas', showSearch = true, limit }) {
  const hidden = useHidden();
  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  useEffect(() => setCat(initialCat), [initialCat]);
  const list = useMemo(() => ARBOLES.filter((a) => !hidden.includes(a.id) && (cat === 'todas' || a.cat === cat) &&
    (!q || (a.n + ' ' + a.d).toLowerCase().includes(q.toLowerCase()))), [cat, q, hidden]);
  const shown = limit ? list.slice(0, limit) : list;
  return (
    <div className={`cat cat-v-${variant}`}>
      <div className="cat-tools">
        {showSearch && (
          <label className="cat-search">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="9" r="6" /><path d="M14 14l4 4" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: limón, mamón, aguacate…" aria-label="Buscar árboles" />
          </label>
        )}
        <div className="chips">
          {[{ k: 'todas', n: 'Todos' }, ...CATS].map((c) => (
            <button key={c.k} className="chip" aria-pressed={cat === c.k} onClick={() => setCat(c.k)}>{c.n}</button>
          ))}
        </div>
      </div>
      <motion.div layout className="cat-grid">
        <AnimatePresence mode="popLayout">
          {shown.map((a) => (
            <motion.button layout key={a.id} className="pcard" onClick={() => setOpen(a)}
              initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }}
              whileHover={{ y: -6 }} transition={{ duration: 0.3 }}>
              <span className="pimg"><img src={a.foto} alt={a.n + ' injertado'} loading="lazy" />{a.exo && <em>Exótico</em>}{a.top && !a.exo && <em>Más pedido</em>}</span>
              <span className="pname">{a.n}</span>
              <span className="pcat">{CATS.find((c) => c.k === a.cat).n} · injertado</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && <p className="muted">No encontramos ese árbol. Escríbenos, quizá lo tenemos.</p>}
      <ProductModal a={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export function ProductModal({ a, onClose }) {
  const qty = useStore((s) => (a ? s.cart[a.id] || 0 : 0));
  const adel = useAdelanto();
  useEffect(() => { if (a) trackTree(a.n); }, [a]);
  useEffect(() => {
    if (!a) return;
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [a, onClose]);
  return (
    <AnimatePresence>
      {a && (
        <motion.div className="modal-bg" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="modal" role="dialog" aria-modal="true" aria-label={a.n} onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, scale: 0.96 }}>
            <button className="x" onClick={onClose} aria-label="Cerrar">✕</button>
            <img src={a.foto} alt={a.n} />
            <div className="modal-b">
              <small>{CATS.find((c) => c.k === a.cat).n} · árbol injertado</small>
              <h3>{a.n}</h3>
              <p>{a.d}</p>
              <p className="muted">Precio y disponibilidad según la próxima entrega. Se aparta con {colones(adel(a.id))} de adelanto.</p>
              <div className="row">
                <div className="qty">
                  <button onClick={() => addToCart(a.id, -1)} aria-label="Quitar uno">−</button>
                  <output>{qty}</output>
                  <button onClick={() => addToCart(a.id, 1)} aria-label="Agregar uno">+</button>
                </div>
                <a className="btn" href={wa(`Hola Vivero Verdely, me interesa el árbol de ${a.n} injertado. ¿Tienen para la próxima entrega?`)} target="_blank" rel="noopener">Preguntar por WhatsApp</a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Carrito / pedido ---------- */
export function CartButton({ label = 'Mi pedido' }) {
  const n = useStore((s) => Object.values(s.cart).reduce((a, b) => a + b, 0));
  const [open, setOpen] = useState(false);
  return (
    <>
      <motion.button className="cartbtn" onClick={() => setOpen(true)} key={n} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.35 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" /></svg>
        <span className="cb-l">{label}</span><b>{n}</b>
      </motion.button>
      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function CartDrawer({ open, onClose }) {
  const cart = useStore((s) => s.cart);
  const RUTAS = useRutas();
  const [nombre, setNombre] = useState('');
  const [ruta, setRuta] = useState('');
  const [sent, setSent] = useState(false);
  const items = Object.entries(cart).map(([id, q]) => ({ a: byId(id), q })).filter((x) => x.a);
  const adel = useAdelanto();
  const total = items.reduce((s, x) => s + x.q, 0);
  const adelanto = items.reduce((s, x) => s + x.q * adel(x.a.id), 0);
  const r = ruta === 'vivero' ? { n: 'Retiro en el vivero', d: '' } : RUTAS.find((x) => x.k === ruta) || RUTAS[0] || { n: 'Retiro en el vivero', d: '' };
  const msg = `Hola Vivero Verdely, soy ${nombre || '…'}. Quiero encargar: ${items.map((x) => `${x.q} ${x.a.n}`).join(', ')}. Ruta: ${r.n}${r.d ? ' (' + r.d + ')' : ''}. Adelanto: ${colones(adelanto)}.`;
  const send = () => {
    saveOrder({ nombre: nombre || 'Cliente web', ruta: r.n, items: items.map((x) => ({ id: x.a.id, n: x.a.n, q: x.q, a: adel(x.a.id) })), total });
    setSent(true);
  };
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="drawer" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} aria-label="Mi pedido">
            <div className="dh"><h3>Mi pedido</h3><button className="x" onClick={onClose} aria-label="Cerrar">✕</button></div>
            <div className="db">
              {!items.length && <p className="muted">Todavía no has agregado árboles. Toca un árbol del catálogo y usa el botón +.</p>}
              {items.map(({ a, q }) => (
                <div className="ditem" key={a.id}>
                  <img src={a.foto} alt="" />
                  <b>{a.n}</b>
                  <div className="qty sm">
                    <button onClick={() => addToCart(a.id, -1)} aria-label={'Quitar ' + a.n}>−</button><output>{q}</output>
                    <button onClick={() => addToCart(a.id, 1)} aria-label={'Agregar ' + a.n}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {!!items.length && (
              <div className="df">
                <div className="dsum"><span>{total} árbol{total > 1 ? 'es' : ''}</span><b>Adelanto {colones(adelanto)}</b></div>
                <label>Tu nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" /></label>
                <label>Entrega<select value={ruta === 'vivero' ? 'vivero' : r.k} onChange={(e) => setRuta(e.target.value)}>
                  {RUTAS.map((x) => <option key={x.k} value={x.k}>Ruta {x.n}: {x.d}{entregaTxt(x) ? ` · próxima: ${entregaTxt(x)}` : ''}</option>)}
                  <option value="vivero">Retiro en el vivero</option>
                </select></label>
                {sent ? (
                  <div className="ok">¡Pedido registrado! También aparece en el panel administrativo. <a className="btn" href={wa(msg)} target="_blank" rel="noopener">Abrir WhatsApp</a>
                    <button className="link" onClick={() => { clearCart(); setSent(false); onClose(); }}>Vaciar y cerrar</button></div>
                ) : (
                  <a className="btn wide" href={wa(msg)} target="_blank" rel="noopener" onClick={send}>Enviar pedido por WhatsApp</a>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------- Mapa de rutas ---------- */
const CR = [[-85.7, 11.2], [-85.2, 11.05], [-84.9, 11.0], [-84.4, 10.95], [-83.9, 10.75], [-83.65, 10.93], [-83.4, 10.4], [-83.0, 10.0], [-82.6, 9.6], [-82.9, 9.45], [-82.95, 9.1], [-82.85, 8.6], [-82.85, 8.3], [-82.9, 8.05], [-83.1, 8.45], [-83.3, 8.4], [-83.55, 8.45], [-83.7, 8.6], [-83.65, 8.9], [-83.9, 9.2], [-84.2, 9.4], [-84.6, 9.62], [-84.85, 9.95], [-85.1, 9.78], [-85.25, 9.6], [-85.65, 9.9], [-85.85, 10.3], [-85.75, 10.8], [-85.7, 11.2]];
const pj = ([x, y]) => [+((x + 86) * 160).toFixed(1), +((11.35 - y) * 150).toFixed(1)];
const PZ_ = [-83.45, 9.22];
export function RoutesMap({ land = '#cfe2c9', sea = '#e6efe3', ink = '#132218', compact }) {
  const RUTAS = useRutas();
  const [sel, setRk] = useState('caribe');
  const rk = RUTAS.some((r) => r.k === sel) ? sel : RUTAS[0]?.k;
  const [px, py] = pj(PZ_);
  return (
    <div className={`routes ${compact ? 'compact' : ''}`}>
      <div className="map" style={{ background: sea }}>
        <svg viewBox="0 0 600 500" role="img" aria-label="Mapa de Costa Rica con las rutas de entrega de Vivero Verdely">
          <path d={'M' + CR.map(pj).join('L') + 'Z'} fill={land} stroke="#0002" strokeWidth="2" />
          {RUTAS.map((r) => {
            const on = r.k === rk;
            const pts = [PZ_, ...r.stops.map((s) => [s[1], s[2]])].map(pj);
            return (
              <g key={r.k} onClick={() => setRk(r.k)} style={{ cursor: 'pointer' }}>
                <motion.path d={'M' + pts.join('L')} fill="none" stroke={r.c} strokeWidth={on ? 5 : 3} strokeLinecap="round" strokeLinejoin="round"
                  initial={false} animate={{ pathLength: on ? [0, 1] : 1, opacity: on ? 1 : 0.35 }} transition={{ duration: on ? 1.2 : 0.3 }} strokeDasharray={on ? '0' : '6 8'} />
                {r.stops.map((s, j) => {
                  const [sx, sy] = pj([s[1], s[2]]);
                  return (
                    <g key={s[0]}>
                      <circle cx={sx} cy={sy} r={on ? 8 : 5} fill={r.c} stroke="#fff" strokeWidth="2" opacity={on ? 1 : 0.5} />
                      {on && <text x={sx + 12} y={sy + (j % 2 ? 18 : -6)} fontSize="15" fontWeight="700" fill={ink} paintOrder="stroke" stroke={sea} strokeWidth="4">{s[0]}</text>}
                    </g>
                  );
                })}
              </g>
            );
          })}
          <circle cx={px} cy={py} r="14" fill="#f7c531" opacity=".35"><animate attributeName="r" values="12;24;12" dur="2.4s" repeatCount="indefinite" /></circle>
          <circle cx={px} cy={py} r="9" fill={ink} stroke="#f7c531" strokeWidth="3" />
          <text x={px - 14} y={py + 30} textAnchor="end" fontSize="16" fontWeight="800" fill={ink}>Vivero Verdely · Buenos Aires</text>
          <text x="40" y="470" fontSize="14" fill={ink} opacity=".6">Océano Pacífico</text>
          <text x="470" y="120" fontSize="14" fill={ink} opacity=".6">Mar Caribe</text>
        </svg>
      </div>
      <div className="rtabs">
        {RUTAS.map((r) => (
          <button key={r.k} className="rt" aria-pressed={r.k === rk} style={{ '--c': r.c }} onClick={() => setRk(r.k)}>
            <i /><span><b>Ruta {r.n}{entrega(r)?.pronto && <em className="rt-p">Muy pronto</em>}</b><span>{r.d}</span><Entrega r={r} /></span>
          </button>
        ))}
        <p className="muted small">Entregas mensuales por encargo. ¿Tu zona no aparece? Escríbenos, o retira en el vivero.</p>
      </div>
    </div>
  );
}

/* ---------- Preguntas frecuentes ---------- */
export function Faq() {
  const [o, setO] = useState(0);
  return (
    <div className="faq">
      {FAQ.map(([q, a], i) => (
        <div key={q} className={`fq ${o === i ? 'on' : ''}`}>
          <button onClick={() => setO(o === i ? -1 : i)} aria-expanded={o === i}>{q}<span>+</span></button>
          <AnimatePresence initial={false}>
            {o === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>{a}</motion.p>}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

/* ---------- Contacto ---------- */
export function ContactCards() {
  const c = CONTACTO;
  return (
    <div className="ccards">
      <a href={wa('Hola Vivero Verdely, quiero información de sus árboles frutales.')} target="_blank" rel="noopener"><small>WhatsApp (pedidos)</small><b>{c.whatsappTxt}</b></a>
      <a href={'tel:' + c.telefono}><small>Teléfono</small><b>{c.telefonoTxt}</b></a>
      <a href={'mailto:' + c.correo}><small>Correo</small><b>{c.correo}</b></a>
      <a href={c.facebook} target="_blank" rel="noopener"><small>Facebook</small><b>Vivero Verdely</b></a>
    </div>
  );
}

export function WaFab() {
  return (
    <motion.a className="wafab" href={wa('Hola Vivero Verdely, quiero información.')} target="_blank" rel="noopener" aria-label="WhatsApp"
      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: 'spring' }} whileHover={{ scale: 1.1 }}>
      <svg width="30" height="30" viewBox="0 0 32 32" fill="#fff"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.4 14.6 14.6 0 0 0 5.6 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.2-.3-.3-.7-.5z" /></svg>
    </motion.a>
  );
}

/* ---------- Barra de propuesta (para que el cliente navegue y escoja) ---------- */
export function ProposalBar({ n, name }) {
  const fav = useStore((s) => s.favorita);
  const [min, setMin] = useState(false);
  return (
    <motion.div className={`pbar ${min ? 'min' : ''}`} initial={{ y: 100 }} animate={{ y: 0 }} transition={{ delay: 0.6, type: 'spring', damping: 22 }}>
      <Link to="/" className="pb-back" aria-label="Volver a las propuestas">← Propuestas</Link>
      {!min && <>
        <span className="pb-t">Opción {n} · <b>{name}</b></span>
        <nav className="pb-n" aria-label="Otras opciones">
          {[1, 2, 3, 4, 5].map((i) => <Link key={i} to={`/opcion-${i}`} aria-current={i === n ? 'page' : undefined}>{i}</Link>)}
        </nav>
        <button className={`pb-fav ${fav === n ? 'on' : ''}`} onClick={() => set(() => ({ favorita: fav === n ? null : n }))}>{fav === n ? '★ Nuestra favorita' : '☆ Me gusta esta'}</button>
      </>}
      <button className="pb-min" onClick={() => setMin(!min)} aria-label={min ? 'Mostrar barra' : 'Ocultar barra'}>{min ? '‹' : '›'}</button>
    </motion.div>
  );
}

export function useTitle(t) { useEffect(() => { document.title = t; window.scrollTo(0, 0); }, [t]); }

export function CrvCredit({ className = '', tone = 'light' }) {
  const dark = tone === 'dark';
  return (
    <a className={`crv ${dark ? 'crv-d' : ''} ${className}`} href="https://www.crv-soft.com/" target="_blank" rel="noopener" aria-label="Diseñado y desarrollado por CRV Soft">
      <span>Diseñado y desarrollado por</span>
      <img src={img(dark ? 'crv-soft-light.svg' : 'crv-soft.svg')} alt="CRV Soft" width="80" height="34" />
    </a>
  );
}

/** Próxima entrega de una ruta: fecha con calendario, horario y nota que pone Verdely en el panel. */
function Entrega({ r }) {
  const e = entrega(r);
  if (!e?.dia && !r.fecha) return null;
  return (
    <span className="rt-e">
      {e?.dia && <em className={`rt-f ${e.cuando}`}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        {e.cuando === 'hoy' ? 'Hoy' : e.cuando === 'manana' ? 'Mañana' : e.dia}{e.horas && <small> · {e.horas}</small>}
      </em>}
      {r.fecha && <small className="rt-n">{r.fecha}</small>}
    </span>
  );
}

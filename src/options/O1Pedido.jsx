import { useState } from 'react';
import { ARBOLES, CATS, wa } from '../data';
import { useRutas, useHidden, useAdelanto, colones, entregaTxt } from '../content';
import { Reveal } from '../components/shared';
import { addToCart, useStore, saveOrder } from '../store';

/* "Arma tu pedido en un minuto" (tomado de la opción 4), con el estilo de la Selva. */
export default function O1Pedido() {
  const [oc, setOc] = useState('todas');
  const [nombre, setNombre] = useState('');
  const RUTAS = useRutas();
  const [ruta, setRuta] = useState('');
  const [done, setDone] = useState(false);
  const cart = useStore((s) => s.cart);
  const hidden = useHidden();
  const items = ARBOLES.filter((x) => cart[x.id]);
  const n = items.reduce((s, x) => s + cart[x.id], 0);
  const adel = useAdelanto();
  const adelanto = items.reduce((s, x) => s + cart[x.id] * adel(x.id), 0);
  const r = RUTAS.find((x) => x.k === ruta) || RUTAS[0] || { n: 'Retiro en el vivero', k: '' };
  const msg = `Hola Vivero Verdely, soy ${nombre || '…'}. Quiero encargar: ${items.map((x) => cart[x.id] + ' ' + x.n).join(', ')}. Ruta: ${r.n}. Adelanto: ${colones(adelanto)}.`;
  return (
    <section id="pedido" className="o1-or"><div className="wrap">
      <Reveal><span className="o1-k">Hacer pedido</span></Reveal>
      <Reveal as="h2">Arma tu pedido <em>en un minuto</em></Reveal>
      <Reveal as="p" className="muted lead">Escoge cuántos árboles quieres de cada variedad, elige tu ruta y nos llega por WhatsApp. Se aparta con un pequeño adelanto por árbol.</Reveal>
      <div className="o1-og">
        <div className="o1-ob">
          <div className="chips">{[{ k: 'todas', n: 'Todos' }, ...CATS].map((c) => <button key={c.k} className="chip" aria-pressed={oc === c.k} onClick={() => setOc(c.k)}>{c.n}</button>)}</div>
          <div className="o1-ol">
            {ARBOLES.filter((x) => !hidden.includes(x.id) && (oc === 'todas' || x.cat === oc)).map((x) => (
              <div className={`o1-oi ${cart[x.id] ? 'on' : ''}`} key={x.id}>
                <img src={x.foto} alt="" loading="lazy" /><b>{x.n}{x.exo && <small>Exótico</small>}</b>
                <div className="qty sm"><button onClick={() => addToCart(x.id, -1)} aria-label={'Quitar ' + x.n}>−</button><output>{cart[x.id] || 0}</output><button onClick={() => addToCart(x.id, 1)} aria-label={'Agregar ' + x.n}>+</button></div>
              </div>
            ))}
          </div>
        </div>
        <div className="o1-sum">
          <h3>Tu pedido</h3>
          <ul>{items.length ? items.map((x) => <li key={x.id}><span>{x.n}</span><b>× {cart[x.id]}</b></li>) : <li className="muted">Todavía no has escogido árboles.</li>}</ul>
          {!!n && <p className="o1-tot">{n} árbol{n > 1 ? 'es' : ''} · adelanto {colones(adelanto)}</p>}
          <label>Tu nombre<input value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" placeholder="¿Cómo te llamas?" /></label>
          <label>Ruta<select value={r.k} onChange={(e) => setRuta(e.target.value)}>{RUTAS.map((x) => <option key={x.k} value={x.k}>Ruta {x.n}: {x.d}{entregaTxt(x) ? ` · próxima: ${entregaTxt(x)}` : ''}</option>)}</select></label>
          <a className="btn wide" aria-disabled={!n} href={n ? wa(msg) : undefined} target="_blank" rel="noopener"
            onClick={() => { if (n) { saveOrder({ nombre: nombre || 'Cliente web', ruta: r.n, items: items.map((x) => ({ id: x.id, n: x.n, q: cart[x.id], a: adel(x.id) })), total: n }); setDone(true); } }}>
            {n ? 'Enviar pedido por WhatsApp' : 'Agrega árboles para continuar'}</a>
          {done && <p className="o1-ok">¡Listo! Tu pedido quedó registrado y aparece en el panel administrativo.</p>}
        </div>
      </div>
    </div></section>
  );
}

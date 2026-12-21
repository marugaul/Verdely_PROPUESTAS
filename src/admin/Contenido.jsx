import { useState } from 'react';
import { ARBOLES } from '../data';
import { useContent, saveContent, isServer, DEF, entrega, entregaTxt } from '../content';

const hoy = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);

/* Panel → "Rutas y banner": Verdely cambia las rutas de entrega y los textos que pasan en el banner. */
export default function Contenido() {
  const c = useContent();
  const [rutas, setRutas] = useState(() => c.rutas.map((r) => ({ ...r })));
  const [banner, setBanner] = useState(() => [...c.banner]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const touch = () => setMsg(null);
  const setR = (i, k, v) => { setRutas(rutas.map((r, j) => (j === i ? { ...r, [k]: v } : r))); touch(); };
  const move = (arr, set, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set(a); touch(); };
  const save = async () => {
    if (!rutas.some((r) => r.activa)) return setMsg({ bad: true, t: 'Deja al menos una ruta activa.' });
    const malo = rutas.find((r) => r.hi && r.hf && r.hf <= r.hi);
    if (malo) return setMsg({ bad: true, t: `Ruta ${malo.n}: la hora final debe ser después de la inicial.` });
    setBusy(true); const r = await saveContent({ rutas, banner }); setBusy(false);
    setMsg(r.ok ? { bad: false, t: isServer() ? 'Guardado. Ya se ve en el sitio.' : 'Guardado en este navegador (demostración). En viveroverdely.com se publica para todos.' } : { bad: true, t: r.error });
  };

  return (
    <div className="ad-cont">
      <div className="ad-card">
        <div className="ad-ch"><h3>Rutas de entrega</h3><span>Aparecen en el mapa de entregas, en “Arma tu pedido” y en el carrito.</span></div>
        <div className="ad-rl">
          {rutas.map((r, i) => (
            <div className={`ad-ri ${r.activa ? '' : 'off'}`} key={r.k}>
              <input type="color" value={r.c} onChange={(e) => setR(i, 'c', e.target.value)} aria-label="Color de la ruta" />
              <label>Nombre<input value={r.n} onChange={(e) => setR(i, 'n', e.target.value)} maxLength={40} placeholder="Ej. Caribe" /></label>
              <label className="w">Lugares<input value={r.d} onChange={(e) => setR(i, 'd', e.target.value)} maxLength={160} placeholder="Ej. Guápiles, Guácimo y Siquirres" /></label>
              <fieldset className="ad-ent">
                <legend>Próxima entrega</legend>
                <label>Día<span className="ad-dt"><input type="date" value={r.dia || ''} min={hoy} onChange={(e) => setR(i, 'dia', e.target.value)} />
                  {r.dia && <button type="button" onClick={() => setR(i, 'dia', '')} aria-label="Quitar la fecha">✕</button>}</span></label>
                <label>Desde<input type="time" value={r.hi || ''} step="900" disabled={!r.dia} onChange={(e) => setR(i, 'hi', e.target.value)} /></label>
                <label>Hasta<input type="time" value={r.hf || ''} step="900" disabled={!r.dia || !r.hi} min={r.hi || undefined} onChange={(e) => setR(i, 'hf', e.target.value)} /></label>
                <label className="w">Nota para el cliente <small>(opcional)</small><input value={r.fecha} onChange={(e) => setR(i, 'fecha', e.target.value)} maxLength={60} placeholder="Ej. Pedidos hasta el jueves" /></label>
                <label className="ad-sw ad-pr"><input type="checkbox" checked={!!r.pronto} onChange={(e) => setR(i, 'pronto', e.target.checked)} />Mostrar “Muy pronto”</label>
                <p className="ad-prev">{entregaTxt(r) || r.fecha ? <>En el sitio: <b>{r.pronto && <span className="ad-mp">Muy pronto</span>}{entrega(r)?.dia ? entregaTxt(r) : ''}</b>{r.fecha && <> · {r.fecha}</>}</> : 'Sin fecha: la ruta se muestra sin próxima entrega.'}</p>
              </fieldset>
              <div className="ad-ra">
                <label className="ad-sw"><input type="checkbox" checked={r.activa} onChange={(e) => setR(i, 'activa', e.target.checked)} />Visible</label>
                <button type="button" onClick={() => move(rutas, setRutas, i, -1)} aria-label="Subir">↑</button>
                <button type="button" onClick={() => move(rutas, setRutas, i, 1)} aria-label="Bajar">↓</button>
                <button type="button" className="del" onClick={() => { setRutas(rutas.filter((_, j) => j !== i)); touch(); }} aria-label={'Borrar ruta ' + r.n}>Borrar</button>
              </div>
            </div>
          ))}
        </div>
        {rutas.length < 12 && <button type="button" className="ad-add" onClick={() => { setRutas([...rutas, { k: 'r' + Date.now(), n: '', c: '#2f9e55', d: '', fecha: '', dia: '', hi: '', hf: '', pronto: false, activa: true }]); touch(); }}>+ Agregar ruta</button>}
        <p className="ad-hint">Las rutas nuevas aparecen en la lista y en los pedidos; en el mapa solo se dibujan las rutas GAM, Caribe y Zona sur.</p>
      </div>

      <div className="ad-card">
        <div className="ad-ch"><h3>Banner que se va pasando</h3><span>Ej. “Pronto en Guápiles”, “Entrega GAM: sábado 10 de enero”.</span></div>
        <div className="ad-bl">
          {banner.map((t, i) => (
            <div className="ad-bi" key={i}>
              <input value={t} onChange={(e) => { setBanner(banner.map((x, j) => (j === i ? e.target.value : x))); touch(); }} maxLength={80} aria-label={'Texto ' + (i + 1)} />
              <button type="button" onClick={() => move(banner, setBanner, i, -1)} aria-label="Subir">↑</button>
              <button type="button" onClick={() => move(banner, setBanner, i, 1)} aria-label="Bajar">↓</button>
              <button type="button" className="del" onClick={() => { setBanner(banner.filter((_, j) => j !== i)); touch(); }} aria-label="Quitar">✕</button>
            </div>
          ))}
        </div>
        <div className="ad-brow">
          {banner.length < 60 && <button type="button" className="ad-add" onClick={() => { setBanner(['', ...banner]); touch(); }}>+ Agregar texto arriba</button>}
          <button type="button" className="ad-add ghost" onClick={() => { setBanner(ARBOLES.map((a) => a.n)); touch(); }}>Volver a los nombres de los árboles</button>
        </div>
      </div>

      <div className="ad-savebar">
        {msg && <p className={msg.bad ? 'ad-err' : 'ad-ok'}>{msg.t}</p>}
        <button type="button" className="ad-btn ghost" onClick={() => { setRutas(DEF.rutas.map((r) => ({ ...r }))); setBanner([...DEF.banner]); touch(); }}>Restaurar lo original</button>
        <button type="button" className="ad-btn" onClick={save} disabled={busy}>{busy ? 'Guardando…' : 'Guardar cambios'}</button>
      </div>
    </div>
  );
}

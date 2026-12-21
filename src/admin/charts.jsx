import { useState } from 'react';
import { motion } from 'motion/react';

export const fmt = (n) => n.toLocaleString('es-CR');

/* ---------- Gráficos SVG ---------- */
export function Area({ data, k = 'v', color = '#2f9e55', h = 220 }) {
  const [hov, setHov] = useState(null);
  const W = 700, max = Math.max(1, ...data.map((d) => d[k])) * 1.15;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * W, h - (d[k] / max) * h]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  return (
    <div className="ad-chart">
      <svg viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" onMouseLeave={() => setHov(null)}>
        {[0.25, 0.5, 0.75].map((y) => <line key={y} x1="0" x2={W} y1={h * y} y2={h * y} stroke="#0000000f" />)}
        <motion.path d={line + `L${W} ${h}L0 ${h}Z`} fill={color} opacity=".14" initial={{ opacity: 0 }} animate={{ opacity: 0.14 }} />
        <motion.path d={line} fill="none" stroke={color} strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} vectorEffect="non-scaling-stroke" />
        {pts.map((p, i) => <rect key={i} x={p[0] - W / data.length / 2} y="0" width={W / data.length} height={h} fill="transparent" onMouseEnter={() => setHov(i)} />)}
        {hov != null && <><line x1={pts[hov][0]} x2={pts[hov][0]} y1="0" y2={h} stroke={color} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /><circle cx={pts[hov][0]} cy={pts[hov][1]} r="6" fill={color} /></>}
      </svg>
      {hov != null && <div className="ad-tip" style={{ left: `${(hov / (data.length - 1)) * 100}%` }}>{data[hov].d.toLocaleDateString('es-CR', { day: 'numeric', month: 'short' })}<b>{fmt(data[hov][k])}</b></div>}
    </div>
  );
}

export function Donut({ data }) {
  let acc = 0;
  const C = 2 * Math.PI * 70;
  return (
    <div className="ad-donut">
      <svg viewBox="0 0 180 180">
        {data.map(([n, p, c], i) => {
          const el = <motion.circle key={n} cx="90" cy="90" r="70" fill="none" stroke={c} strokeWidth="26" strokeDasharray={`${(p / 100) * C} ${C}`} strokeDashoffset={-acc / 100 * C} transform="rotate(-90 90 90)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.12 }} />;
          acc += p; return el;
        })}
        <text x="90" y="86" textAnchor="middle" fontSize="13" fill="#64748b">Fuentes</text><text x="90" y="106" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0f172a">de visitas</text>
      </svg>
      <ul>{data.map(([n, p, c]) => <li key={n}><i style={{ background: c }} />{n}<b>{p}%</b></li>)}</ul>
    </div>
  );
}


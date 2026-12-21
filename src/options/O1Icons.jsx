// Íconos de línea propios para la opción 1 (reemplazan los emojis).
const P = {
  maceta: <><path d="M6 14h12" /><path d="M7 14l1.3 6.2a1 1 0 0 0 1 .8h5.4a1 1 0 0 0 1-.8L17 14" /><path d="M12 14V8" /><path d="M12 10.5C8.8 10.5 7 8.6 7 5.8c3 0 5 1.8 5 4.7z" /><path d="M12 8.5c0-2.9 1.9-4.8 5-4.8 0 2.9-2 4.8-5 4.8z" /></>,
  patio: <><path d="M2 20.5h20" /><path d="M3.5 20.5V11L9 6.5l5.5 4.5v9.5" /><path d="M7.3 20.5v-4.8h3.4v4.8" /><circle cx="18.5" cy="9.5" r="3" /><path d="M18.5 12.5v8" /></>,
  finca: <><path d="M2 19.5l5.5-8.5 4 5.5 3-4 7.5 7H2z" /><circle cx="17" cy="5.5" r="2.2" /><path d="M5 19.5c2-1.6 4.5-2.2 7-2.2" /></>,
  citricos: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="6.2" /><path d="M12 5.8v12.4M6.6 8.9l10.8 6.2M17.4 8.9L6.6 15.1" /></>,
  tropicales: <><path d="M5.5 14.5c0-5 3.8-8.7 8.6-8.7 3 0 4.9 1.8 4.9 4.6 0 5.4-4.3 10.1-9.2 10.1-2.6 0-4.3-2.3-4.3-6z" /><path d="M14 5.8c.2-1.6 1.1-2.8 2.7-3.3" /><path d="M14 5.8c-1.3-1.7-3.4-2.4-5.3-1.9 1 1.9 3.1 2.6 5.3 1.9z" /></>,
  exoticos: <><path d="M11 3.5l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8z" /><path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></>,
  jugo: <><path d="M5.5 8h13l-1.6 12.1a1 1 0 0 1-1 .9H8.1a1 1 0 0 1-1-.9z" /><path d="M6.1 12.5h11.8" /><path d="M13 8l2.2-5H18" /><circle cx="17.5" cy="8" r="2.3" /></>,
  cosecha: <><path d="M7 10a5 5 0 0 1 10 0" /><path d="M2.5 10h19l-2.2 9.3a1.5 1.5 0 0 1-1.5 1.2H6.2a1.5 1.5 0 0 1-1.5-1.2z" /><path d="M9 13.5v4M12 13.5v4M15 13.5v4" /></>,
  regalo: <><path d="M3 7.5h18v3.8H3z" /><path d="M4.5 11.3V20a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-8.7" /><path d="M12 7.5V21" /><path d="M12 7.5C10.6 4.6 7 4.2 7 6.1c0 1.4 2.4 1.4 5 1.4zM12 7.5c1.4-2.9 5-3.3 5-1.4 0 1.4-2.4 1.4-5 1.4z" /></>,
  brote: <><path d="M12 21v-8.5" /><path d="M7 21h10" /><path d="M12 12.5C12 8.6 9.3 6.5 5 6.5c0 3.9 2.7 6 7 6z" /><path d="M12 10.5c0-3.7 2.6-6.3 7-6.3 0 4-2.8 6.3-7 6.3z" /></>,
  mision: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /><path d="M12 12l6.5-6.5M16 3.5h4.5V8" /></>,
  vision: <><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  compromiso: <><path d="M12 20s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" /><path d="M9 11.8l2 2 4-4" /></>,
  resumen: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  visitas: <><path d="M3.5 20.5h17" /><path d="M5 16l4.5-5 3.5 3 6-7" /><path d="M15.5 7H19v3.5" /></>,
  pedidos: <><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z" /><path d="M9 8.5h6M9 12h6M9 15.5h3.5" /></>,
  arbol: <><path d="M12 21v-6.5" /><path d="M8.5 21h7" /><path d="M12 14.5c-4 0-6.5-2.4-6.5-5.3 0-1.8 1-3.3 2.6-4 .7-1.6 2.2-2.7 3.9-2.7s3.2 1.1 3.9 2.7c1.6.7 2.6 2.2 2.6 4 0 2.9-2.5 5.3-6.5 5.3z" /><path d="M12 14.5l-2.3-2.3M12 12.5l2.3-2.3" /></>,
  redes: <><path d="M4 10v4a1 1 0 0 0 1 1h2l6 4.5V4.5L7 9H5a1 1 0 0 0-1 1z" /><path d="M16.5 9a4 4 0 0 1 0 6" /><path d="M19 6.5a7.5 7.5 0 0 1 0 11" /></>,
  camion: <><path d="M2.5 6.5h11v10h-11z" /><path d="M13.5 10h4l3 3.2v3.3h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
  salir: <><path d="M14.5 4.5h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3" /><path d="M10 16l-4-4 4-4" /><path d="M6 12h9.5" /></>,
  sitio: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.3 2.4 3.5 5.3 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.3-3.5-8.5S9.7 5.9 12 3.5z" /></>,
  candado: <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><path d="M12 14.5v2.5" /></>,
};

export default function Ico({ n, size = 24 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>
  );
}

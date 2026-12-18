import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Routes, Route } from 'react-router-dom';
import './base.css';
import Presentacion from './Presentacion.jsx';

const Op1 = lazy(() => import('./options/Op1Selva.jsx'));
const Op2 = lazy(() => import('./options/Op2Fresca.jsx'));
const Op3 = lazy(() => import('./options/Op3Tropical.jsx'));
const Op4 = lazy(() => import('./options/Op4Huerta.jsx'));
const Op5 = lazy(() => import('./options/Op5Cosecha.jsx'));
const Admin = lazy(() => import('./admin/Admin.jsx'));

const Loading = () => <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 700, color: '#1f6b3f' }}>Cargando…</div>;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Presentacion />} />
          <Route path="/opcion-1" element={<Op1 />} />
          <Route path="/opcion-2" element={<Op2 />} />
          <Route path="/opcion-3" element={<Op3 />} />
          <Route path="/opcion-4" element={<Op4 />} />
          <Route path="/opcion-5" element={<Op5 />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<Presentacion />} />
        </Routes>
      </Suspense>
    </HashRouter>
  </StrictMode>
);

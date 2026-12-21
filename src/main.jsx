import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { startTracking } from './track';
import { HashRouter, Routes, Route } from 'react-router-dom';
import './base.css';
import Op1 from './options/Op1Selva.jsx';

const Admin = lazy(() => import('./admin/Admin.jsx'));

const Loading = () => <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontWeight: 700, color: '#1f6b3f' }}>Cargando…</div>;

startTracking();
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<Op1 />} />
        </Routes>
      </Suspense>
    </HashRouter>
  </StrictMode>
);

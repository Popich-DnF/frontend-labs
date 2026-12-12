import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/Layout.jsx';
import { Overview } from './pages/Overview.jsx';
import { Forecast } from './pages/Forecast.jsx';
import { Compare } from './pages/Compare.jsx';

createRoot(document.getElementById('root')).render(
  <HashRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="forecast/:cityId?" element={<Forecast />} />
        <Route path="compare" element={<Compare />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </HashRouter>,
);

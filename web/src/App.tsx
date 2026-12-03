import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from './components/layout/AppShell';

/* Route-level code splitting: heavy deps (maplibre, recharts) load on demand. */
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const IncidentsPage = lazy(() =>
  import('./pages/IncidentsPage').then((m) => ({ default: m.IncidentsPage })),
);
const BaBoardPage = lazy(() => import('./pages/BaBoardPage').then((m) => ({ default: m.BaBoardPage })));
const ShiftsPage = lazy(() => import('./pages/ShiftsPage').then((m) => ({ default: m.ShiftsPage })));
const MapPage = lazy(() => import('./pages/MapPage').then((m) => ({ default: m.MapPage })));
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);
const ToolsPage = lazy(() => import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })));
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function Fallback() {
  const { t } = useTranslation();
  return (
    <div className="grid h-full place-items-center text-muted">
      <p>{t('app.loading')}</p>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            index
            element={
              <Suspense fallback={<Fallback />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="incidents"
            element={
              <Suspense fallback={<Fallback />}>
                <IncidentsPage />
              </Suspense>
            }
          />
          <Route
            path="ba-board"
            element={
              <Suspense fallback={<Fallback />}>
                <BaBoardPage />
              </Suspense>
            }
          />
          <Route
            path="shifts"
            element={
              <Suspense fallback={<Fallback />}>
                <ShiftsPage />
              </Suspense>
            }
          />
          <Route
            path="map"
            element={
              <Suspense fallback={<Fallback />}>
                <MapPage />
              </Suspense>
            }
          />
          <Route
            path="reports"
            element={
              <Suspense fallback={<Fallback />}>
                <ReportsPage />
              </Suspense>
            }
          />
          <Route
            path="tools"
            element={
              <Suspense fallback={<Fallback />}>
                <ToolsPage />
              </Suspense>
            }
          />
          <Route
            path="settings"
            element={
              <Suspense fallback={<Fallback />}>
                <SettingsPage />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </HashRouter>
  );
}

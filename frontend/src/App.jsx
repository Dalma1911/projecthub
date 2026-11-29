import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireAuth from './auth/RequireAuth';
import AppLayout from './components/AppLayout';
import LoginPage from './pages/LoginPage';

// Seiten hinter dem Login werden erst bei Bedarf geladen (Code-Splitting).
// Die Login-Seite ist sofort da, weil sie meist die erste Seite ist.
const ProjectListPage = lazy(() => import('./pages/ProjectListPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const UserAdminPage = lazy(() => import('./pages/UserAdminPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

/** Routen der Anwendung. Alle Seiten außer dem Login liegen hinter RequireAuth. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectListPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route
          path="/admin/users"
          element={
            <RequireAuth roles={['ADMIN']}>
              <UserAdminPage />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

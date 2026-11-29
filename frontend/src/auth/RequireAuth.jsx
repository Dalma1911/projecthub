import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Button } from '@mui/material';
import LockIcon from '@mui/icons-material/LockOutlined';
import EmptyState from '../components/EmptyState';
import { useAuth } from './AuthContext';

/**
 * Geschützte Route: ohne Anmeldung zur Login-Seite, ohne passende Rolle ein Hinweis.
 * Das ist nur Komfort für die Oberfläche. Die eigentliche Prüfung macht der Server.
 */
export default function RequireAuth({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <EmptyState
        icon={<LockIcon />}
        title="Kein Zugriff"
        text="Für diese Seite fehlt die Berechtigung."
        action={
          <Button component={RouterLink} to="/projects" variant="contained">
            Zu den Projekten
          </Button>
        }
      />
    );
  }
  return children;
}

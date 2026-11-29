import { Button } from '@mui/material';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Link as RouterLink } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import useDocumentTitle from '../hooks/useDocumentTitle';

/** Seite für unbekannte Adressen */
export default function NotFoundPage() {
  useDocumentTitle('Seite nicht gefunden');
  return (
    <EmptyState
      icon={<SearchOffIcon />}
      title="Seite nicht gefunden"
      text="Die aufgerufene Adresse gibt es nicht. Vielleicht wurde der Link falsch kopiert."
      action={
        <Button component={RouterLink} to="/projects" variant="contained">
          Zu den Projekten
        </Button>
      }
    />
  );
}

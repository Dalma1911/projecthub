import { Chip } from '@mui/material';
import { PROJECT_STATUS_LABELS, TASK_STATUS_LABELS } from '../utils/format';

// Dezente Farben: heller Hintergrund, kräftige Schrift, Punkt als zusätzliches Merkmal
const STYLES = {
  OPEN: { bg: '#f3f4f6', fg: '#374151', dot: '#9ca3af' },
  IN_PROGRESS: { bg: '#e0f2fe', fg: '#075985', dot: '#0284c7' },
  DONE: { bg: '#dcfce7', fg: '#166534', dot: '#16a34a' },
  ACTIVE: { bg: '#dcfce7', fg: '#166534', dot: '#16a34a' },
  ARCHIVED: { bg: '#f3f4f6', fg: '#6b7280', dot: '#9ca3af' },
};

/** Farbiger Status für Projekte (Aktiv/Archiviert) und Aufgaben (Offen/In Bearbeitung/Erledigt). */
export default function StatusChip({ status, size = 'small' }) {
  const label = TASK_STATUS_LABELS[status] ?? PROJECT_STATUS_LABELS[status] ?? status;
  const style = STYLES[status] ?? STYLES.OPEN;
  return (
    <Chip
      label={label}
      size={size}
      sx={{
        bgcolor: style.bg,
        color: style.fg,
        cursor: 'inherit',
        '& .MuiChip-label': { display: 'flex', alignItems: 'center', gap: 0.75 },
        '& .MuiChip-label::before': {
          content: '""',
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: style.dot,
          flexShrink: 0,
        },
      }}
    />
  );
}

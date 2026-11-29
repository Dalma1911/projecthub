import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import InsightsIcon from '@mui/icons-material/InsightsOutlined';
import ShieldIcon from '@mui/icons-material/ShieldOutlined';
import TaskIcon from '@mui/icons-material/TaskAltOutlined';
import { useAuth } from '../auth/AuthContext';
import BrandLogo from '../components/BrandLogo';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { ROLE_LABELS } from '../utils/format';

// Erfundene Demo-Konten aus dem DataInitializer (siehe README)
const DEMO_PASSWORD = 'demo1234';
const DEMO_ACCOUNTS = [
  { username: 'admin', role: 'ADMIN' },
  { username: 'lea', role: 'PROJECT_LEAD' },
  { username: 'tom', role: 'PROJECT_LEAD' },
  { username: 'max', role: 'EMPLOYEE' },
  { username: 'sara', role: 'EMPLOYEE' },
  { username: 'jonas', role: 'EMPLOYEE' },
];

const FEATURES = [
  { icon: <InsightsIcon />, text: 'Fortschritt jedes Projekts auf einen Blick' },
  { icon: <TaskIcon />, text: 'Aufgaben direkt in der Liste aktualisieren' },
  { icon: <ShieldIcon />, text: 'Rollen und Rechte werden serverseitig geprüft' },
];

/** Anmeldeseite (US-07). Die Zugangsdaten werden über GET /api/auth/me geprüft. */
export default function LoginPage() {
  useDocumentTitle('Anmelden');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Bereits angemeldet: direkt weiter
  if (user) return <Navigate to="/projects" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username, password);
      navigate(location.state?.from ?? '/projects', { replace: true });
    } catch (e) {
      setError(e.message);
      setPassword('');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (name) => {
    setUsername(name);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.05fr 1fr' } }}>
      {/* Markenbereich, nur auf größeren Bildschirmen */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #312e81 0%, #4338ca 55%, #4f46e5 100%)',
        }}
      >
        <Decoration />
        <BrandLogo inverted size={40} />
        <Box sx={{ position: 'relative', maxWidth: 460 }}>
          <Typography variant="h4" component="p" sx={{ fontWeight: 700, lineHeight: 1.25, mb: 2 }}>
            Projekte, Aufgaben und Fortschritt an einem Ort.
          </Typography>
          <Typography sx={{ opacity: 0.8, mb: 4 }}>
            Statt verstreuter Excel-Listen arbeitet das ganze Team mit einer gemeinsamen, aktuellen Datenbasis.
          </Typography>
          <Stack spacing={2}>
            {FEATURES.map((f) => (
              <Stack key={f.text} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '8px',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'rgba(255,255,255,0.12)',
                    '& svg': { fontSize: 20 },
                  }}
                >
                  {f.icon}
                </Box>
                <Typography sx={{ fontWeight: 500 }}>{f.text}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.6, position: 'relative' }}>
          Fallstudie Web-Anwendungen · Demo mit erfundenen Daten
        </Typography>
      </Box>

      {/* Anmeldeformular */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2.5, sm: 4 } }}>
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 4 }}>
            <BrandLogo size={36} />
          </Box>
          <Typography variant="h4" component="h1">
            Anmelden
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Melden Sie sich mit Ihrem Benutzerkonto an.
          </Typography>

          <Stack component="form" spacing={2} onSubmit={handleSubmit} noValidate>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Benutzername"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              required
              fullWidth
            />
            <TextField
              label="Passwort"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={submitting || !username.trim() || !password}
              startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
              sx={{ py: 1.25 }}
            >
              {submitting ? 'Anmelden …' : 'Anmelden'}
            </Button>
          </Stack>

          <Box sx={{ mt: 4, p: 2, borderRadius: '12px', bgcolor: 'background.paper', border: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" component="h2">
              Demo-Zugang wählen
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Ein Klick füllt das Formular aus. Passwort für alle Konten: {DEMO_PASSWORD}
            </Typography>
            <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
              {DEMO_ACCOUNTS.map((a) => (
                <Chip
                  key={a.username}
                  label={a.username}
                  title={ROLE_LABELS[a.role]}
                  onClick={() => fillDemoAccount(a.username)}
                  color={username === a.username ? 'primary' : 'default'}
                  variant={username === a.username ? 'filled' : 'outlined'}
                  aria-label={`Demo-Zugang ${a.username} (${ROLE_LABELS[a.role]}) übernehmen`}
                />
              ))}
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/** Dezente Kreise im Hintergrund des Markenbereichs */
function Decoration() {
  const circle = { position: 'absolute', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.12)' };
  return (
    <>
      <Box sx={{ ...circle, width: 520, height: 520, right: -220, top: -180 }} />
      <Box sx={{ ...circle, width: 340, height: 340, right: -120, top: -90 }} />
      <Box sx={{ ...circle, width: 420, height: 420, left: -200, bottom: -240 }} />
    </>
  );
}

import { Suspense, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  ButtonBase,
  CircularProgress,
  Container,
  Divider,
  ListItemIcon,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import LogoutIcon from '@mui/icons-material/Logout';
import FolderIcon from '@mui/icons-material/FolderOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutline';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROLE_LABELS } from '../utils/format';
import BrandLogo from './BrandLogo';
import UserAvatar from './UserAvatar';

// Aktiver Menüpunkt: leicht eingefärbt statt nur fett, damit er auch auf dem Handy auffällt
const navButtonSx = {
  color: 'text.secondary',
  px: { xs: 1, sm: 1.5 },
  '& .MuiButton-startIcon': { mr: { xs: 0.5, sm: 1 } },
  '&:hover': { color: 'text.primary' },
  '&.active': {
    color: 'primary.main',
    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
  },
};

/** Rahmen aller geschützten Seiten: Kopfleiste mit Logo, Navigation und Benutzermenü. */
export default function AppLayout() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleLogout = () => {
    setMenuAnchor(null);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky">
        <Container maxWidth="lg" disableGutters sx={{ px: { xs: 1.5, sm: 3 } }}>
          <Toolbar disableGutters sx={{ gap: { xs: 0.5, sm: 1 }, minHeight: { xs: 60, sm: 64 } }}>
            <ButtonBase
              component={RouterLink}
              to="/projects"
              aria-label="ProjectHub, zur Projektübersicht"
              sx={{ borderRadius: '8px', mr: { xs: 0.5, sm: 3 }, p: 0.5 }}
            >
              <BrandLogo hideTextOnMobile />
            </ButtonBase>

            <Box component="nav" aria-label="Hauptnavigation" sx={{ display: 'flex', gap: 0.5, flexGrow: 1 }}>
              <Button component={NavLink} to="/projects" startIcon={<FolderIcon />} sx={navButtonSx}>
                Projekte
              </Button>
              {hasRole('ADMIN') && (
                <Button component={NavLink} to="/admin/users" startIcon={<PeopleIcon />} sx={navButtonSx}>
                  Benutzer
                </Button>
              )}
            </Box>

            <ButtonBase
              onClick={(e) => setMenuAnchor(e.currentTarget)}
              aria-label={`Benutzermenü von ${user.fullName}`}
              aria-haspopup="menu"
              aria-expanded={Boolean(menuAnchor)}
              sx={{
                borderRadius: '8px',
                px: { xs: 0.5, sm: 1 },
                py: 0.5,
                gap: 1,
                '&:hover': { bgcolor: 'action.hover' },
              }}
            >
              <UserAvatar name={user.fullName} size={34} />
              <Box sx={{ textAlign: 'left', display: { xs: 'none', md: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.25 }}>
                  {user.fullName}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                  {ROLE_LABELS[user.role]}
                </Typography>
              </Box>
              <ExpandMoreIcon fontSize="small" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }} />
            </ButtonBase>
          </Toolbar>
        </Container>
      </AppBar>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 1, minWidth: 220 } } }}
      >
        <Box sx={{ px: 2, py: 1.25 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {user.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            @{user.username} · {ROLE_LABELS[user.role]}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ py: 1.25 }}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Abmelden
        </MenuItem>
      </Menu>

      <Container component="main" maxWidth="lg" sx={{ py: { xs: 2.5, sm: 4 }, px: { xs: 2, sm: 3 }, flexGrow: 1 }}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </Container>
    </Box>
  );
}

/** Platzhalter, solange der Code einer Seite nachgeladen wird */
function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress aria-label="Seite wird geladen" />
    </Box>
  );
}

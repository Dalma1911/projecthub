import { alpha, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { deDE } from '@mui/material/locale';

// Grundfarben an einer Stelle, damit Komponenten und Theme dieselben Werte nutzen
const colors = {
  primary: '#4f46e5',
  primaryDark: '#4338ca',
  text: '#111827',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  borderStrong: '#d1d5db',
  background: '#f5f6fa',
  surfaceMuted: '#f9fafb',
};

// Systemschriften statt Webfont: keine zusätzliche Abhängigkeit, schnelle Ladezeit
const fontFamily = [
  '"Segoe UI Variable Text"',
  '"Segoe UI"',
  'system-ui',
  '-apple-system',
  'BlinkMacSystemFont',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
].join(',');

const softShadow = '0 1px 2px rgba(16, 24, 40, 0.05)';
const hoverShadow = '0 8px 24px rgba(16, 24, 40, 0.08)';

/** Zentrales MUI-Theme: Farben, Schrift, Formen und das Aussehen der MUI-Komponenten. */
const baseTheme = createTheme(
  {
    palette: {
      primary: { main: colors.primary, dark: colors.primaryDark, light: '#818cf8', contrastText: '#fff' },
      secondary: { main: '#0d9488' },
      success: { main: '#16a34a', light: '#dcfce7', dark: '#15803d' },
      warning: { main: '#d97706', light: '#fef3c7', dark: '#b45309' },
      error: { main: '#dc2626', light: '#fee2e2', dark: '#b91c1c' },
      info: { main: '#0284c7', light: '#e0f2fe', dark: '#0369a1' },
      text: { primary: colors.text, secondary: colors.textMuted },
      divider: colors.border,
      background: { default: colors.background, paper: '#ffffff' },
      action: { hover: 'rgba(17, 24, 39, 0.04)' },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily,
      h4: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
      h5: { fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.01em' },
      h6: { fontSize: '1.0625rem', fontWeight: 650, letterSpacing: '-0.01em' },
      subtitle1: { fontWeight: 600 },
      subtitle2: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none' },
      overline: { fontWeight: 700, letterSpacing: '0.08em' },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 8, paddingInline: 14 },
          outlined: { borderColor: colors.borderStrong, '&:hover': { borderColor: colors.textMuted } },
          outlinedInherit: { borderColor: colors.borderStrong },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { borderRadius: 8 } },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 12 } },
      },
      MuiPaper: {
        styleOverrides: {
          outlined: { borderColor: colors.border, boxShadow: softShadow },
          rounded: { borderRadius: 12 },
        },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'inherit' },
        styleOverrides: {
          root: {
            backgroundColor: alpha('#ffffff', 0.9),
            backdropFilter: 'blur(8px)',
            borderBottom: `1px solid ${colors.border}`,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 600, borderRadius: 6 },
          sizeSmall: { height: 24, fontSize: '0.75rem' },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: colors.border },
          head: {
            fontSize: '0.75rem',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: colors.textMuted,
            backgroundColor: colors.surfaceMuted,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: { root: { '&:last-child td': { borderBottom: 0 } } },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: { height: 3, borderRadius: '3px 3px 0 0' },
        },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundColor: '#fff',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: colors.borderStrong },
          },
        },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 16 } },
      },
      MuiDialogTitle: {
        styleOverrides: { root: { fontSize: '1.125rem', fontWeight: 700, paddingBottom: 8 } },
      },
      MuiDialogActions: {
        styleOverrides: { root: { padding: '12px 24px 20px', gap: 4 } },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: { borderRadius: 99, backgroundColor: '#eef0f4' },
          bar: { borderRadius: 99 },
        },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: { backgroundColor: colors.text, fontSize: '0.75rem', fontWeight: 500 },
          arrow: { color: colors.text },
        },
      },
      MuiAlert: {
        styleOverrides: { root: { borderRadius: 10, alignItems: 'center' } },
      },
      MuiAvatar: {
        styleOverrides: { root: { fontWeight: 600 } },
      },
      MuiMenu: {
        styleOverrides: {
          paper: { borderRadius: 10, border: `1px solid ${colors.border}`, boxShadow: hoverShadow },
        },
      },
    },
  },
  deDE,
);

// Überschriften werden auf kleinen Bildschirmen automatisch kleiner
const theme = responsiveFontSizes(baseTheme);

export const tokens = { ...colors, softShadow, hoverShadow };
export default theme;

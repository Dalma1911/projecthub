import { useId } from 'react';
import { Box, Typography } from '@mui/material';

/** Bildmarke (dasselbe Motiv wie das Favicon): drei Balken als Symbol für Aufgaben mit Fortschritt */
export function LogoMark({ size = 32 }) {
  // Eigene ID je Logo: Liegt ein Logo mit derselben ID in einem ausgeblendeten Bereich,
  // findet der Browser den Farbverlauf sonst nicht
  const gradientId = `ph-logo-${useId().replace(/:/g, '')}`;
  return (
    <Box
      component="svg"
      viewBox="0 0 32 32"
      aria-hidden="true"
      sx={{ width: size, height: size, flexShrink: 0, display: 'block' }}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#4338ca" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill={`url(#${gradientId})`} />
      <rect x="8" y="9" width="16" height="3" rx="1.5" fill="#fff" />
      <rect x="8" y="14.5" width="11" height="3" rx="1.5" fill="#fff" opacity="0.85" />
      <rect x="8" y="20" width="6" height="3" rx="1.5" fill="#5eead4" />
    </Box>
  );
}

/** Logo mit Schriftzug. "inverted" für dunkle Hintergründe. */
export default function BrandLogo({ size = 32, inverted = false, hideTextOnMobile = false }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <LogoMark size={size} />
      <Typography
        component="span"
        sx={{
          fontWeight: 750,
          fontSize: size >= 40 ? '1.5rem' : '1.125rem',
          letterSpacing: '-0.02em',
          color: inverted ? '#fff' : 'text.primary',
          display: hideTextOnMobile ? { xs: 'none', sm: 'inline' } : 'inline',
        }}
      >
        ProjectHub
      </Typography>
    </Box>
  );
}

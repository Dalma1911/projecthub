import { Box, Stack, Typography } from '@mui/material';

/**
 * Einheitlicher Seitenkopf: Titel, kurze Erklärung und Aktionen rechts.
 * Auf dem Handy stehen die Aktionen unter dem Titel.
 */
export default function PageHeader({ title, subtitle, actions, children }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={2}
      sx={{ mb: { xs: 2.5, sm: 3 }, alignItems: { xs: 'stretch', sm: 'flex-end' } }}
    >
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        {children}
        <Typography variant="h4" component="h1" sx={{ wordBreak: 'break-word' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && (
        <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: 'wrap', rowGap: 1 }} useFlexGap>
          {actions}
        </Stack>
      )}
    </Stack>
  );
}

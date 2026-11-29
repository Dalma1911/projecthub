import { Box, Typography } from '@mui/material';

/** Freundlicher Hinweis, wenn eine Liste leer ist, optional mit passender Aktion */
export default function EmptyState({ icon, title, text, action, compact = false }) {
  return (
    <Box sx={{ textAlign: 'center', py: compact ? 4 : 8, px: 2 }}>
      {icon && (
        <Box
          sx={{
            width: 56,
            height: 56,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'rgba(79, 70, 229, 0.08)',
            color: 'primary.main',
            '& svg': { fontSize: 28 },
          }}
        >
          {icon}
        </Box>
      )}
      <Typography variant="h6" component="p">
        {title}
      </Typography>
      {text && (
        <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 420, mx: 'auto' }}>
          {text}
        </Typography>
      )}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Box>
  );
}

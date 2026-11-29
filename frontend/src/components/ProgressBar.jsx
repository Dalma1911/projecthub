import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { progressText } from '../utils/format';

/** Fortschritt eines Projekts als Balken: links erledigt/gesamt, rechts der Prozentwert (US-06). */
export default function ProgressBar({ progress, dense = false }) {
  const hasTasks = progress?.total > 0;
  const percent = hasTasks ? progress.percent : 0;
  const complete = hasTasks && percent === 100;

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 0.75 }}>
        <Typography variant="body2" color="text.secondary">
          {hasTasks ? `${progress.done} von ${progress.total} Aufgaben erledigt` : 'Noch keine Aufgaben'}
        </Typography>
        {hasTasks && (
          <Typography
            variant={dense ? 'body2' : 'subtitle1'}
            component="span"
            sx={{ fontWeight: 700, color: complete ? 'success.main' : 'text.primary', lineHeight: 1 }}
          >
            {percent} %
          </Typography>
        )}
      </Stack>
      <LinearProgress
        variant="determinate"
        value={percent}
        color={complete ? 'success' : 'primary'}
        aria-label={`Fortschritt: ${progressText(progress)}`}
        sx={{ height: dense ? 6 : 10 }}
      />
    </Box>
  );
}

import { Box, Card, CardActionArea, Chip, Divider, Stack, Tooltip, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import EventIcon from '@mui/icons-material/EventOutlined';
import { formatDate, isProjectOverdue } from '../utils/format';
import { tokens } from '../theme';
import { visuallyHidden } from '../utils/a11y';
import ProgressBar from './ProgressBar';
import StatusChip from './StatusChip';
import UserAvatar from './UserAvatar';

/** Karte eines Projekts in der Übersicht. Die ganze Karte ist ein Link zur Detailseite. */
export default function ProjectCard({ project: p }) {
  const archived = p.status === 'ARCHIVED';
  const overdue = isProjectOverdue(p);

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'box-shadow 150ms, border-color 150ms, transform 150ms',
        bgcolor: archived ? 'grey.50' : 'background.paper',
        '&:hover': { boxShadow: tokens.hoverShadow, borderColor: 'primary.light', transform: 'translateY(-1px)' },
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/projects/${p.id}`}
        sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
      >
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, flexGrow: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <StatusChip status={p.status} />
            {overdue && <Chip size="small" label="Überfällig" color="error" variant="outlined" />}
          </Stack>
          <Box>
            <Typography
              variant="h6"
              component="h2"
              sx={{ lineHeight: 1.3, color: archived ? 'text.secondary' : 'text.primary' }}
            >
              {p.name}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 0.5,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                minHeight: '2.86em',
              }}
            >
              {p.description || 'Keine Beschreibung'}
            </Typography>
          </Box>
          <Box sx={{ mt: 'auto' }}>
            <ProgressBar progress={p.progress} dense />
          </Box>
        </Box>
        <Divider />
        <Stack
          direction="row"
          spacing={2}
          sx={{ px: 2.5, py: 1.5, alignItems: 'center', color: 'text.secondary' }}
        >
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexGrow: 1, minWidth: 0 }}>
            <UserAvatar name={p.lead.fullName} size={24} />
            <Typography variant="body2" noWrap>
              <Box component="span" sx={visuallyHidden}>
                Leitung:{' '}
              </Box>
              {p.lead.fullName}
            </Typography>
          </Stack>
          <Tooltip title="Mitglieder">
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              <GroupIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2">
                <Box component="span" sx={visuallyHidden}>
                  Mitglieder:{' '}
                </Box>
                {p.memberCount}
              </Typography>
            </Stack>
          </Tooltip>
          <Tooltip title="Geplantes Ende">
            <Stack
              direction="row"
              spacing={0.5}
              sx={{ alignItems: 'center', color: overdue ? 'error.main' : 'inherit', whiteSpace: 'nowrap' }}
            >
              <EventIcon sx={{ fontSize: 18 }} />
              <Typography variant="body2" sx={{ fontWeight: overdue ? 600 : 400 }}>
                <Box component="span" sx={visuallyHidden}>
                  Geplantes Ende:{' '}
                </Box>
                {formatDate(p.dueDate)}
              </Typography>
            </Stack>
          </Tooltip>
        </Stack>
      </CardActionArea>
    </Card>
  );
}

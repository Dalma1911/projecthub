import { Avatar, Box, Stack, Typography } from '@mui/material';
import { avatarColor, initials } from '../utils/format';

/** Avatar mit Initialen. Die Farbe hängt fest am Namen. */
export default function UserAvatar({ name, size = 32, sx }) {
  return (
    <Avatar
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        bgcolor: avatarColor(name),
        color: '#fff',
        ...sx,
      }}
    >
      {initials(name)}
    </Avatar>
  );
}

/** Avatar mit Name und optionaler zweiter Zeile, z. B. für Tabellen und Listen */
export function UserLabel({ name, secondary, size = 28, muted = false }) {
  return (
    <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
      <UserAvatar name={name} size={size} sx={muted ? { opacity: 0.5 } : undefined} />
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 500, color: muted ? 'text.secondary' : 'text.primary' }}>
          {name}
        </Typography>
        {secondary && (
          <Typography variant="caption" color="text.secondary" noWrap component="div">
            {secondary}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

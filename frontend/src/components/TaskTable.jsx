import {
  Box,
  IconButton,
  Link,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/EditOutlined';
import { formatDate, isOverdue, TASK_STATUS } from '../utils/format';
import { visuallyHidden } from '../utils/a11y';
import StatusChip from './StatusChip';
import { UserLabel } from './UserAvatar';

/**
 * Aufgabenliste eines Projekts. Der Status lässt sich direkt in der Zeile ändern (US-05),
 * ein Klick auf den Titel öffnet die Aufgabe. Bei "readOnly" (archiviertes Projekt) ist beides gesperrt.
 */
export default function TaskTable({ tasks, readOnly, onStatusChange, onOpen }) {
  return (
    <TableContainer>
      <Table aria-label="Aufgaben">
        <TableHead>
          <TableRow>
            <TableCell>Aufgabe</TableCell>
            <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Zuständig</TableCell>
            <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Fällig</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right" sx={{ width: 56, display: { xs: 'none', sm: 'table-cell' } }}>
              <Box component="span" sx={visuallyHidden}>
                Aktionen
              </Box>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((t) => {
            const overdue = isOverdue(t.dueDate, t.status);
            const done = t.status === 'DONE';
            return (
              <TableRow key={t.id} hover>
                <TableCell sx={{ maxWidth: 360, py: 1.5 }}>
                  {onOpen ? (
                    <Link
                      component="button"
                      type="button"
                      onClick={() => onOpen(t)}
                      underline="hover"
                      color={done ? 'text.secondary' : 'text.primary'}
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        textAlign: 'left',
                        textDecoration: done ? 'line-through' : undefined,
                      }}
                    >
                      {t.title}
                    </Link>
                  ) : (
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        color: done ? 'text.secondary' : 'text.primary',
                        textDecoration: done ? 'line-through' : undefined,
                      }}
                    >
                      {t.title}
                    </Typography>
                  )}
                  {t.description && (
                    <Typography variant="caption" color="text.secondary" noWrap component="div" sx={{ maxWidth: 340 }}>
                      {t.description}
                    </Typography>
                  )}
                  {/* Auf dem Handy stehen Zuständig und Fälligkeit unter dem Titel */}
                  <Typography
                    variant="caption"
                    color={overdue ? 'error' : 'text.secondary'}
                    component="div"
                    sx={{ display: { sm: 'none' }, mt: 0.25 }}
                  >
                    {t.assignee?.fullName ?? 'Niemand'} · {formatDate(t.dueDate)}
                    {overdue && ' · überfällig'}
                  </Typography>
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {t.assignee ? (
                    <UserLabel name={t.assignee.fullName} size={26} />
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Niemand
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' }, whiteSpace: 'nowrap' }}>
                  <Typography
                    variant="body2"
                    color={overdue ? 'error' : t.dueDate ? 'text.primary' : 'text.secondary'}
                    sx={{ fontWeight: overdue ? 600 : 400 }}
                  >
                    {formatDate(t.dueDate)}
                  </Typography>
                  {overdue && (
                    <Typography variant="caption" color="error" component="div">
                      überfällig
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ width: { sm: 170 } }}>
                  <Select
                    size="small"
                    variant="standard"
                    disableUnderline
                    value={t.status}
                    onChange={(e) => onStatusChange(t, e.target.value)}
                    disabled={readOnly}
                    inputProps={{ 'aria-label': `Status von „${t.title}“` }}
                    renderValue={(value) => <StatusChip status={value} />}
                    sx={{
                      '& .MuiSelect-select': { py: 0.5, display: 'flex', alignItems: 'center' },
                      '& .MuiSelect-select:focus': { bgcolor: 'transparent' },
                    }}
                  >
                    {TASK_STATUS.map((s) => (
                      <MenuItem key={s} value={s}>
                        <StatusChip status={s} />
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
                <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  <Tooltip title="Aufgabe bearbeiten">
                    <span>
                      <IconButton
                        onClick={() => onOpen?.(t)}
                        disabled={!onOpen}
                        aria-label={`Aufgabe „${t.title}“ bearbeiten`}
                        size="small"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

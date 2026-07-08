import { Chip } from '@mui/material';
import { statusColor } from '../../utils/formatters';

function TicketStatusBadge({ status }) {
  return <Chip size="small" label={status || '-'} color={statusColor(status)} variant={status === 'On Hold' ? 'outlined' : 'filled'} />;
}

export default TicketStatusBadge;

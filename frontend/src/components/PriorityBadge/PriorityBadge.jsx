import { Chip } from '@mui/material';
import { priorityColor } from '../../utils/formatters';

const labels = { P1: 'P1 Critical', P2: 'P2 High', P3: 'P3 Medium', P4: 'P4 Low' };

function PriorityBadge({ priority }) {
  return <Chip size="small" label={labels[priority] || priority || '-'} color={priorityColor(priority)} variant="outlined" />;
}

export default PriorityBadge;

import { Box, Button, Typography } from '@mui/material';
import { FiInbox } from 'react-icons/fi';

function EmptyState({ title = 'No records found', message = 'Try changing filters or create a new record.', actionLabel, onAction }) {
  return (
    <Box display="grid" sx={{ placeItems: 'center' }} minHeight={220} textAlign="center" color="text.secondary">
      <Box>
        <FiInbox size={34} />
        <Typography variant="h6" color="text.primary" mt={1}>{title}</Typography>
        <Typography variant="body2">{message}</Typography>
        {actionLabel && <Button sx={{ mt: 2 }} variant="contained" onClick={onAction}>{actionLabel}</Button>}
      </Box>
    </Box>
  );
}

export default EmptyState;

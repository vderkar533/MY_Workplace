import { Box, Pagination as MuiPagination, Typography } from '@mui/material';

function Pagination({ page, limit, total, onChange }) {
  const count = Math.max(Math.ceil((total || 0) / limit), 1);
  return (
    <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
      <Typography variant="body2" color="text.secondary">{total || 0} record(s)</Typography>
      <MuiPagination page={page} count={count} onChange={(_, value) => onChange(value)} color="primary" />
    </Box>
  );
}

export default Pagination;

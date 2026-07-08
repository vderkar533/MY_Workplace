import { Box, CircularProgress } from '@mui/material';

function Loader({ minHeight = 220 }) {
  return (
    <Box display="grid" minHeight={minHeight} sx={{ placeItems: 'center' }}>
      <CircularProgress size={32} />
    </Box>
  );
}

export default Loader;

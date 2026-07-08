import { TextField } from '@mui/material';
import { FiSearch } from 'react-icons/fi';

function SearchBar({ value, onChange, placeholder = 'Search' }) {
  return (
    <TextField
      size="small"
      fullWidth
      value={value || ''}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      InputProps={{ startAdornment: <FiSearch style={{ marginRight: 8, color: '#64748b' }} /> }}
    />
  );
}

export default SearchBar;

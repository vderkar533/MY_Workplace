import { MenuItem, TextField } from '@mui/material';

function CategoryDropdown({ categories = [], value, onChange, error, helperText }) {
  return (
    <TextField select sx={{ width: { xs: '100%', md: '50%' } }} label="Category" value={value || ''} onChange={(e) => onChange(e.target.value)} error={error} helperText={helperText || 'Select the HR service area for this request.'}>
      <MenuItem value="" disabled>Select category</MenuItem>
      {categories.map((category) => <MenuItem key={category.CategoryID} value={category.CategoryID}>{category.CategoryName}</MenuItem>)}
    </TextField>
  );
}

export default CategoryDropdown;

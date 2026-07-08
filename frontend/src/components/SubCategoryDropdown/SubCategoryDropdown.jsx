import { MenuItem, TextField } from '@mui/material';

function SubCategoryDropdown({ subCategories = [], value, onChange, error, helperText }) {
  return (
    <TextField select sx={{ width: { xs: '100%', md: '50%' } }} label="Sub Category" value={value || ''} onChange={(e) => onChange(e.target.value)} error={error} helperText={helperText}>
      {subCategories.map((sub) => (
        <MenuItem key={sub.SubCategoryID} value={sub.SubCategoryID}>
          {sub.SubCategoryName} · {sub.PriorityName}
        </MenuItem>
      ))}
    </TextField>
  );
}

export default SubCategoryDropdown;

import { Button, Grid, MenuItem, Paper, TextField } from '@mui/material';
import SearchBar from '../SearchBar/SearchBar';

function Filters({ filters, onChange, statuses = [], categories = [], priorities = [], onReset }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });
  return (
    <Paper sx={{ p: 2, mb: 2, border: '1px solid #e2e8f0', boxShadow: 'none' }}>
      <Grid container spacing={1.5} alignItems="center">
        <Grid size={{ xs: 12, md: 4 }}>
          <SearchBar value={filters.search} onChange={(value) => set('search', value)} placeholder="Search ticket no, subject, employee" />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField select size="small" fullWidth label="Status" value={filters.statusId || ''} onChange={(e) => set('statusId', e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {statuses.map((s) => <MenuItem key={s.StatusID} value={s.StatusID}>{s.StatusName}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField select size="small" fullWidth label="Category" value={filters.categoryId || ''} onChange={(e) => set('categoryId', e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {categories.map((c) => <MenuItem key={c.CategoryID} value={c.CategoryID}>{c.CategoryName}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField select size="small" fullWidth label="Priority" value={filters.priorityId || ''} onChange={(e) => set('priorityId', e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {priorities.map((p) => <MenuItem key={p.PriorityID} value={p.PriorityID}>{p.PriorityName}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <Button fullWidth variant="outlined" onClick={onReset}>Reset</Button>
        </Grid>
      </Grid>
    </Paper>
  );
}

export default Filters;

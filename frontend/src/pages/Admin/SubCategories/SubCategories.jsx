import { Button, Card, CardContent, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { adminApi, masterApi } from '../../../api/services';
import { useAuth } from '../../../context/AuthContext';

function SubCategories() {
  const { role } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [masters, setMasters] = useState({ categories: [], priorities: [], subCategories: [] });

  const load = () => Promise.all([masterApi.categories(), masterApi.priorities(), masterApi.subCategories()]).then(([categories, priorities, subCategories]) => {
    setMasters({ categories: categories.data || [], priorities: priorities.data || [], subCategories: subCategories.data || [] });
  });
  useEffect(() => { load(); }, []);

  const onSubmit = async (values) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to subcategories');
      return;
    }
    try {
      await adminApi.createSubCategory(values);
      toast.success('Subcategory created');
      reset();
      load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 4 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Add Subcategory</Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <TextField select label="Category" {...register('categoryId', { required: true })}>
                {masters.categories.map((c) => <MenuItem key={c.CategoryID} value={c.CategoryID}>{c.CategoryName}</MenuItem>)}
              </TextField>
              <TextField label="Subcategory Name" {...register('name', { required: true })} />
              <TextField select label="Priority" {...register('priorityId', { required: true })}>
                {masters.priorities.map((p) => <MenuItem key={p.PriorityID} value={p.PriorityID}>{p.PriorityName}</MenuItem>)}
              </TextField>
              <Button type="submit" variant="contained" disabled={role === 'Super Admin'}>Save Subcategory</Button>
            </Stack>
          </form>
        </CardContent></Card>
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Configured Subcategories</Typography>
          {masters.subCategories.map((sub) => (
            <Stack key={sub.SubCategoryID} direction="row" justifyContent="space-between" sx={{ py: 1, borderBottom: '1px solid #e2e8f0' }}>
              <Typography>{sub.SubCategoryName}</Typography>
              <Typography variant="body2" color="text.secondary">{sub.PriorityName}</Typography>
            </Stack>
          ))}
        </CardContent></Card>
      </Grid>
    </Grid>
  );
}

export default SubCategories;

import { Button, Card, CardContent, Grid, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { adminApi, masterApi } from '../../../api/services';
import EmptyState from '../../../components/EmptyState/EmptyState';
import { useAuth } from '../../../context/AuthContext';

function Categories() {
  const { role } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [categories, setCategories] = useState([]);
  const load = () => masterApi.categories().then((res) => setCategories(res.data || []));
  useEffect(() => { load(); }, []);

  const onSubmit = async (values) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to categories');
      return;
    }
    try {
      await adminApi.createCategory({ name: values.name });
      toast.success('Category created');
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
          <Typography className="section-title" mb={2}>Add Category</Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <TextField label="Category Name" {...register('name', { required: true })} />
              <Button type="submit" variant="contained" disabled={role === 'Super Admin'}>Save Category</Button>
            </Stack>
          </form>
        </CardContent></Card>
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Active Categories</Typography>
          {!categories.length ? <EmptyState /> : categories.map((cat) => (
            <Stack key={cat.CategoryID} direction="row" justifyContent="space-between" sx={{ py: 1, borderBottom: '1px solid #e2e8f0' }}>
              <Typography fontWeight={700}>{cat.CategoryName}</Typography>
              <Typography variant="body2" color="text.secondary">#{cat.CategoryID}</Typography>
            </Stack>
          ))}
        </CardContent></Card>
      </Grid>
    </Grid>
  );
}

export default Categories;

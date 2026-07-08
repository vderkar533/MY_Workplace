import { Button, Card, CardContent, Grid, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { faqApi, masterApi } from '../../../api/services';
import { useAuth } from '../../../context/AuthContext';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

function FAQAdmin() {
  const { role } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [editingFaq, setEditingFaq] = useState(null);

  const load = () => Promise.all([masterApi.categories(), faqApi.list()]).then(([c, f]) => { 
    setCategories(c.data || []); 
    setFaqs(f.data || []); 
  });

  useEffect(() => { load(); }, []);

  const onSubmit = async (values) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to FAQs');
      return;
    }
    try {
      if (editingFaq) {
        await faqApi.update(editingFaq.FAQID, values);
        toast.success('FAQ updated');
      } else {
        await faqApi.create(values);
        toast.success('FAQ created');
      }
      setEditingFaq(null);
      reset({ categoryId: '', question: '', answer: '' });
      load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleEdit = (faq) => {
    setEditingFaq(faq);
    reset({
      categoryId: faq.CategoryID,
      question: faq.Question,
      answer: faq.Answer
    });
  };

  const handleDelete = async (id) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to FAQs');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await faqApi.delete(id);
      toast.success('FAQ deleted');
      load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card>
          <CardContent>
            <Typography className="section-title" mb={2}>
              {editingFaq ? "Edit FAQ" : "Add FAQ"}
            </Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2}>
                <TextField
                  select
                  label="Category"
                  defaultValue=""
                  {...register("categoryId", { required: true })}
                >
                  {categories.map((c) => (
                    <MenuItem key={c.CategoryID} value={c.CategoryID}>
                      {c.CategoryName}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Question"
                  {...register("question", { required: true })}
                />
                <TextField
                  multiline
                  minRows={5}
                  label="Answer"
                  {...register("answer", { required: true })}
                />
                <Stack direction="row" spacing={1}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={role === "Super Admin"}
                  >
                    {editingFaq ? "Update FAQ" : "Save FAQ"}
                  </Button>
                  {editingFaq && (
                    <Button
                      variant="outlined"
                      onClick={() => {
                        setEditingFaq(null);
                        reset({ categoryId: "", question: "", answer: "" });
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </Stack>
              </Stack>
            </form>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Knowledge Articles</Typography>
          {faqs.map((faq) => (
            <Stack key={faq.FAQID} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 1.2, borderBottom: '1px solid #e2e8f0' }}>
              <div>
                <Typography fontWeight={700}>{faq.Question}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>{faq.Answer}</Typography>
                <Typography variant="caption" display="block" color="primary" sx={{ mt: 0.5 }}>Category: {faq.CategoryName}</Typography>
              </div>
              {role !== 'Super Admin' && (
                <Stack direction="row" spacing={0.5}>
                  <IconButton size="small" onClick={() => handleEdit(faq)} color="primary"><FiEdit2 /></IconButton>
                  <IconButton size="small" onClick={() => handleDelete(faq.FAQID)} color="error"><FiTrash2 /></IconButton>
                </Stack>
              )}
            </Stack>
          ))}
        </CardContent></Card>
      </Grid>
    </Grid>
  );
}

export default FAQAdmin;

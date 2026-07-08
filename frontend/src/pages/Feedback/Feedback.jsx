import { Button, Card, CardContent, Grid, Stack, TextField, Typography, Rating } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { feedbackApi } from '../../api/services';

function Feedback() {
  const { register, handleSubmit, reset, setValue } = useForm();
  const [rating, setRating] = useState(5);

  const onSubmit = async (values) => {
    try {
      await feedbackApi.create({ ...values, rating });
      toast.success('Thank you for your feedback');
      reset();
      setRating(5);
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card><CardContent>
          <Typography variant="h2">Submit CSAT Feedback</Typography>
          <Typography color="text.secondary" mb={2}>Feedback helps HR improve turnaround time and service quality.</Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <TextField label="Ticket ID" type="number" {...register('ticketId', { required: true })} />
              <Rating value={rating} onChange={(_, value) => { setRating(value || 1); setValue('rating', value || 1); }} />
              <TextField multiline minRows={4} label="Comments" {...register('comments')} />
              <Button type="submit" variant="contained">Submit Feedback</Button>
            </Stack>
          </form>
        </CardContent></Card>
      </Grid>
    </Grid>
  );
}

export default Feedback;

import { Button, Card, CardContent, Grid, Stack, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { adminApi } from '../../../api/services';

const settings = [
  ['AUTO_CLOSE_DAYS', 'Resolved tickets auto-close after days'],
  ['REOPEN_ALLOWED_DAYS', 'Employee reopen window in days'],
  ['SLA_WARNING_MINUTES', 'SLA warning before breach in minutes'],
  ['ESCALATION_LEVEL_1', 'Escalate to HR Executive'],
  ['ESCALATION_LEVEL_2', 'Escalate to HR Manager'],
  ['ESCALATION_LEVEL_3', 'Escalate to HR Head'],
  ['EMAIL_TEMPLATE_USER_CREATION', 'Temporary password and OTP email template'],
  ['EMAIL_TEMPLATE_TICKET_UPDATE', 'Ticket status update email template'],
  ['EMAIL_TEMPLATE_SLA_ALERT', 'SLA and escalation alert email template'],
  ['WHATSAPP_FUTURE_ENABLED', 'Future WhatsApp notification support flag']
];

function Settings() {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = async (values) => {
    try {
      await adminApi.config(values);
      toast.success('Setting saved');
      reset();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Update Configuration</Typography>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <TextField select native label="Key" InputLabelProps={{ shrink: true }} {...register('key', { required: true })}>
                <option value=""></option>
                {settings.map(([key]) => <option key={key} value={key}>{key}</option>)}
              </TextField>
              <TextField label="Value" {...register('value', { required: true })} />
              <TextField label="Description" {...register('description')} />
              <Button type="submit" variant="contained">Save Setting</Button>
            </Stack>
          </form>
        </CardContent></Card>
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Card><CardContent>
          <Typography className="section-title" mb={2}>Configurable Items</Typography>
          {settings.map(([key, desc]) => <Typography key={key} sx={{ py: 1, borderBottom: '1px solid #e2e8f0' }}><strong>{key}</strong> · {desc}</Typography>)}
        </CardContent></Card>
      </Grid>
    </Grid>
  );
}

export default Settings;

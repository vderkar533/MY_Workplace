import { Button, Card, CardContent, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { masterApi, ticketApi } from '../../../api/services';
import Loader from '../../../components/Loader/Loader';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import TicketStatusBadge from '../../../components/TicketStatusBadge/TicketStatusBadge';
import TicketTimeline from '../../../components/TicketTimeline/TicketTimeline';
import { formatDate } from '../../../utils/formatters';
import { useAuth } from '../../../context/AuthContext';

function UpdateTicket() {
  const { id } = useParams();
  const { role } = useAuth();
  const { register, handleSubmit, reset } = useForm();
  const [ticket, setTicket] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  const loadTicket = () => {
    Promise.all([ticketApi.get(id), ticketApi.history(id), masterApi.statuses()]).then(([ticketRes, historyRes, statusRes]) => {
      const ticketData = ticketRes.data;
      setTicket(ticketData);
      setHistory(historyRes.data || []);
      
      const isResolved = ticketData.StatusName === 'Resolved';
      const isApproved = ticketData.CloseApproved;
      const allowedStatuses = statusRes.data || [];
      const filtered = allowedStatuses.filter((s) => {
        if (s.StatusName === 'Reopened') return false;
        if (s.StatusName === 'Closed' && !isResolved && !isApproved) return false;
        return true;
      });
      setStatuses(filtered);
      reset({ statusId: ticketData.StatusID, remarks: '' });
    });
  };

  useEffect(() => {
    loadTicket();
  }, [id]);

  const handleRequestClose = async (remarks) => {
    try {
      await ticketApi.requestClose(id, { remarks: remarks || 'Requested direct closure' });
      toast.success('Direct closure request submitted to superior');
      loadTicket();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleApproveClose = async (remarks) => {
    try {
      await ticketApi.approveClose(id, { remarks: remarks || 'Approved direct closure' });
      toast.success('Direct closure approved. Close option is now available.');
      loadTicket();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const onSubmit = async (values) => {
    if (values.statusId === 'request_close') {
      await handleRequestClose(values.remarks);
      return;
    }
    if (values.statusId === 'approve_close') {
      await handleApproveClose(values.remarks);
      return;
    }
    if (values.statusId === 'request_close_pending') {
      return;
    }
    try {
      await ticketApi.status(id, values);
      toast.success('Ticket updated');
      navigate(`/tickets/${id}`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!ticket) return <Loader />;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" mb={2}>
              <div>
                <Typography variant="h2">{ticket.TicketNumber}</Typography>
                <Typography color="text.secondary">{ticket.Subject}</Typography>
              </div>
              <Stack direction="row" spacing={1}><PriorityBadge priority={ticket.PriorityName} /><TicketStatusBadge status={ticket.StatusName} /></Stack>
            </Stack>
            <Grid container spacing={1.5} mb={2}>
              <Grid size={{ xs: 12, sm: 6 }}><Typography variant="caption">Employee</Typography><Typography fontWeight={700}>{ticket.EmployeeName}</Typography></Grid>
              <Grid size={{ xs: 12, sm: 6 }}><Typography variant="caption">Resolution Due</Typography><Typography fontWeight={700}>{formatDate(ticket.ResolutionDue)}</Typography></Grid>
              <Grid size={12}><Typography variant="caption">Description</Typography><Typography>{ticket.Description || '-'}</Typography></Grid>
            </Grid>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack spacing={2}>
                <TextField select label="New Status" defaultValue={ticket.StatusID} {...register('statusId', { required: true })}>
                  {statuses.map((status) => <MenuItem key={status.StatusID} value={status.StatusID}>{status.StatusName}</MenuItem>)}
                  
                  {ticket.StatusName !== 'Resolved' && ticket.StatusName !== 'Closed' && !ticket.CloseApproved && (
                    !ticket.CloseApprovalPending ? (
                      <MenuItem value="request_close" sx={{ color: 'warning.dark', fontWeight: 600 }}>
                        Closed (Request Approval)
                      </MenuItem>
                    ) : (
                      [
                        <MenuItem key="pending" value="request_close_pending" disabled>
                          Closed (Approval Pending...)
                        </MenuItem>,
                        ['HR Head', 'HR Manager'].includes(role) && (
                          <MenuItem key="approve" value="approve_close" sx={{ color: 'success.main', fontWeight: 600 }}>
                            Approve Direct Closure
                          </MenuItem>
                        )
                      ].filter(Boolean)
                    )
                  )}
                </TextField>
                <TextField multiline minRows={4} label="Remarks" {...register('remarks')} />
                <Button type="submit" variant="contained">Update Ticket</Button>
              </Stack>
            </form>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}><TicketTimeline history={history} /></Grid>
    </Grid>
  );
}

export default UpdateTicket;

import { Button, Card, CardContent, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ticketApi } from '../../../api/services';
import Loader from '../../../components/Loader/Loader';
import PriorityBadge from '../../../components/PriorityBadge/PriorityBadge';
import TicketStatusBadge from '../../../components/TicketStatusBadge/TicketStatusBadge';
import TicketTimeline from '../../../components/TicketTimeline/TicketTimeline';
import { confirmDialog } from '../../../components/ConfirmDialog/ConfirmDialog';
import { formatDate } from '../../../utils/formatters';
import { useAuth } from '../../../context/AuthContext';

function TicketDetails() {
  const { id } = useParams();
  const { role } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [history, setHistory] = useState([]);

  const load = () => {
    Promise.all([ticketApi.get(id), ticketApi.history(id)]).then(([t, h]) => {
      const ticketData = t.data;
      setTicket(ticketData);
      setHistory(h.data || []);
    });
  };

  useEffect(load, [id]);



  const reopen = async () => {
    if (!(await confirmDialog({ title: 'Reopen ticket?', text: 'The ticket will move back to Reopened status.', confirmButtonText: 'Reopen' }))) return;
    try {
      await ticketApi.reopen(id, { remarks: 'Reopened by employee' });
      toast.success('Ticket reopened');
      load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!ticket) return <Loader />;

  const fields = [
    ['Ticket Number', ticket.TicketNumber],
    ['Employee', ticket.EmployeeName],
    ['Category', ticket.CategoryName],
    ['Sub Category', ticket.SubCategoryName],
    ['Assigned To', ticket.AssignedToName || ticket.AssignedTo],
    ['Created', formatDate(ticket.CreatedDate)],
    ['Response Due', formatDate(ticket.ResponseDue)],
    ['Resolution Due', formatDate(ticket.ResolutionDue)]
  ];
  const resolutionDue = ticket.ResolutionDue ? new Date(ticket.ResolutionDue) : null;
  const created = ticket.CreatedDate ? new Date(ticket.CreatedDate) : null;
  const now = new Date();
  const totalWindow = created && resolutionDue ? resolutionDue.getTime() - created.getTime() : 0;
  const elapsed = created ? now.getTime() - created.getTime() : 0;
  const slaProgress = totalWindow > 0 ? Math.min(100, Math.max(0, (elapsed / totalWindow) * 100)) : 0;
  const remainingHours = resolutionDue ? Math.ceil((resolutionDue.getTime() - now.getTime()) / 36e5) : null;
  const slaState = ticket.SLABreached || remainingHours < 0 ? 'Breached' : remainingHours <= 4 ? 'Near Breach' : 'Within SLA';

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          <CardContent>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
              <div>
                <Typography variant="h2">{ticket.Subject}</Typography>
                <Typography color="text.secondary">{ticket.TicketNumber}</Typography>
              </div>
              <Stack direction="row" spacing={1}><PriorityBadge priority={ticket.PriorityName} /><TicketStatusBadge status={ticket.StatusName} /></Stack>
            </Stack>
            <Typography whiteSpace="pre-wrap">{ticket.Description || '-'}</Typography>
            
            {ticket.attachments && ticket.attachments.length > 0 && (
              <Stack spacing={1} sx={{ mt: 3, pt: 2, borderTop: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  Attachments ({ticket.attachments.length})
                </Typography>
                <Stack spacing={1}>
                  {ticket.attachments.map((att) => {
                    const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
                    const uploadBase = apiBase.endsWith('/api') ? apiBase.slice(0, -4) : apiBase;
                    const url = `${uploadBase}/uploads/tickets/${att.FileName}`;
                    return (
                      <Stack key={att.AttachmentID} direction="row" alignItems="center" spacing={1}>
                        <Typography 
                          component="a" 
                          href={url}
                          target="_blank" 
                          rel="noopener noreferrer"
                          sx={{ 
                            fontSize: '0.85rem', 
                            color: 'primary.main', 
                            textDecoration: 'none',
                            fontWeight: 500,
                            '&:hover': { textDecoration: 'underline' }
                          }}
                        >
                          {att.OriginalName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ({Math.round(att.FileSize / 1024)} KB)
                        </Typography>
                      </Stack>
                    );
                  })}
                </Stack>
              </Stack>
            )}

            {role === 'Employee' && ['Resolved', 'Closed'].includes(ticket.StatusName) && <Button sx={{ mt: 2 }} variant="outlined" onClick={reopen}>Reopen Ticket</Button>}
          </CardContent>
        </Card>
        <Grid container spacing={1.5} mt={0.5}>
          <Grid size={12}>
            <Card>
              <CardContent>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1} mb={1}>
                  <div>
                    <Typography className="section-title">SLA Management</Typography>
                    <Typography variant="body2" color="text.secondary">Response due {formatDate(ticket.ResponseDue)} | Resolution due {formatDate(ticket.ResolutionDue)}</Typography>
                  </div>
                  <Typography fontWeight={800} color={slaState === 'Breached' ? 'error' : slaState === 'Near Breach' ? 'warning.main' : 'success.main'}>{slaState}</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={slaProgress} color={slaState === 'Breached' ? 'error' : slaState === 'Near Breach' ? 'warning' : 'success'} />
                <Typography variant="body2" color="text.secondary" mt={1}>
                  {remainingHours === null ? 'SLA countdown unavailable' : remainingHours >= 0 ? `${remainingHours} hour(s) remaining` : `${Math.abs(remainingHours)} hour(s) overdue`}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          {fields.map(([label, value]) => (
            <Grid size={{ xs: 12, sm: 6 }} key={label}>
              <Card><CardContent><Typography variant="caption" color="text.secondary">{label}</Typography><Typography fontWeight={700}>{value || '-'}</Typography></CardContent></Card>
            </Grid>
          ))}
        </Grid>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <TicketTimeline history={history} />
      </Grid>

    </Grid>
  );
}

export default TicketDetails;

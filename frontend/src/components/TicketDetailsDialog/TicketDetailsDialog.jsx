import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Card, CardContent, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { ticketApi } from '../../api/services';
import Loader from '../Loader/Loader';
import PriorityBadge from '../PriorityBadge/PriorityBadge';
import TicketStatusBadge from '../TicketStatusBadge/TicketStatusBadge';
import TicketTimeline from '../TicketTimeline/TicketTimeline';
import { confirmDialog } from '../ConfirmDialog/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

function TicketDetailsDialog({ ticketId, open, onClose, onRefresh }) {
  const { role } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const load = useCallback(() => {
    if (!ticketId) return;
    setLoading(true);
    Promise.all([ticketApi.get(ticketId), ticketApi.history(ticketId)])
      .then(([t, h]) => {
        setTicket(t.data);
        setHistory(h.data || []);
      })
      .catch((error) => {
        toast.error('Failed to load ticket details');
        console.error(error);
      })
      .finally(() => setLoading(false));
  }, [ticketId]);

  useEffect(() => {
    if (open && ticketId) {
      load();
      setHasChanges(false);
    } else {
      setTicket(null);
      setHistory([]);
    }
  }, [ticketId, open, load]);

  const reopen = async () => {
    if (!(await confirmDialog({ title: 'Reopen ticket?', text: 'The ticket will move back to Reopened status.', confirmButtonText: 'Reopen' }))) return;
    try {
      await ticketApi.reopen(ticketId, { remarks: 'Reopened by employee via quick view' });
      toast.success('Ticket reopened');
      setHasChanges(true);
      load();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleClose = () => {
    onClose();
    if (hasChanges && onRefresh) {
      onRefresh();
    } else if (hasChanges) {
      window.location.reload();
    }
  };

  if (!open) return null;

  const resolutionDue = ticket?.ResolutionDue ? new Date(ticket.ResolutionDue) : null;
  const created = ticket?.CreatedDate ? new Date(ticket.CreatedDate) : null;
  const now = new Date();
  const totalWindow = created && resolutionDue ? resolutionDue.getTime() - created.getTime() : 0;
  const elapsed = created ? now.getTime() - created.getTime() : 0;
  const slaProgress = totalWindow > 0 ? Math.min(100, Math.max(0, (elapsed / totalWindow) * 100)) : 0;
  const remainingHours = resolutionDue ? Math.ceil((resolutionDue.getTime() - now.getTime()) / 36e5) : null;
  const slaState = ticket?.SLABreached || remainingHours < 0 ? 'Breached' : remainingHours <= 4 ? 'Near Breach' : 'Within SLA';

  const fields = ticket ? [
    ['Ticket Number', ticket.TicketNumber],
    ['Employee', ticket.EmployeeName],
    ['Category', ticket.CategoryName],
    ['Sub Category', ticket.SubCategoryName],
    ['Assigned To', ticket.AssignedToName || ticket.AssignedTo],
    ['Created', formatDate(ticket.CreatedDate)],
    ['Response Due', formatDate(ticket.ResponseDue)],
    ['Resolution Due', formatDate(ticket.ResolutionDue)]
  ] : [];

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="lg" 
      fullWidth 
      scroll="body"
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
        }
      }}
    >
      <DialogTitle sx={{ m: 0, p: 3, borderBottom: '1px solid #e2e8f0' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack spacing={0.5}>
            {ticket && (
              <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" gap={1}>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary' }}>
                  {ticket.Subject}
                </Typography>
                <PriorityBadge priority={ticket.PriorityName} />
                <TicketStatusBadge status={ticket.StatusName} />
              </Stack>
            )}
            <Typography variant="body2" color="text.secondary">
              Ticket Quick View {ticket ? `· ${ticket.TicketNumber}` : ''}
            </Typography>
          </Stack>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: 3, bgcolor: '#f8fafc' }}>
        {loading || !ticket ? (
          <Loader minHeight={300} />
        ) : (
          <Grid container spacing={3} mt={-1}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Stack spacing={3}>
                <Card sx={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                      Description
                    </Typography>
                    <Typography whiteSpace="pre-wrap" variant="body1" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                      {ticket.Description || 'No description provided.'}
                    </Typography>
                    
                    {ticket.attachments && ticket.attachments.length > 0 && (
                      <Stack spacing={1.5} sx={{ mt: 3, pt: 2.5, borderTop: '1px solid #e2e8f0' }}>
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
                  </CardContent>
                </Card>

                <Card sx={{ boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={1} mb={1.5}>
                      <div>
                        <Typography className="section-title">SLA Management</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Response due {formatDate(ticket.ResponseDue)} | Resolution due {formatDate(ticket.ResolutionDue)}
                        </Typography>
                      </div>
                      <Typography fontWeight={800} color={slaState === 'Breached' ? 'error' : slaState === 'Near Breach' ? 'warning.main' : 'success.main'}>
                        {slaState}
                      </Typography>
                    </Stack>
                    <LinearProgress 
                      variant="determinate" 
                      value={slaProgress} 
                      color={slaState === 'Breached' ? 'error' : slaState === 'Near Breach' ? 'warning' : 'success'} 
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                    <Typography variant="body2" color="text.secondary" mt={1}>
                      {remainingHours === null ? 'SLA countdown unavailable' : remainingHours >= 0 ? `${remainingHours} hour(s) remaining` : `${Math.abs(remainingHours)} hour(s) overdue`}
                    </Typography>
                  </CardContent>
                </Card>

                <Grid container spacing={2}>
                  {fields.map(([label, value]) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={label}>
                      <Card sx={{ boxShadow: 'none', border: '1px solid #e2e8f0', height: '100%' }}>
                        <CardContent sx={{ p: 2 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                            {label}
                          </Typography>
                          <Typography fontWeight={700} variant="body2">
                            {value || '-'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TicketTimeline history={history} />
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, borderTop: '1px solid #e2e8f0', justifyContent: 'space-between' }}>
        <div>
          {ticket && role === 'Employee' && ['Resolved', 'Closed'].includes(ticket.StatusName) && (
            <Button variant="outlined" color="primary" onClick={reopen}>
              Reopen Ticket
            </Button>
          )}
        </div>
        <Button variant="contained" onClick={handleClose} sx={{ minWidth: 100 }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default TicketDetailsDialog;

import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { ticketApi } from '../../../api/services';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Loader from '../../../components/Loader/Loader';
import TicketTable from '../../../components/TicketTable/TicketTable';
import { escalationLevels } from '../../../constants/brdData';

function Escalations() {
  const [tickets, setTickets] = useState(null);

  const handleRefresh = () => {
    ticketApi.list({ page: 1, limit: 100, sortBy: 'ResolutionDue', sortOrder: 'ASC' }).then((res) => {
      setTickets((res.data || []).filter((ticket) => ticket.SLABreached || new Date(ticket.ResolutionDue) < new Date()));
    }).catch(() => setTickets([]));
  };

  useEffect(() => {
    handleRefresh();
  }, []);

  if (!tickets) return <Loader />;

  return (
    <Stack spacing={2}>
      <Card>
        <CardContent>
          <Typography className="section-title">Escalation Queue</Typography>
          <Typography variant="body2" color="text.secondary">Tickets with breached or overdue SLA requiring manager attention.</Typography>
        </CardContent>
      </Card>
      <Grid container spacing={2}>
        {escalationLevels.map((level) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={level.level}>
            <Card>
              <CardContent>
                <Typography fontWeight={800}>{level.level}</Typography>
                <Typography color="primary" fontWeight={700}>{level.owner}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {tickets.length ? <TicketTable tickets={tickets} updatePath={(ticket) => `/hr-executive/tickets/${ticket.TicketID}/update`} onRefresh={handleRefresh} /> : <EmptyState title="No escalations" message="SLA escalation tickets will appear here." />}
    </Stack>
  );
}

export default Escalations;

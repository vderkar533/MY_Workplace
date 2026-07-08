import { Card, CardContent, List, ListItem, ListItemText, Typography } from '@mui/material';
import { formatDate } from '../../utils/formatters';

function TicketTimeline({ history = [] }) {
  return (
    <Card>
      <CardContent>
        <Typography className="section-title" mb={1}>Ticket Timeline</Typography>
        <List dense>
          {history.map((item) => (
            <ListItem key={item.HistoryID} divider>
              <ListItemText
                primary={`${item.OldStatusName || 'Created'} → ${item.NewStatusName || '-'}`}
                secondary={`${item.Remarks || 'Status updated'} · ${item.ChangedByName || item.ChangedBy || 'System'} · ${formatDate(item.ChangedDate)}`}
              />
            </ListItem>
          ))}
          {!history.length && <Typography variant="body2" color="text.secondary">No history available.</Typography>}
        </List>
      </CardContent>
    </Card>
  );
}

export default TicketTimeline;

import { IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from '@mui/material';
import { useState } from 'react';
import { FiEye, FiEdit3 } from 'react-icons/fi';
import PriorityBadge from '../PriorityBadge/PriorityBadge';
import TicketStatusBadge from '../TicketStatusBadge/TicketStatusBadge';
import EmptyState from '../EmptyState/EmptyState';
import { formatDate } from '../../utils/formatters';
import TicketDetailsDialog from '../TicketDetailsDialog/TicketDetailsDialog';
import UpdateTicketDialog from '../UpdateTicketDialog/UpdateTicketDialog';

function TicketTable({ tickets = [], updatePath, onRefresh }) {
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [selectedUpdateTicketId, setSelectedUpdateTicketId] = useState(null);

  if (!tickets.length) return <EmptyState title="No tickets found" message="Tickets matching your filters will appear here." />;

  return (
    <TableContainer component={Paper} sx={{ border: '1px solid #e2e8f0', boxShadow: 'none' }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Ticket No</TableCell>
            <TableCell>Subject</TableCell>
            <TableCell>Employee</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Resolution Due</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow hover key={ticket.TicketID}>
              <TableCell sx={{ fontWeight: 700 }}>{ticket.TicketNumber}</TableCell>
              <TableCell>{ticket.Subject}</TableCell>
              <TableCell>{ticket.EmployeeName || ticket.EmployeeID}</TableCell>
              <TableCell>{ticket.CategoryName}</TableCell>
              <TableCell><PriorityBadge priority={ticket.PriorityName} /></TableCell>
              <TableCell><TicketStatusBadge status={ticket.StatusName} /></TableCell>
              <TableCell>{formatDate(ticket.ResolutionDue)}</TableCell>
              <TableCell align="right">
                <Tooltip title="View details">
                  <IconButton size="small" onClick={() => setSelectedTicketId(ticket.TicketID)}><FiEye /></IconButton>
                </Tooltip>
                {updatePath && (
                  <Tooltip title="Update ticket">
                    <IconButton size="small" onClick={() => setSelectedUpdateTicketId(ticket.TicketID)}><FiEdit3 /></IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <TicketDetailsDialog 
        ticketId={selectedTicketId} 
        open={!!selectedTicketId} 
        onClose={() => setSelectedTicketId(null)} 
        onRefresh={onRefresh} 
      />
      <UpdateTicketDialog 
        ticketId={selectedUpdateTicketId} 
        open={!!selectedUpdateTicketId} 
        onClose={() => setSelectedUpdateTicketId(null)} 
        onRefresh={onRefresh} 
      />
    </TableContainer>
  );
}

export default TicketTable;

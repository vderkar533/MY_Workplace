import dayjs from 'dayjs';

export const formatDate = (date) => (date ? dayjs(date).format('DD MMM YYYY, hh:mm A') : '-');
export const compactNumber = (value) => {
  if (typeof value === 'string' && isNaN(Number(value))) return value;
  return Number(value || 0).toLocaleString('en-IN');
};

export const statusColor = (status) => ({
  Open: 'info',
  Assigned: 'secondary',
  'In Progress': 'warning',
  'On Hold': 'default',
  Resolved: 'success',
  Closed: 'success',
  Reopened: 'error'
}[status] || 'default');

export const priorityColor = (priority) => ({
  P1: 'error',
  P2: 'warning',
  P3: 'info',
  P4: 'success'
}[priority] || 'default');

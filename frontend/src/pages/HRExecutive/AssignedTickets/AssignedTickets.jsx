import { Stack } from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import { masterApi, ticketApi } from '../../../api/services';
import Filters from '../../../components/Filters/Filters';
import Loader from '../../../components/Loader/Loader';
import Pagination from '../../../components/Pagination/Pagination';
import TicketTable from '../../../components/TicketTable/TicketTable';

function AssignedTickets() {
  const [tickets, setTickets] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 20, total: 0 });
  const [filters, setFilters] = useState({ page: 1, limit: 20 });
  const [masters, setMasters] = useState({ statuses: [], categories: [], priorities: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([masterApi.statuses(), masterApi.categories(), masterApi.priorities()]).then(([statuses, categories, priorities]) => {
      setMasters({ statuses: statuses.data || [], categories: categories.data || [], priorities: priorities.data || [] });
    });
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    ticketApi.list(filters).then((res) => {
      setTickets(res.data || []);
      setMeta(res.meta || { page: 1, limit: 20, total: 0 });
    }).finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  return (
    <Stack>
      <Filters filters={filters} onChange={(v) => setFilters({ ...v, page: 1 })} {...masters} onReset={() => setFilters({ page: 1, limit: 20 })} />
      {loading ? <Loader /> : <TicketTable tickets={tickets} updatePath={(ticket) => `/hr-executive/tickets/${ticket.TicketID}/update`} onRefresh={handleRefresh} />}
      <Pagination {...meta} onChange={(page) => setFilters({ ...filters, page })} />
    </Stack>
  );
}

export default AssignedTickets;

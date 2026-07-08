import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiAlertCircle, FiCheckCircle, FiClock, FiFileText, FiTrendingUp, FiBarChart2 } from 'react-icons/fi';
import { dashboardApi, reportUrls } from '../../api/services';
import DashboardCards from '../../components/DashboardCards/DashboardCards';
import { DashboardCharts } from '../../components/Charts/Charts';
import Loader from '../../components/Loader/Loader';
import { useAuth } from '../../context/AuthContext';

function Dashboard() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (role === 'Employee') {
      navigate('/tickets/create', { replace: true });
      return;
    }
    dashboardApi.me().then((res) => setMetrics(res.data)).catch(() => setMetrics({ counts: {}, categoryDistribution: [], csat: {} }));
  }, [role, navigate]);

  if (!metrics) return <Loader />;

  const counts = metrics.counts || {};
  const currentRole = role || 'Employee';
  const roleCards = {
    Employee: [
      { label: 'Open Tickets', value: counts.open ?? 0, icon: FiFileText, helper: 'Raised and awaiting HR action' },
      { label: 'Pending Tickets', value: (Number(counts.assigned) || 0) + (Number(counts.inProgress) || 0), icon: FiClock, helper: 'Assigned or in progress' },
      { label: 'Resolved Tickets', value: counts.resolved ?? 0, icon: FiCheckCircle, helper: 'Ready for closure or feedback' },
      { label: 'CSAT Score', value: metrics.csat?.averageRating !== undefined && metrics.csat?.averageRating !== null ? `${metrics.csat.averageRating} / 5` : 'N/A', icon: FiTrendingUp, helper: `${metrics.csat?.responses ?? 0} response(s)` }
    ],
    'HR Executive': [
      { label: 'Assigned Tickets', value: counts.assigned ?? 0, icon: FiFileText, helper: 'Owned by you today' },
      { label: 'Pending Tickets', value: counts.inProgress ?? 0, icon: FiClock, helper: 'Need action or comment' },
      { label: 'Overdue Tickets', value: counts.overdue ?? 0, icon: FiAlertCircle, helper: 'Past resolution SLA' },
      { label: "Today's Workload", value: counts.today ?? 0, icon: FiTrendingUp, helper: 'Due or newly assigned today' }
    ],
    'HR Manager': [
      { label: 'Department Performance', value: counts.slaCompliance !== undefined && counts.slaCompliance !== null ? `${counts.slaCompliance}%` : '100%', icon: FiTrendingUp, helper: 'SLA compliance percentage' },
      { label: 'Executive Performance', value: metrics.executivesCount ?? 0, icon: FiFileText, helper: 'Active executives tracked' },
      { label: 'Escalations', value: counts.overdue ?? 0, icon: FiAlertCircle, helper: 'Manager intervention queue' },
      { label: 'CSAT Avg', value: metrics.csat?.averageRating !== undefined && metrics.csat?.averageRating !== null ? `${metrics.csat.averageRating} / 5` : 'N/A', icon: FiCheckCircle, helper: 'Executive-wise satisfaction' }
    ],
    'HR Head': [
      { label: 'Organization Summary', value: counts.total ?? 0, icon: FiFileText, helper: 'Tickets across LMEL' },
      { label: 'SLA Compliance', value: counts.slaCompliance !== undefined && counts.slaCompliance !== null ? `${counts.slaCompliance}%` : '100%', icon: FiTrendingUp, helper: 'Monthly compliance percentage' },
      { label: 'Escalations In Progress', value: metrics.escalationsCount ?? 0, icon: FiAlertCircle, helper: 'Unresolved escalated tickets' },
      { label: 'CSAT', value: metrics.csat?.averageRating !== undefined && metrics.csat?.averageRating !== null ? `${metrics.csat.averageRating} / 5` : 'N/A', icon: FiCheckCircle, helper: 'Organization satisfaction' }
    ],
    Admin: [
      { label: 'User Statistics', value: metrics.employeesCount ?? 0, icon: FiFileText, helper: 'Employee master and HR users' },
      { label: 'Ticket Statistics', value: counts.total ?? 0, icon: FiTrendingUp, helper: 'Visible system volume' },
      { label: 'Audit Summary', value: metrics.auditCount ?? 0, icon: FiAlertCircle, helper: 'Recent tracked events' },
      { label: 'Login Statistics', value: metrics.loginCount ?? 0, icon: FiCheckCircle, helper: 'Successful logins this month' }
    ],
    'Super Admin': [
      { label: 'Global Analytics', value: counts.total ?? 0, icon: FiTrendingUp, helper: 'Every dashboard and ticket' },
      { label: 'Server Status', value: 96, icon: FiCheckCircle, helper: 'API health percentage' },
      { label: 'Email Queue', value: 0, icon: FiClock, helper: 'Pending outbound events' },
      { label: 'System Alerts', value: counts.nearBreach ?? 0, icon: FiAlertCircle, helper: 'Configuration and SLA warnings' }
    ]
  };
  const cards = roleCards[currentRole] || roleCards.Employee;

  return (
    <Stack spacing={2}>
      <DashboardCards cards={cards} />
      <DashboardCharts metrics={metrics} />
      {role === 'HR Head' && (
        <Card sx={{ mt: 2 }}><CardContent>
          <Typography className="section-title" mb={2}>Quick Reports & Compliance Logs</Typography>
          <br></br>
          <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', gap: 1.5 }}>
            <Button variant="contained" component="a" href={reportUrls.excel} target="_blank" rel="noopener noreferrer" startIcon={<FiFileText />}>Export Excel Summary</Button>
            <Button variant="contained" component="a" href={reportUrls.pdf} target="_blank" rel="noopener noreferrer" startIcon={<FiFileText />}>Export PDF Report</Button>
            <Button variant="outlined" onClick={() => navigate('/admin/reports')} startIcon={<FiBarChart2 />}>View Reports & Compliance Logs</Button>
          </Stack>
        </CardContent></Card>
      )}
    </Stack>
  );
}

export default Dashboard;

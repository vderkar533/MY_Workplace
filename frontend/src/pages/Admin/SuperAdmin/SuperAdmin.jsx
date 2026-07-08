import { Card, CardContent, Grid, LinearProgress, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { FiActivity, FiDatabase, FiMail, FiShield, FiUsers } from 'react-icons/fi';
import DashboardCards from '../../../components/DashboardCards/DashboardCards';

const cards = [
  { label: 'Global Tickets', value: 4280, helper: 'All plants and business units', icon: FiDatabase },
  { label: 'Active Users', value: 2164, helper: 'Employees and HR profiles', icon: FiUsers },
  { label: 'Audit Events', value: 982, helper: 'Last 30 days', icon: FiShield },
  { label: 'Email Queue', value: 18, helper: 'Pending notifications', icon: FiMail }
];

const configRows = [
  ['Roles & Permissions', 'Healthy', 'Permission hierarchy active for HR Head, Manager, Executive and Admin'],
  ['Workflow Engine', 'Healthy', '56 subcategory assignment rules configured'],
  ['SLA Scheduler', 'Watching', '12 tickets near breach in the next hour'],
  ['Email Service', 'Queueing', 'User creation, OTP, escalation, reset and ticket update templates enabled'],
  ['Audit Logging', 'Healthy', 'Login history and configuration events are being tracked']
];

function SuperAdmin() {
  return (
    <Stack spacing={2}>
      <DashboardCards cards={cards} />
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography className="section-title" mb={2}>System Configuration</Typography>
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Area</TableCell><TableCell>Status</TableCell><TableCell>Coverage</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {configRows.map(([area, status, detail]) => (
                    <TableRow hover key={area}>
                      <TableCell sx={{ fontWeight: 700 }}>{area}</TableCell>
                      <TableCell>{status}</TableCell>
                      <TableCell>{detail}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <FiActivity />
                <Typography className="section-title">Server Status</Typography>
              </Stack>
              {[
                ['API Health', 96],
                ['Database Pool', 74],
                ['Notification Worker', 82],
                ['Report Queue', 68]
              ].map(([label, value]) => (
                <Stack spacing={0.6} mb={1.5} key={label}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2">{label}</Typography>
                    <Typography variant="body2" fontWeight={700}>{value}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={value} />
                </Stack>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
}

export default SuperAdmin;

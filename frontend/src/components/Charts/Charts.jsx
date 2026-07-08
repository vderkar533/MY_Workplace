import { Card, CardContent, Grid, Typography } from '@mui/material';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

function CategoryDistributionChart({ data = [] }) {
  return (
    <Card>
      <CardContent>
        <Typography className="section-title" mb={2}>Category Distribution</Typography>
        <Doughnut
          data={{
            labels: data.map((item) => item.CategoryName),
            datasets: [{ data: data.map((item) => item.total), backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#0ea5e9', '#f97316', '#d946ef', '#84cc16', '#06b6d4'] }]
          }}
        />
      </CardContent>
    </Card>
  );
}

export function DashboardCharts({ metrics }) {
  return (
    <Grid container spacing={2} justifyContent="center">
      <Grid size={{ xs: 12, md: 6, lg: 5 }}>
        <CategoryDistributionChart data={metrics?.categoryDistribution} />
      </Grid>
    </Grid>
  );
}

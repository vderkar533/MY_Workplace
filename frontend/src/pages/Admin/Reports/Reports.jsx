import { Button, Card, CardContent, Grid, Typography } from '@mui/material';
import { FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { reportApi } from '../../../api/services';

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function Reports() {
  const download = async (type) => {
    try {
      const loaders = { excel: reportApi.excel, pdf: reportApi.pdf, csv: reportApi.csv };
      const response = await loaders[type]();
      saveBlob(response, `hr-ticket-report.${type === 'excel' ? 'xlsx' : type}`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const exportCards = [
    { title: 'Ticket Report - Excel', body: 'Filtered operational ticket data for further analysis.', type: 'excel', icon: FiDownload },
    { title: 'Ticket Report - PDF', body: 'Printable management report for HR reviews.', type: 'pdf', icon: FiDownload }
  ];

  return (
    <Grid container spacing={2}>
      {exportCards.map((report) => {
        const Icon = report.icon;
        return (
          <Grid size={{ xs: 12, md: 6 }} key={report.title}>
            <Card>
              <CardContent>
                <Typography variant="h3">{report.title}</Typography>
                <Typography color="text.secondary" my={1}>{report.body}</Typography>
                <Button variant="contained" startIcon={<Icon />} onClick={() => download(report.type)}>Export</Button>
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
}

export default Reports;

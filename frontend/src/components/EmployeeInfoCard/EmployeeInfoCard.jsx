import { Card, CardContent, Grid, Typography } from '@mui/material';

function EmployeeInfoCard({ employee }) {
  const fields = [
    ['Employee ID', employee?.EmployeeID],
    ['Name', employee?.EmployeeName],
    ['Email', employee?.Email],
    ['Department Name', employee?.DepartmentName || employee?.departmentName || employee?.departmentname],
    ['Grade Code', employee?.GradeCode || employee?.gradeCode || employee?.gradecode],
    ['Grade Title', employee?.GradeTitle || employee?.gradeTitle || employee?.gradetitle || employee?.gradetirle],
    ['Mobile No.', employee?.Mobile || employee?.mobile]
  ];
  return (
    <Card>
      <CardContent>
        <Typography className="section-title" mb={2}>Employee Information</Typography>
        <Grid container spacing={1.5}>
          {fields.map(([label, value]) => (
            <Grid item xs={12} sm={6} md={4} key={label}>
              <Typography variant="caption" color="text.secondary">{label}</Typography>
              <Typography variant="body2" fontWeight={700}>{value || '-'}</Typography>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
}

export default EmployeeInfoCard;

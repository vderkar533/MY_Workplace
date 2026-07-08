import { Button, Card, CardContent, Grid, MenuItem, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { FiDownload } from 'react-icons/fi';
import { adminApi, employeeApi } from '../../../api/services';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Loader from '../../../components/Loader/Loader';
import { formatDate } from '../../../utils/formatters';
import { toast } from 'react-toastify';

const filterKeys = ['EmployeeID', 'EmployeeName', 'DepartmentName', 'GradeCode', 'GradeTitle', 'Mobile', 'Status'];

function downloadCsv(rows) {
  const headers = ['EmployeeID', 'EmployeeName', 'Email', 'Mobile', 'DepartmentName', 'GradeCode', 'GradeTitle', 'Status'];
  const body = rows.map((row) => headers.map((header) => `"${String(row[header] || '').replaceAll('"', '""')}"`).join(','));
  const blob = new Blob([[headers.join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'lmel-employee-master.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function EmployeeMaster() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const isEditable = true;
  const [employees, setEmployees] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '' });

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const loadEmployees = () => {
    employeeApi.list({ limit: 100, roleId: 1 })
      .then((res) => setEmployees(res.data || []))
      .catch(() => setEmployees([]));
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const visibleEmployees = useMemo(() => {
    if (!employees) return [];
    const search = filters.search.toLowerCase();
    return employees
      .filter((employee) => Number(employee.RoleID) === 1)
      .filter((employee) => {
        const matchesSearch = !search || filterKeys.some((key) => String(employee[key] || '').toLowerCase().includes(search));
        const isActive = employee.IsActive === true || employee.IsActive === 1;
        const matchesStatus = !filters.status || (filters.status === 'Active' ? isActive : !isActive);
        return matchesSearch && matchesStatus;
      });
  }, [employees, filters]);

  const handleEditClick = (emp) => {
    setEditingEmployee({
      EmployeeID: emp.EmployeeID,
      EmployeeName: emp.EmployeeName,
      Email: emp.Email || '',
      Mobile: emp.Mobile || '',
      DepartmentName: emp.DepartmentName || '',
      GradeCode: emp.GradeCode || '',
      GradeTitle: emp.GradeTitle || '',
      RoleID: emp.RoleID || 1, 
      IsActive: emp.IsActive === true || emp.IsActive === 1
    });
    setOpenDialog(true);
  };

  const handleSave = async () => {
    if (!editingEmployee.EmployeeName.trim()) {
      toast.error('Employee name is required');
      return;
    }
    try {
      await adminApi.createUser(editingEmployee);
      toast.success('Employee details updated successfully');
      setOpenDialog(false);
      setEditingEmployee(null);
      loadEmployees();
    } catch (error) {
      toast.error(error.message || 'Failed to update employee details');
    }
  };

  if (!employees) return <Loader />;

  return (
    <Stack spacing={2}>
      <Card>
        <CardContent>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
            <div>
              <Typography className="section-title">Employee Master</Typography>
              <Typography variant="body2" color="text.secondary">SSO-synchronized employee records with advanced filters and export actions.</Typography>
            </div>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<FiDownload />} onClick={() => downloadCsv(visibleEmployees)}>Excel</Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField fullWidth size="small" label="Search employee, department, grade, mobile" value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
            </Grid>
            <Grid size={{ xs: 12, sm: 8, md: 3 }}>
              <TextField select fullWidth size="small" label="Status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
                <MenuItem value="">All</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4, md: 1 }}>
              <Button fullWidth variant="outlined" onClick={() => setFilters({ status: '', search: '' })}>Reset</Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {!visibleEmployees.length ? <EmptyState title="No employees found" message="Employee records synchronized through SSO will appear here." /> : (
        <TableContainer component={Card}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Employee ID', 'Name', 'Mobile', 'Department Name', 'Grade Code', 'Grade Title', 'Status'].map((heading) => <TableCell key={heading}>{heading}</TableCell>)}
                {isEditable && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleEmployees.map((employee) => (
                <TableRow hover key={employee.EmployeeID}>
                  <TableCell sx={{ fontWeight: 700 }}>{employee.EmployeeID}</TableCell>
                  <TableCell>
                    <Stack>
                      <strong>{employee.EmployeeName}</strong>
                      <Typography variant="caption" color="text.secondary">{employee.Email}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>{employee.Mobile || '-'}</TableCell>
                  <TableCell>{employee.DepartmentName || '-'}</TableCell>
                  <TableCell>{employee.GradeCode || '-'}</TableCell>
                  <TableCell>{employee.GradeTitle || '-'}</TableCell>
                  <TableCell>{employee.IsActive ? 'Active' : 'Inactive'}</TableCell>
                  {isEditable && (
                    <TableCell>
                      <Button size="small" onClick={() => handleEditClick(employee)}>Edit</Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Edit Employee Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Edit Employee Details</DialogTitle>
        <DialogContent dividers>
          {editingEmployee && (
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  disabled 
                  label="Employee ID" 
                  value={editingEmployee.EmployeeID} 
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="Name" 
                  value={editingEmployee.EmployeeName} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, EmployeeName: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="Email" 
                  value={editingEmployee.Email} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, Email: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="Mobile" 
                  value={editingEmployee.Mobile} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, Mobile: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="Department Name" 
                  value={editingEmployee.DepartmentName} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, DepartmentName: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="Grade Code" 
                  value={editingEmployee.GradeCode} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, GradeCode: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField 
                  fullWidth 
                  label="Grade Title" 
                  value={editingEmployee.GradeTitle} 
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, GradeTitle: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Status"
                  value={editingEmployee.IsActive ? 'Active' : 'Inactive'}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, IsActive: e.target.value === 'Active' })}
                  InputLabelProps={{ shrink: true }}
                >
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Inactive">Inactive</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave}>Save Changes</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

export default EmployeeMaster;

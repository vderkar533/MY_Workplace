import { Button, Card, CardContent, Grid, IconButton, InputAdornment, MenuItem, Stack, TextField, Typography, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi, masterApi } from '../../../api/services';
import EmptyState from '../../../components/EmptyState/EmptyState';
import { useAuth } from '../../../context/AuthContext';
import { FiEye, FiEyeOff, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Pagination from '../../../components/Pagination/Pagination';

function Users() {
  const { role: currentUserRole } = useAuth();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);

  // Pagination states
  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [total, setTotal] = useState(0);

  const getDefaultRoleId = () => {
    if (currentUserRole === 'Super Admin') return 5;
    if (currentUserRole === 'HR Head') return 3;
    if (currentUserRole === 'HR Manager') return 2;
    return 1;
  };

  // Two separate useForm instances
  const { register: registerCreate, handleSubmit: handleSubmitCreate, reset: resetCreate, watch: watchCreate } = useForm({
    defaultValues: { RoleID: getDefaultRoleId() }
  });
  const watchedCreate = watchCreate();

  const { register: registerEdit, handleSubmit: handleSubmitEdit, reset: resetEdit, watch: watchEdit } = useForm();
  const watchedEdit = watchEdit();

  const [selectedRoleFilter, setSelectedRoleFilter] = useState('All');

  const loadUsers = (currentPage = page, filterRoleId = selectedRoleFilter) => {
    const params = { page: currentPage, limit };
    if (filterRoleId && filterRoleId !== 'All') {
      params.roleId = filterRoleId;
    } else {
      params.excludeRoleIds = '1,6';
    }
    adminApi.users(params).then((res) => {
      setUsers(res.data || []);
      if (res.meta) {
        setTotal(res.meta.total || 0);
      }
    });
  };

  const visibleRoles = currentUserRole === 'Super Admin'
    ? roles.filter((r) => r.RoleName === 'HR Head')
    : currentUserRole === 'HR Head'
      ? roles.filter((r) => r.RoleName === 'HR Manager' || r.RoleName === 'HR Executive')
      : currentUserRole === 'HR Manager'
        ? roles.filter((r) => r.RoleName === 'HR Executive')
        : roles.filter((r) => r.RoleName !== 'Admin');

  const displayRoles = [...visibleRoles];
  if (editingUser) {
    const editingRole = roles.find((r) => r.RoleID === editingUser.RoleID);
    if (editingRole && !displayRoles.some((r) => r.RoleID === editingRole.RoleID)) {
      displayRoles.push(editingRole);
    }
  }

  const handleFilterChange = (val) => {
    setSelectedRoleFilter(val);
    setPage(1);
  };

  useEffect(() => {
    masterApi.roles().then((r) => {
      const list = r.data || [];
      setRoles(list);
      resetCreate({ RoleID: getDefaultRoleId() });
    });
  }, []);

  useEffect(() => {
    if (location.state?.employee) {
      handleEdit(location.state.employee);
    } else {
      loadUsers(page, selectedRoleFilter);
    }
  }, [location.state, page, selectedRoleFilter]);

  const handleEdit = (u) => {
    setEditingUser(u);
    resetEdit({
      EmployeeID: u.EmployeeID || '',
      EmployeeName: u.EmployeeName || '',
      Email: u.Email || '',
      DepartmentName: u.DepartmentName || '',
      RoleID: u.RoleID || getDefaultRoleId(),
      Password: ''
    });
  };

  const cancelEdit = () => {
    setEditingUser(null);
    resetEdit({
      EmployeeID: '',
      EmployeeName: '',
      Email: '',
      DepartmentName: '',
      RoleID: getDefaultRoleId(),
      Password: ''
    });
    loadUsers(page);
  };

  const handleConfirmDelete = async (mode) => {
    const employeeId = deletingUser.EmployeeID;
    setDeletingUser(null);
    try {
      await adminApi.deleteUser(employeeId, mode);
      toast.success(mode === 'permanent' ? 'User profile permanently deleted' : 'User deactivated');
      loadUsers(page);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const onCreateSubmit = async (values) => {
    try {
      await adminApi.createUser({ ...values, IsActive: true });
      toast.success('User created successfully');
      resetCreate({
        EmployeeID: '',
        EmployeeName: '',
        Email: '',
        DepartmentName: '',
        RoleID: getDefaultRoleId(),
        Password: ''
      });
      setPage(1);
      loadUsers(1);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const onEditSubmit = async (values) => {
    try {
      await adminApi.createUser({ ...values, IsActive: editingUser.IsActive });
      toast.success('User updated successfully');
      cancelEdit();
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card>
          <CardContent>
            <Typography className="section-title" mb={2}>
              Create HR/Admin Profile
            </Typography>
            <br></br>
            <form onSubmit={handleSubmitCreate(onCreateSubmit)}>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <TextField 
                    fullWidth 
                    label="Employee ID" 
                    autoComplete="off"
                    InputLabelProps={{ shrink: Boolean(watchedCreate.EmployeeID) }}
                    {...registerCreate('EmployeeID', { required: true })} 
                  />
                </Grid>
                <Grid size={12}>
                  <TextField 
                    fullWidth 
                    label="Name" 
                    InputLabelProps={{ shrink: Boolean(watchedCreate.EmployeeName) }}
                    {...registerCreate('EmployeeName', { required: true })} 
                  />
                </Grid>
                <Grid size={12}>
                  <TextField 
                    fullWidth 
                    label="Email" 
                    type="email" 
                    autoComplete="off"
                    InputLabelProps={{ shrink: Boolean(watchedCreate.Email) }}
                    {...registerCreate('Email')} 
                  />
                </Grid>
                <Grid size={12}>
                  <TextField 
                    fullWidth 
                    label="Department Name" 
                    InputLabelProps={{ shrink: Boolean(watchedCreate.DepartmentName) }}
                    {...registerCreate('DepartmentName')} 
                  />
                </Grid>
                <Grid size={12}>
                  <TextField 
                    select 
                    fullWidth 
                    label="Role" 
                    InputLabelProps={{ shrink: Boolean(watchedCreate.RoleID) }}
                    {...registerCreate('RoleID')}
                  >
                    {visibleRoles.map((role) => (
                      <MenuItem key={role.RoleID} value={role.RoleID}>
                        {role.RoleName}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField 
                    fullWidth 
                    label="Password" 
                    type={showPassword ? 'text' : 'password'} 
                    autoComplete="new-password"
                    InputLabelProps={{ shrink: Boolean(watchedCreate.Password) }}
                    {...registerCreate('Password')} 
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                            {showPassword ? <FiEyeOff /> : <FiEye />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
                <Grid size={12}>
                  <Stack direction="row" spacing={1}>
                    <Button type="submit" variant="contained">
                      Save User
                    </Button>
                  </Stack>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 7 }}>
        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} mb={2}>
              <Typography className="section-title">Active User Profiles</Typography>
              <TextField
                select
                size="small"
                value={selectedRoleFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                sx={{ width: 180 }}
                label="Filter by Role"
              >
                <MenuItem value="All">All Roles</MenuItem>
                {visibleRoles.map((role) => (
                  <MenuItem key={role.RoleID} value={role.RoleID}>
                    {role.RoleName}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            {users.length === 0 ? (
              <EmptyState title="No active profiles found" />
            ) : (
              <>
                {users.map((u) => (
                  <Stack 
                    key={u.EmployeeID} 
                    direction="row" 
                    justifyContent="space-between" 
                    alignItems="center" 
                    sx={{ py: 1.2, borderBottom: '1px solid #e2e8f0' }}
                  >
                    <div>
                      <Typography fontWeight={700}>
                        {u.EmployeeName} ({u.EmployeeID})
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {u.Email || 'No email'} · {u.DepartmentName || 'No department'}
                      </Typography>
                      <Typography variant="caption" display="block" color="primary" sx={{ mt: 0.5 }}>
                        Role: {u.roleName || 'Employee'}
                      </Typography>
                    </div>
                    {u.IsActive ? (
                      <Stack direction="row" spacing={0.5}>
                        <IconButton size="small" onClick={() => handleEdit(u)} color="primary">
                          <FiEdit2 />
                        </IconButton>
                        <IconButton size="small" onClick={() => setDeletingUser(u)} color="error">
                          <FiTrash2 />
                        </IconButton>
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.disabled" sx={{ fontStyle: 'italic' }}>
                        Inactive
                      </Typography>
                    )}
                  </Stack>
                ))}
                <Pagination 
                  page={page} 
                  limit={limit} 
                  total={total} 
                  onChange={(newPage) => setPage(newPage)} 
                />
              </>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Edit User Dialog */}
      <Dialog 
        open={Boolean(editingUser)} 
        onClose={cancelEdit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Edit HR/Admin Profile</DialogTitle>
        <form onSubmit={handleSubmitEdit(onEditSubmit)}>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Employee ID" 
                  disabled
                  InputLabelProps={{ shrink: true }}
                  {...registerEdit('EmployeeID', { required: true })} 
                />
              </Grid>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Name" 
                  InputLabelProps={{ shrink: Boolean(watchedEdit.EmployeeName) }}
                  {...registerEdit('EmployeeName', { required: true })} 
                />
              </Grid>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Email" 
                  type="email" 
                  autoComplete="off"
                  InputLabelProps={{ shrink: Boolean(watchedEdit.Email) }}
                  {...registerEdit('Email')} 
                />
              </Grid>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Department Name" 
                  InputLabelProps={{ shrink: Boolean(watchedEdit.DepartmentName) }}
                  {...registerEdit('DepartmentName')} 
                />
              </Grid>
              <Grid size={12}>
                <TextField 
                  select 
                  fullWidth 
                  label="Role" 
                  InputLabelProps={{ shrink: Boolean(watchedEdit.RoleID) }}
                  {...registerEdit('RoleID')}
                >
                  {displayRoles.map((role) => (
                    <MenuItem key={role.RoleID} value={role.RoleID}>
                      {role.RoleName}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Password" 
                  type={showPassword ? 'text' : 'password'} 
                  autoComplete="new-password"
                  placeholder="Leave blank to keep current password"
                  InputLabelProps={{ shrink: Boolean(watchedEdit.Password) }}
                  {...registerEdit('Password')} 
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                          {showPassword ? <FiEyeOff /> : <FiEye />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={cancelEdit} variant="outlined">
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              Update Profile
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Choice Dialog */}
      <Dialog
        open={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Remove User Profile</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Are you sure you want to remove the profile for <strong>{deletingUser?.EmployeeName} ({deletingUser?.EmployeeID})</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ flexDirection: 'column', gap: 1, px: 3, pb: 3 }}>
          <Button 
            fullWidth 
            variant="contained" 
            color="warning" 
            onClick={() => handleConfirmDelete('deactivate')}
          >
            Deactivate Profile
          </Button>
          <Button 
            fullWidth 
            variant="contained" 
            color="error" 
            onClick={() => handleConfirmDelete('permanent')}
          >
            Permanently Delete
          </Button>
          <Button 
            fullWidth 
            variant="outlined" 
            onClick={() => setDeletingUser(null)}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}

export default Users;

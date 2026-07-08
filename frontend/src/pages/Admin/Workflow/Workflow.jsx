import { Button, Card, CardContent, Grid, MenuItem, Stack, Switch, TextField, Typography, IconButton, Accordion, AccordionSummary, AccordionDetails, Chip } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { adminApi, masterApi } from '../../../api/services';
import { useAuth } from '../../../context/AuthContext';
import { FiEdit2, FiTrash2, FiChevronDown } from 'react-icons/fi';

function Workflow() {
  const { role } = useAuth();
  const { register, handleSubmit, watch, setValue, reset } = useForm({
    defaultValues: { assignedRoleId: 2, escalationRoleId: 3, escalationRoleId2: "", isActive: true, assignedEmployeeId: "", escalationEmployeeId: "", escalationEmployeeId2: "", isApprovalRequired: false }
  });
  const [masters, setMasters] = useState({ categories: [], subCategories: [], roles: [] });
  const [executives, setExecutives] = useState([]);
  const [escalationUsers, setEscalationUsers] = useState([]);
  const [escalationUsers2, setEscalationUsers2] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  
  const categoryId = watch('categoryId');
  const assignedRoleId = watch('assignedRoleId');
  const escalationRoleId = watch('escalationRoleId');
  const escalationRoleId2 = watch('escalationRoleId2');

  const loadWorkflows = () => {
    adminApi.workflows().then((res) => {
      setWorkflows(res.data || []);
    });
  };

  useEffect(() => {
    Promise.all([
      masterApi.categories(),
      masterApi.roles(),
    ]).then(([categories, roles]) => {
      setMasters((m) => ({ ...m, categories: categories.data || [], roles: roles.data || [] }));
    });
    loadWorkflows();
  }, []);

  useEffect(() => {
    if (categoryId) {
      masterApi.subCategories(categoryId).then((res) => {
        setMasters((m) => ({ ...m, subCategories: res.data || [] }));
      });
    } else {
      setMasters((m) => ({ ...m, subCategories: [] }));
    }
  }, [categoryId]);

  useEffect(() => {
    if (assignedRoleId) {
      adminApi.users({ roleId: assignedRoleId, limit: 100 }).then((res) => {
        setExecutives(res.data || []);
      });
    } else {
      setExecutives([]);
    }
  }, [assignedRoleId]);

  useEffect(() => {
    if (escalationRoleId) {
      adminApi.users({ roleId: escalationRoleId, limit: 100 }).then((res) => {
        setEscalationUsers(res.data || []);
      });
    } else {
      setEscalationUsers([]);
    }
  }, [escalationRoleId]);

  useEffect(() => {
    if (escalationRoleId2) {
      adminApi.users({ roleId: escalationRoleId2, limit: 100 }).then((res) => {
        setEscalationUsers2(res.data || []);
      });
    } else {
      setEscalationUsers2([]);
    }
  }, [escalationRoleId2]);

  const onSubmit = async (values) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to workflows');
      return;
    }
    try {
      await adminApi.workflow({
        ...values,
        assignedEmployeeId: values.assignedEmployeeId || null,
        escalationEmployeeId: values.escalationEmployeeId || null,
        escalationRoleId2: values.escalationRoleId2 || null,
        escalationEmployeeId2: values.escalationEmployeeId2 || null,
        isApprovalRequired: Boolean(values.isApprovalRequired),
        isActive: true
      });
      toast.success('Workflow saved');
      reset({
        categoryId: '',
        subCategoryId: '',
        assignedRoleId: 2,
        assignedEmployeeId: '',
        escalationRoleId: 3,
        escalationEmployeeId: '',
        escalationRoleId2: '',
        escalationEmployeeId2: '',
        isApprovalRequired: false
      });
      loadWorkflows();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleEdit = async (w) => {
    try {
      // Fetch subcategories for selected category
      const subRes = await masterApi.subCategories(w.CategoryID);
      setMasters((m) => ({ ...m, subCategories: subRes.data || [] }));
      
      // Fetch users for selected assigned role
      const userRes = await adminApi.users({ roleId: w.AssignedRoleID, limit: 100 });
      setExecutives(userRes.data || []);
      
      // Fetch users for selected escalation role
      const escRes = await adminApi.users({ roleId: w.EscalationRoleID, limit: 100 });
      setEscalationUsers(escRes.data || []);
      
      // Fetch users for selected escalation role 2
      if (w.EscalationRoleID2) {
        const escRes2 = await adminApi.users({ roleId: w.EscalationRoleID2, limit: 100 });
        setEscalationUsers2(escRes2.data || []);
      } else {
        setEscalationUsers2([]);
      }
      
      // Populate the form values
      setValue('categoryId', w.CategoryID);
      setValue('subCategoryId', w.SubCategoryID);
      setValue('assignedRoleId', w.AssignedRoleID);
      setValue('assignedEmployeeId', w.AssignedEmployeeID || '');
      setValue('escalationRoleId', w.EscalationRoleID);
      setValue('escalationEmployeeId', w.EscalationEmployeeID || '');
      setValue('escalationRoleId2', w.EscalationRoleID2 || '');
      setValue('escalationEmployeeId2', w.EscalationEmployeeID2 || '');
      setValue('isApprovalRequired', Boolean(w.IsApprovalRequired));
    } catch (error) {
      console.error(error);
      toast.error('Failed to load workflow details for editing');
    }
  };

  const handleDelete = async (id) => {
    if (role === 'Super Admin') {
      toast.error('Super Admin has read-only access to workflows');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this workflow mapping?')) return;
    try {
      await adminApi.deleteWorkflow(id);
      toast.success('Workflow mapping deleted');
      loadWorkflows();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const visibleRoles = masters.roles.filter((r) => 
    r.RoleName === 'HR Head' || r.RoleName === 'HR Manager' || r.RoleName === 'HR Executive'
  );

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card>
          <CardContent>
            <Typography className="section-title" mb={2}>Workflow Assignment</Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <TextField select fullWidth label="Category" value={watch('categoryId') || ''} {...register('categoryId', { required: true })}>
                    {masters.categories.map((c) => <MenuItem key={c.CategoryID} value={c.CategoryID}>{c.CategoryName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Subcategory" value={watch('subCategoryId') || ''} {...register('subCategoryId', { required: true })}>
                    {masters.subCategories.map((s) => <MenuItem key={s.SubCategoryID} value={s.SubCategoryID}>{s.SubCategoryName}</MenuItem>)}
                  </TextField>
                </Grid>
                 <Grid size={12}>
                  <TextField 
                    select 
                    fullWidth 
                    label="Assigned Role" 
                    value={watch('assignedRoleId') || ''} 
                    {...register('assignedRoleId', {
                      onChange: (e) => {
                        const val = Number(e.target.value);
                        if (val === 2) {
                          setValue('escalationRoleId', 3);
                          setValue('escalationRoleId2', 5);
                        } else if (val === 3) {
                          setValue('escalationRoleId', 5);
                          setValue('escalationRoleId2', '');
                        } else if (val === 5) {
                          setValue('escalationRoleId', '');
                          setValue('escalationRoleId2', '');
                        }
                      }
                    })}
                  >
                    {visibleRoles.map((r) => <MenuItem key={r.RoleID} value={r.RoleID}>{r.RoleName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Assigned User" value={watch('assignedEmployeeId') || ''} {...register('assignedEmployeeId')}>
                    <MenuItem value=""><em>None (Auto-allocate)</em></MenuItem>
                    {executives.map((exec) => <MenuItem key={exec.EmployeeID} value={exec.EmployeeID}>{exec.EmployeeName} ({exec.EmployeeID})</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Escalation Level 1 Role" value={watch('escalationRoleId') || ''} {...register('escalationRoleId')}>
                    {visibleRoles.map((r) => <MenuItem key={r.RoleID} value={r.RoleID}>{r.RoleName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Escalation Level 1 User" value={watch('escalationEmployeeId') || ''} {...register('escalationEmployeeId')}>
                    <MenuItem value=""><em>None (Auto-allocate)</em></MenuItem>
                    {escalationUsers.map((exec) => <MenuItem key={exec.EmployeeID} value={exec.EmployeeID}>{exec.EmployeeName} ({exec.EmployeeID})</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Escalation Level 2 Role" value={watch('escalationRoleId2') || ''} {...register('escalationRoleId2')}>
                    <MenuItem value=""><em>None</em></MenuItem>
                    {visibleRoles.map((r) => <MenuItem key={r.RoleID} value={r.RoleID}>{r.RoleName}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <TextField select fullWidth label="Escalation Level 2 User" value={watch('escalationEmployeeId2') || ''} {...register('escalationEmployeeId2')}>
                    <MenuItem value=""><em>None (Auto-allocate)</em></MenuItem>
                    {escalationUsers2.map((exec) => <MenuItem key={exec.EmployeeID} value={exec.EmployeeID}>{exec.EmployeeName} ({exec.EmployeeID})</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={12}>
                  <Stack direction="row" alignItems="center">
                    <Switch checked={Boolean(watch('isApprovalRequired'))} onChange={(e) => setValue('isApprovalRequired', e.target.checked)} /> 
                    <Typography>Approval required</Typography>
                  </Stack>
                </Grid>
                <Grid size={12}>
                  <Button type="submit" variant="contained" disabled={role === 'Super Admin'}>Save Workflow</Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 7 }}>
        <Card>
          <CardContent>
            <Typography className="section-title" mb={2}>Current Workflows</Typography>
            {workflows.length === 0 ? (
              <Typography variant="body2" color="text.secondary">No workflow assignments configured.</Typography>
            ) : (
              (() => {
                // Group workflows by Category Name
                const grouped = workflows.reduce((acc, w) => {
                  const catName = w.categoryName || 'Uncategorized';
                  if (!acc[catName]) acc[catName] = [];
                  acc[catName].push(w);
                  return acc;
                }, {});

                return Object.entries(grouped).map(([categoryName, items]) => (
                  <Accordion key={categoryName} disableGutters sx={{ mb: 1, border: '1px solid #e2e8f0', borderRadius: '4px', '&:before': { display: 'none' } }}>
                    <AccordionSummary expandIcon={<FiChevronDown />}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography fontWeight={700} color="text.primary">{categoryName}</Typography>
                        <Chip label={`${items.length} mapping(s)`} size="small" variant="outlined" />
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 0, px: 2, pb: 1 }}>
                      {items.map((w) => (
                        <Stack 
                          key={w.WorkflowID} 
                          direction="row" 
                          justifyContent="space-between" 
                          alignItems="center" 
                          sx={{ py: 1.5, borderTop: '1px solid #e2e8f0' }}
                        >
                          <Stack spacing={0.5} sx={{ minWidth: 0, flex: 1, mr: 1 }}>
                            <Typography fontWeight={600} variant="body2">{w.subCategoryName}</Typography>
                            <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                              <Chip 
                                label={w.assignedEmployeeName ? `${w.assignedEmployeeName} (${w.assignedRoleName})` : `Any active ${w.assignedRoleName}`} 
                                size="small" 
                                color="primary"
                                variant="outlined"
                              />
                              <Chip 
                                label={w.escalationEmployeeName ? `Esc1: ${w.escalationEmployeeName} (${w.escalationRoleName})` : `Esc1: Any active ${w.escalationRoleName}`} 
                                size="small" 
                                variant="outlined" 
                                color="secondary"
                              />
                              {w.escalationRoleName2 && (
                                <Chip 
                                  label={w.escalationEmployeeName2 ? `Esc2: ${w.escalationEmployeeName2} (${w.escalationRoleName2})` : `Esc2: Any active ${w.escalationRoleName2}`} 
                                  size="small" 
                                  variant="outlined" 
                                  color="secondary"
                                />
                              )}
                              {w.IsApprovalRequired === 1 || w.IsApprovalRequired === true ? (
                                <Chip 
                                  label="Approval Req" 
                                  size="small" 
                                  color="warning" 
                                  variant="outlined"
                                />
                              ) : null}
                            </Stack>
                          </Stack>
                          {role !== 'Super Admin' && (
                            <Stack direction="row" spacing={0.5}>
                              <IconButton size="small" onClick={() => handleEdit(w)} color="primary">
                                <FiEdit2 />
                              </IconButton>
                              <IconButton size="small" onClick={() => handleDelete(w.WorkflowID)} color="error">
                                <FiTrash2 />
                              </IconButton>
                            </Stack>
                          )}
                        </Stack>
                      ))}
                    </AccordionDetails>
                  </Accordion>
                ));
              })()
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default Workflow;

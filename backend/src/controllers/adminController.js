const asyncHandler = require('../utils/asyncHandler');
const bcrypt = require('bcryptjs');
const { success, created } = require('../utils/apiResponse');
const { AppError } = require('../utils/errors');
const adminRepository = require('../repositories/adminRepository');
const employeeRepository = require('../repositories/employeeRepository');
const auditService = require('../services/auditService');

exports.createUser = asyncHandler(async (req, res) => {
  const data = { ...req.body, IsActive: req.body.IsActive ?? true };
  if (req.body.Password) {
    data.PasswordHash = await bcrypt.hash(req.body.Password, 10);
  }

  // Validate email uniqueness based on roles:
  if (data.Email) {
    const { query } = require('../config/db');
    const emailUsers = await query('SELECT EmployeeID, RoleID FROM Employees WHERE Email = :email AND EmployeeID <> :employeeId', {
      email: data.Email,
      employeeId: data.EmployeeID || ''
    });
    
    if (emailUsers.length > 0) {
      if (Number(data.RoleID) === 1) {
        const hasEmployeeConflict = emailUsers.some(user => Number(user.RoleID) === 1);
        if (hasEmployeeConflict) {
          throw new AppError('Email address is already in use by another Employee.', 400);
        }
      }
    }
  }
  
  // Check if new user
  const existing = await employeeRepository.findById(req.body.EmployeeID);
  
  const employee = await employeeRepository.upsert(data);
  await auditService.record(req.user.employeeId, 'User Upserted', 'Employees', null, { employeeId: employee.EmployeeID });
  
  // Send welcome email to new users
  if (!existing && employee && employee.Email) {
    try {
      const emailService = require('../services/emailService');
      const { query } = require('../config/db');
      const roleRows = await query('SELECT RoleName FROM Roles WHERE RoleID = :roleId', { roleId: employee.RoleID });
      const roleName = roleRows[0]?.RoleName || 'User';
      
      await emailService.sendMail({
        to: employee.Email,
        subject: 'Welcome to LMEL HR Ticketing Portal - Account Created',
        text: `Dear Sir/Mam,\n\nYour profile has been created in the LMEL HR Helpdesk system.\n\nLogin Email: ${employee.Email}\nRole: ${roleName}\n\nPlease click "Forgot Password" on the login screen to set up your password.\n\nBest regards,\nLMEL HR Helpdesk Team`,
        html: emailService.buildAttractiveEmailHtml({
          title: 'Welcome to LMEL HR Helpdesk!',
          greeting: 'Dear Sir/Mam,',
          contentHtml: `
            <p>Your profile has been successfully created in the LMEL HR Ticketing system.</p>
            <table style="border-collapse: collapse; margin: 20px 0; width: 100%; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
              <tr style="background-color: #f8fafc;">
                <td style="padding: 10px 16px; font-weight: 700; color: #475569; width: 120px; border-bottom: 1px solid #e2e8f0;">Login Email:</td>
                <td style="padding: 10px 16px; color: #0f172a; border-bottom: 1px solid #e2e8f0; font-weight: 600;">${employee.Email}</td>
              </tr>
              <tr>
                <td style="padding: 10px 16px; font-weight: 700; color: #475569; border-bottom: 1px solid #e2e8f0;">Role:</td>
                <td style="padding: 10px 16px; color: #0f172a; border-bottom: 1px solid #e2e8f0; font-weight: 600;">${roleName}</td>
              </tr>
            </table>
            <p>Please use the <strong>Forgot Password</strong> link on the login screen to set your secure password.</p>
          `
        })
      });
    } catch (emailErr) {
      console.error('Failed to send welcome email to new user:', emailErr);
    }
  }

  created(res, employee, 'User saved');
});

exports.listUsers = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 100);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const result = await employeeRepository.list({ ...req.query, limit, offset: (page - 1) * limit });
  success(res, result.rows, 'Users fetched', 200, { page, limit, total: result.total });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const id = await adminRepository.createCategory(req.body.name);
  created(res, { id }, 'Category created');
});

exports.updateCategory = asyncHandler(async (req, res) => {
  await adminRepository.updateCategory(req.params.id, req.body);
  success(res, null, 'Category updated');
});

exports.createSubCategory = asyncHandler(async (req, res) => {
  const id = await adminRepository.createSubCategory(req.body);
  created(res, { id }, 'Subcategory created');
});

exports.upsertWorkflow = asyncHandler(async (req, res) => {
  await adminRepository.upsertWorkflow(req.body);

  // Send emails if workflow mapping is saved
  try {
    const { query } = require('../config/db');
    const categoryRows = await query('SELECT CategoryName FROM Categories WHERE CategoryID = :categoryId', { categoryId: req.body.categoryId });
    const subCategoryRows = await query('SELECT SubCategoryName FROM SubCategories WHERE SubCategoryID = :subCategoryId', { subCategoryId: req.body.subCategoryId });
    
    const categoryName = categoryRows[0]?.CategoryName;
    const subCategoryName = subCategoryRows[0]?.SubCategoryName;
    
    const emailService = require('../services/emailService');
    
    // 1. If a specific assignee is mapped:
    if (req.body.assignedEmployeeId) {
      const assignee = await employeeRepository.findById(req.body.assignedEmployeeId);
      if (assignee && assignee.Email) {
        await emailService.sendMail({
          to: assignee.Email,
          subject: `Workflow Mapping Notification - ${categoryName} : ${subCategoryName}`,
          text: `Dear Sir/Mam,\n\nYou have been assigned as the primary contact for Category: "${categoryName}" and Subcategory: "${subCategoryName}".\n\nAll new tickets logged under this subcategory will be auto-allocated to you.\n\nBest regards,\nLMEL HR Helpdesk Team`,
          html: emailService.buildAttractiveEmailHtml({
            title: 'Workflow Mapping Assigned',
            greeting: 'Dear Sir/Mam,',
            contentHtml: `
              <p>You have been mapped as the primary handler for tickets under:</p>
              <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
                <p style="margin: 0; font-size: 14px; color: #475569;"><strong>Category</strong>: ${categoryName}</p>
                <p style="margin: 8px 0 0 0; font-size: 14px; color: #475569;"><strong>Subcategory</strong>: ${subCategoryName}</p>
              </div>
              <p>All future tickets logged under this subcategory will be automatically assigned to you.</p>
            `
          })
        });
      }
    }
    
    // 2. Also notify Level 1 Escalation contact:
    if (req.body.escalationEmployeeId) {
      const escUser = await employeeRepository.findById(req.body.escalationEmployeeId);
      if (escUser && escUser.Email) {
        await emailService.sendMail({
          to: escUser.Email,
          subject: `Workflow Escalation Level 1 Notification - ${categoryName} : ${subCategoryName}`,
          text: `Dear Sir/Mam,\n\nYou have been designated as the Escalation Level 1 Target for Category: "${categoryName}" and Subcategory: "${subCategoryName}".\n\nYou will be notified if tickets in this area breach their SLA.\n\nBest regards,\nLMEL HR Helpdesk Team`,
          html: emailService.buildAttractiveEmailHtml({
            title: 'Workflow Escalation Level 1 Configured',
            greeting: 'Dear Sir/Mam,',
            contentHtml: `
              <p>You have been set as the escalation Level 1 target for:</p>
              <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
                <p style="margin: 0; font-size: 14px; color: #475569;"><strong>Category</strong>: ${categoryName}</p>
                <p style="margin: 8px 0 0 0; font-size: 14px; color: #475569;"><strong>Subcategory</strong>: ${subCategoryName}</p>
              </div>
              <p>You will receive notification alerts for any tickets under this subcategory that breach their SLA timelines.</p>
            `
          })
        });
      }
    } else if (req.body.escalationRoleId) {
      const escalationRoleRows = await query('SELECT RoleName FROM Roles WHERE RoleID = :roleId', { roleId: req.body.escalationRoleId });
      const escalationRoleName = escalationRoleRows[0]?.RoleName;
      const escalationUsers = await employeeRepository.list({ roleId: req.body.escalationRoleId, isActive: true });
      for (const escUser of escalationUsers.rows) {
        if (escUser.Email) {
          await emailService.sendMail({
            to: escUser.Email,
            subject: `Workflow Escalation Level 1 Notification - ${categoryName} : ${subCategoryName}`,
            text: `Dear Sir/Mam,\n\nYour role (${escalationRoleName}) has been designated as the Escalation Level 1 Target for Category: "${categoryName}" and Subcategory: "${subCategoryName}".\n\nYou will be notified if tickets in this area breach their SLA.\n\nBest regards,\nLMEL HR Helpdesk Team`,
            html: emailService.buildAttractiveEmailHtml({
              title: 'Workflow Escalation Level 1 Configured',
              greeting: 'Dear Sir/Mam,',
              contentHtml: `
                <p>Your role (<strong>${escalationRoleName}</strong>) has been set as the escalation Level 1 target for:</p>
                <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
                  <p style="margin: 0; font-size: 14px; color: #475569;"><strong>Category</strong>: ${categoryName}</p>
                  <p style="margin: 8px 0 0 0; font-size: 14px; color: #475569;"><strong>Subcategory</strong>: ${subCategoryName}</p>
                </div>
                <p>You will receive notification alerts for any tickets under this subcategory that breach their SLA timelines.</p>
              `
            })
          });
        }
      }
    }

    // 3. Also notify Level 2 Escalation contact:
    if (req.body.escalationEmployeeId2) {
      const escUser = await employeeRepository.findById(req.body.escalationEmployeeId2);
      if (escUser && escUser.Email) {
        await emailService.sendMail({
          to: escUser.Email,
          subject: `Workflow Escalation Level 2 Notification - ${categoryName} : ${subCategoryName}`,
          text: `Dear Sir/Mam,\n\nYou have been designated as the Escalation Level 2 Target for Category: "${categoryName}" and Subcategory: "${subCategoryName}".\n\nYou will be notified if tickets in this area breach their SLA.\n\nBest regards,\nLMEL HR Helpdesk Team`,
          html: emailService.buildAttractiveEmailHtml({
            title: 'Workflow Escalation Level 2 Configured',
            greeting: 'Dear Sir/Mam,',
            contentHtml: `
              <p>You have been set as the escalation Level 2 target for:</p>
              <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
                <p style="margin: 0; font-size: 14px; color: #475569;"><strong>Category</strong>: ${categoryName}</p>
                <p style="margin: 8px 0 0 0; font-size: 14px; color: #475569;"><strong>Subcategory</strong>: ${subCategoryName}</p>
              </div>
              <p>You will receive notification alerts for any tickets under this subcategory that breach their SLA timelines.</p>
            `
          })
        });
      }
    } else if (req.body.escalationRoleId2) {
      const escalationRoleRows = await query('SELECT RoleName FROM Roles WHERE RoleID = :roleId', { roleId: req.body.escalationRoleId2 });
      const escalationRoleName = escalationRoleRows[0]?.RoleName;
      const escalationUsers = await employeeRepository.list({ roleId: req.body.escalationRoleId2, isActive: true });
      for (const escUser of escalationUsers.rows) {
        if (escUser.Email) {
          await emailService.sendMail({
            to: escUser.Email,
            subject: `Workflow Escalation Level 2 Notification - ${categoryName} : ${subCategoryName}`,
            text: `Dear Sir/Mam,\n\nYour role (${escalationRoleName}) has been designated as the Escalation Level 2 Target for Category: "${categoryName}" and Subcategory: "${subCategoryName}".\n\nYou will be notified if tickets in this area breach their SLA.\n\nBest regards,\nLMEL HR Helpdesk Team`,
            html: emailService.buildAttractiveEmailHtml({
              title: 'Workflow Escalation Level 2 Configured',
              greeting: 'Dear Sir/Mam,',
              contentHtml: `
                <p>Your role (<strong>${escalationRoleName}</strong>) has been set as the escalation Level 2 target for:</p>
                <div style="background-color: #f8fafc; padding: 16px 20px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 16px 0;">
                  <p style="margin: 0; font-size: 14px; color: #475569;"><strong>Category</strong>: ${categoryName}</p>
                  <p style="margin: 8px 0 0 0; font-size: 14px; color: #475569;"><strong>Subcategory</strong>: ${subCategoryName}</p>
                </div>
                <p>You will receive notification alerts for any tickets under this subcategory that breach their SLA timelines.</p>
              `
            })
          });
        }
      }
    }
  } catch (error) {
    console.error('Workflow notification email failure:', error);
  }

  success(res, null, 'Workflow saved');
});

exports.listWorkflows = asyncHandler(async (req, res) => {
  const result = await adminRepository.listWorkflows();
  success(res, result, 'Workflows fetched');
});

exports.deleteWorkflow = asyncHandler(async (req, res) => {
  await adminRepository.deleteWorkflow(req.params.id);
  success(res, null, 'Workflow deleted');
});

exports.upsertConfig = asyncHandler(async (req, res) => {
  await adminRepository.upsertConfig(req.body.key, req.body.value, req.body.description);
  success(res, null, 'Configuration saved');
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const { mode } = req.query; // 'deactivate' or 'permanent'
  if (mode === 'permanent') {
    try {
      await employeeRepository.permanentlyDelete(req.params.id);
      await auditService.record(req.user.employeeId, 'User Permanently Deleted', 'Employees', null, { employeeId: req.params.id });
      success(res, null, 'User profile permanently deleted');
    } catch (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED' || String(err.message).toLowerCase().includes('foreign key constraint') || String(err.message).toLowerCase().includes('cannot delete or update a parent row')) {
        throw new AppError('Cannot permanently delete user because they have associated tickets, notifications, or assignments. Consider making them inactive instead.', 400);
      }
      throw err;
    }
  } else {
    await employeeRepository.remove(req.params.id);
    await auditService.record(req.user.employeeId, 'User Deactivated', 'Employees', null, { employeeId: req.params.id });
    success(res, null, 'User deactivated');
  }
});

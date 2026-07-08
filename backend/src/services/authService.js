const axios = require('axios');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const employeeRepository = require('../repositories/employeeRepository');
const { issueToken } = require('./tokenService');
const { AppError } = require('../utils/errors');
const auditService = require('./auditService');

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return {};
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(jsonPayload);
  } catch (e) {
    return {};
  }
}

function normalizeSsoUser(payload, email) {
  const token = payload?.accessToken || payload?.idToken || payload?.data?.accessToken || '';
  const decoded = decodeJwtPayload(token);
  const data = payload?.data?.user || payload?.user || payload?.data || payload || {};

  const userId = data.userId || decoded.user_id || decoded.employee_id || decoded.sub || email;
  const name = data.name || decoded.name || email;
  const userEmail = data.email || decoded.email || email;
  const mobile = data.mobileNumber || data.mobile || decoded.mobile || decoded.phone || null;
  const departmentName = data.departmentName || decoded.department || data.department || null;
  const gradeCode = data.gradeCode || decoded.grade || null;
  const gradeTitle = data.gradeTitle || decoded.grade_title || data.gradetitle || data.gradetirle || data.designation || null;

  return {
    EmployeeID: String(userId).slice(0, 20),
    EmployeeName: name,
    Email: userEmail,
    Mobile: mobile,
    DepartmentName: departmentName,
    GradeCode: gradeCode,
    GradeTitle: gradeTitle,
    RoleID: 1,
    IsActive: true,
    refreshToken: payload?.refreshToken || payload?.data?.refreshToken || data.refreshToken || null
  };
}

async function ssoLogin({ email, password }) {
  let ssoPayload;
  try {
    const response = await axios.post(env.sso.loginUrl, { email, password, clientId: env.sso.clientId }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000
    });
    ssoPayload = response.data;
  } catch (error) {
    throw new AppError('SSO authentication failed', error.response?.status === 401 ? 401 : 502, error.response?.data);
  }

  const normalized = normalizeSsoUser(ssoPayload, email);
  const employee = await employeeRepository.upsert(normalized);
  await auditService.record(employee.EmployeeID, 'User Logged In', 'Employees', null, { method: 'sso' });
  return { token: issueToken(employee), employee, refreshToken: normalized.refreshToken, sso: ssoPayload };
}

async function localProfileLogin({ email, password }) {
  if (!email) throw new AppError('Email or Employee ID is required', 400);
  if (!password) throw new AppError('Password is required', 400);

  // 1. Try lookup by unique Employee ID first
  let employee = await employeeRepository.findById(email);
  if (employee) {
    if (!employee.IsActive) throw new AppError('User not found or inactive', 401);
    if (employee.PasswordHash) {
      const match = await bcrypt.compare(password, employee.PasswordHash);
      if (!match) throw new AppError('Invalid credentials', 401);
    } else {
      throw new AppError('This profile is not configured for local login', 401);
    }
    await auditService.record(employee.EmployeeID, 'User Logged In', 'Employees', null, { method: 'local' });
    return { token: issueToken(employee), employee };
  }

  // 2. If not found by Employee ID, lookup all HR/Admin profiles sharing this Email
  const { query } = require('../config/db');
  const rows = await query(`
    SELECT e.*, r.RoleName AS roleName
    FROM Employees e
    LEFT JOIN Roles r ON r.RoleID = e.RoleID
    WHERE e.Email = :email AND e.RoleID <> 1 AND e.IsActive = TRUE
  `, { email });

  if (rows.length === 0) {
    throw new AppError('User not found or inactive', 401);
  }

  // Scan candidates to find the one matching the password
  for (const candidate of rows) {
    if (candidate.PasswordHash) {
      const match = await bcrypt.compare(password, candidate.PasswordHash);
      if (match) {
        employee = candidate;
        break;
      }
    }
  }

  if (!employee) {
    throw new AppError('Invalid credentials', 401);
  }

  await auditService.record(employee.EmployeeID, 'User Logged In', 'Employees', null, { method: 'local' });
  return { token: issueToken(employee), employee };
}

async function logout(refreshToken) {
  if (!refreshToken) return;
  await axios.post(env.sso.logoutUrl, { refreshToken }, { headers: { 'Content-Type': 'application/json' }, timeout: 10000 });
}

const verificationCodes = new Map();

async function forgotPassword({ email }) {
  if (!email) throw new AppError('Email or Employee ID is required', 400);
  
  let employee = await employeeRepository.findById(email);
  if (!employee) {
    employee = await employeeRepository.findByEmail(email);
  }
  if (!employee) throw new AppError('Account not found', 404);
  
  // Enforce that only HR/Admin team members can reset passwords via this flow
  if (employee.RoleID === 1) {
    throw new AppError('Employee accounts must use the Employee Login portal to reset their password.', 403);
  }
  
  const targetEmail = employee.Email;
  if (!targetEmail) throw new AppError('No email address associated with this profile', 400);
  
  // Generate 6-digit random code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store code in memory (valid for 10 minutes)
  verificationCodes.set(targetEmail.toLowerCase(), {
    code,
    expiresAt: Date.now() + 10 * 60 * 1000
  });
  
  const emailService = require('./emailService');
  const htmlContent = emailService.buildAttractiveEmailHtml({
    title: 'Password Reset Verification',
    greeting: 'Dear Sir/Mam,',
    contentHtml: `
      <p>You have requested to reset your password. Please use the following 6-digit verification code to complete the reset:</p>
      <div style="text-align: center; margin: 24px 0;">
        <span style="font-size: 28px; font-weight: 800; color: #dc2626; letter-spacing: 4px; padding: 12px 28px; background-color: #f8fafc; display: inline-block; border-radius: 8px; border: 1px dashed #cbd5e1;">
          ${code}
        </span>
      </div>
      <p>This verification code is valid for 10 minutes.</p>
      <p>If you did not request this change, please ignore this email.</p>
    `
  });
  
  await emailService.sendMail({
    to: targetEmail,
    subject: 'HR Ticketing - Password Reset Verification Code',
    text: `Your password reset verification code is: ${code}`,
    html: htmlContent
  });
  
  return { isEmployee: false, message: 'Verification code has been sent to your email.' };
}

async function resetPassword({ email, code, newPassword }) {
  if (!email || !code || !newPassword) {
    throw new AppError('Email or Employee ID, verification code, and new password are required', 400);
  }
  
  let employee = await employeeRepository.findById(email);
  if (!employee) {
    employee = await employeeRepository.findByEmail(email);
  }
  if (!employee) {
    throw new AppError('User not found', 404);
  }
  
  const targetEmail = employee.Email;
  if (!targetEmail) throw new AppError('No email associated with this profile', 400);
  
  const record = verificationCodes.get(targetEmail.toLowerCase());
  if (!record) {
    throw new AppError('Verification code not requested or expired', 400);
  }
  
  if (record.code !== String(code).trim()) {
    throw new AppError('Invalid verification code', 400);
  }
  
  if (Date.now() > record.expiresAt) {
    verificationCodes.delete(targetEmail.toLowerCase());
    throw new AppError('Verification code has expired', 400);
  }
  
  // Hash the new password
  const passwordHash = await bcrypt.hash(newPassword, 10);
  
  // Update password in database
  await employeeRepository.updatePassword(employee.EmployeeID, passwordHash);
  
  // Clean up verification memory
  verificationCodes.delete(targetEmail.toLowerCase());
  
  await auditService.record(employee.EmployeeID, 'Password Reset', 'Employees', null, { method: 'forgot-password' });
  return { success: true, message: 'Password has been reset successfully.' };
}

module.exports = { ssoLogin, localProfileLogin, logout, forgotPassword, resetPassword };

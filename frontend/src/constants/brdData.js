export const roleNames = {
  employee: 'Employee',
  executive: 'HR Executive',
  manager: 'HR Manager',
  head: 'HR Head',
  superAdmin: 'Super Admin'
};

export const adminRoles = [roleNames.superAdmin];
export const hrLeadershipRoles = [roleNames.manager, roleNames.head, roleNames.superAdmin];
export const hrDeskRoles = [roleNames.executive, ...hrLeadershipRoles];

export const ticketStatuses = ['Open', 'Assigned', 'In Progress', 'On Hold', 'Resolved', 'Closed', 'Reopened'];

export const prioritySla = {
  P1: { response: 2, resolution: 8, tone: 'Critical' },
  P2: { response: 4, resolution: 24, tone: 'High' },
  P3: { response: 8, resolution: 72, tone: 'Medium' },
  P4: { response: 24, resolution: 120, tone: 'Low' }
};

const p = (SubCategoryID, CategoryID, SubCategoryName, PriorityName) => ({
  SubCategoryID,
  CategoryID,
  SubCategoryName,
  PriorityName,
  ResponseSLAHours: prioritySla[PriorityName].response,
  ResolutionSLAHours: prioritySla[PriorityName].resolution
});

export const brdCategories = [
  { CategoryID: 1, CategoryName: 'Payroll' },
  { CategoryID: 2, CategoryName: 'Leave & Attendance' },
  { CategoryID: 3, CategoryName: 'Recruitment & Onboarding' },
  { CategoryID: 4, CategoryName: 'Employee Relations' },
  { CategoryID: 5, CategoryName: 'Benefits & Insurance' },
  { CategoryID: 6, CategoryName: 'Learning & Development' },
  { CategoryID: 7, CategoryName: 'IT-HR Coordination' },
  { CategoryID: 8, CategoryName: 'HR Administration' },
  { CategoryID: 9, CategoryName: 'Compliance' }
];

export const brdSubCategories = [
  p(1, 1, 'Salary Not Credited', 'P1'), p(2, 1, 'Incorrect Salary', 'P2'), p(3, 1, 'Payslip Request', 'P4'),
  p(4, 1, 'Tax (TDS) Queries', 'P3'), p(5, 1, 'Full & Final Settlement', 'P2'), p(6, 1, 'Bonus/Incentive Query', 'P3'),
  p(7, 1, 'Reimbursement Claims', 'P3'), p(8, 2, 'Leave Application Issue', 'P3'), p(9, 2, 'Leave Balance Mismatch', 'P2'),
  p(10, 2, 'Attendance Correction', 'P2'), p(11, 2, 'Shift Allocation Issue', 'P2'), p(12, 2, 'Holiday Working Credit', 'P3'),
  p(13, 2, 'Comp-off Request', 'P3'), p(14, 2, 'Relocation Leave', 'P3'), p(15, 2, 'OD/Half Day', 'P3'),
  p(16, 2, 'Shift Working', 'P3'), p(17, 3, 'Joining Formalities', 'P3'), p(18, 3, 'Medical Insurance Card', 'P2'),
  p(19, 3, 'Portal Access', 'P3'), p(20, 3, 'IT Accessories', 'P3'), p(21, 3, 'JD Not Assigned', 'P2'),
  p(22, 3, 'KRA Not Assigned', 'P4'), p(23, 4, 'Workplace Harassment', 'P1'), p(24, 4, 'Misconduct Complaint', 'P1'),
  p(25, 4, 'Supervisor Issue', 'P2'), p(26, 4, 'Policy Violation', 'P2'), p(27, 4, 'Disciplinary Action Query', 'P3'),
  p(28, 4, 'General Grievance', 'P2'), p(29, 5, 'Relocation Claim', 'P2'), p(30, 5, 'Travel Claim Issue', 'P2'),
  p(31, 5, 'PF Withdrawal', 'P3'), p(32, 5, 'ESIC Query', 'P3'), p(33, 5, 'Perquisite Query', 'P3'),
  p(34, 5, 'Benefit Policy Clarification', 'P4'), p(35, 5, 'Flexi Benefit', 'P2'), p(36, 5, 'ESOP', 'P2'),
  p(37, 6, 'Training Nomination', 'P4'), p(38, 6, 'Training Schedule', 'P4'), p(39, 6, 'Certification Issue', 'P3'),
  p(40, 6, 'LMS Access', 'P2'), p(41, 6, 'Skill Development Request', 'P4'), p(42, 7, 'HRMS Access Issue', 'P1'),
  p(43, 7, 'Email ID Creation', 'P2'), p(44, 7, 'System Access Request', 'P2'), p(45, 7, 'Password Reset', 'P2'),
  p(46, 7, 'Biometric Issue', 'P2'), p(47, 8, 'ID Card Issue', 'P3'), p(48, 8, 'Address Change', 'P4'),
  p(49, 8, 'Bank Detail Update', 'P2'), p(50, 8, 'Document Request', 'P4'), p(51, 8, 'Personal Data Correction', 'P2'),
  p(52, 9, 'POSH Complaint', 'P1'), p(53, 9, 'SA8000 Complaint', 'P1'), p(54, 9, 'Safety Concern', 'P1'),
  p(55, 9, 'Whistleblower Complaint', 'P1'), p(56, 9, 'Code Of Conduct Violation', 'P1')
];

export const dashboardProfiles = {
  Employee: ['Open Tickets', 'Pending Tickets', 'Resolved Tickets', 'Closed Tickets', 'Average Resolution Time', 'CSAT Score'],
  'HR Executive': ['Assigned Tickets', 'Pending Tickets', 'Overdue Tickets', "Today's Workload", 'Escalated Tickets', 'Upcoming SLA Breaches'],
  'HR Manager': ['Department Performance', 'Executive Performance', 'Average Resolution Time', 'Category Analysis', 'SLA Compliance', 'CSAT'],
  'HR Head': ['Organization Summary', 'Department Comparison', 'Monthly Trends', 'Executive Ranking', 'Escalation Overview', 'Top Issues'],
  Admin: ['User Statistics', 'Ticket Statistics', 'Role Distribution', 'System Usage', 'Audit Summary', 'Login Statistics'],
  'Super Admin': ['Global Analytics', 'Email Queue', 'Server Status', 'System Configuration', 'Every Employee', 'Every Ticket']
};


export const reportCatalog = [
  'Ticket Volume Trends', 'Category Analysis', 'Department Analysis', 'Executive Performance', 'Priority Distribution',
  'Open vs Closed', 'Monthly Trends', 'Yearly Trends', 'SLA Compliance', 'Response Time', 'Resolution Time',
  'Escalation Analysis', 'Employee Satisfaction'
];

export const escalationLevels = [
  { level: 'Level 1', owner: 'HR Executive' },
  { level: 'Level 2', owner: 'HR Manager' },
  { level: 'Level 3', owner: 'HR Head' }
];

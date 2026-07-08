DROP DATABASE IF EXISTS HR_Ticketing_DB;
CREATE DATABASE HR_Ticketing_DB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE HR_Ticketing_DB;

CREATE TABLE IF NOT EXISTS Roles (
  RoleID INT AUTO_INCREMENT PRIMARY KEY,
  RoleName VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO Roles(RoleID, RoleName) VALUES
(1,'Employee'), (2,'HR Executive'), (3,'HR Manager'), (5,'HR Head'), (6,'Super Admin');

CREATE TABLE IF NOT EXISTS Employees (
  EmployeeID VARCHAR(20) PRIMARY KEY,
  EmployeeName VARCHAR(150) NOT NULL,
  Email VARCHAR(150) UNIQUE,
  Mobile VARCHAR(20),
  DepartmentName VARCHAR(100) NULL,
  GradeCode VARCHAR(50) NULL,
  GradeTitle VARCHAR(100) NULL,
  RoleID INT,
  IsActive BOOLEAN DEFAULT TRUE,
  PasswordHash VARCHAR(255) NULL,
  CreatedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  UpdatedDate DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT FK_EmployeeRole FOREIGN KEY(RoleID) REFERENCES Roles(RoleID)
);

INSERT IGNORE INTO Employees(EmployeeID, EmployeeName, Email, Department, Designation, Plant, RoleID, IsActive, PasswordHash) VALUES
('HREXEC01', 'HR Executive', 'executive@lmel.com', 'HR', 'HR Executive', 'Corporate', 2, TRUE, '$2b$10$dT2KdE8nOg46kADY2vdwbe/7wSA23QCRrvumpxZSsrAOVtO3m5NZC'),
('HRMGR01', 'HR Manager', 'manager@lmel.com', 'HR', 'HR Manager', 'Corporate', 3, TRUE, '$2b$10$dT2KdE8nOg46kADY2vdwbe/7wSA23QCRrvumpxZSsrAOVtO3m5NZC'),
('HRHEAD01', 'HR Head', 'head@lmel.com', 'HR', 'HR Head', 'Corporate', 5, TRUE, '$2b$10$dT2KdE8nOg46kADY2vdwbe/7wSA23QCRrvumpxZSsrAOVtO3m5NZC'),
('SADMIN01', 'Super Admin', 'superadmin@lmel.com', 'IT', 'Super Admin', 'Corporate', 6, TRUE, '$2b$10$dT2KdE8nOg46kADY2vdwbe/7wSA23QCRrvumpxZSsrAOVtO3m5NZC');

CREATE TABLE IF NOT EXISTS Priorities (
  PriorityID INT AUTO_INCREMENT PRIMARY KEY,
  PriorityName VARCHAR(10) UNIQUE,
  ResponseSLAHours INT NOT NULL,
  ResolutionSLAHours INT NOT NULL
);

INSERT IGNORE INTO Priorities(PriorityID, PriorityName, ResponseSLAHours, ResolutionSLAHours) VALUES
(1,'P1',2,8), (2,'P2',4,24), (3,'P3',8,72), (4,'P4',24,120);

CREATE TABLE IF NOT EXISTS Categories (
  CategoryID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryName VARCHAR(150) NOT NULL UNIQUE,
  IsActive BOOLEAN DEFAULT TRUE
);

INSERT IGNORE INTO Categories(CategoryID, CategoryName) VALUES
(1,'Payroll'), (2,'Leave & Attendance'), (3,'Recruitment & Onboarding'),
(4,'Employee Relations'), (5,'Benefits & Insurance'), (6,'Learning & Development'),
(7,'IT-HR Coordination'), (8,'HR Administration'), (9,'Compliance');

CREATE TABLE IF NOT EXISTS SubCategories (
  SubCategoryID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryID INT NOT NULL,
  SubCategoryName VARCHAR(200) NOT NULL,
  PriorityID INT NOT NULL,
  IsActive BOOLEAN DEFAULT TRUE,
  UNIQUE KEY UK_SubCategory (CategoryID, SubCategoryName),
  CONSTRAINT FK_SubCategory_Category FOREIGN KEY(CategoryID) REFERENCES Categories(CategoryID),
  CONSTRAINT FK_SubCategory_Priority FOREIGN KEY(PriorityID) REFERENCES Priorities(PriorityID)
);

INSERT IGNORE INTO SubCategories(SubCategoryID, CategoryID, SubCategoryName, PriorityID) VALUES
(1,1,'Salary Not Credited',1),(2,1,'Incorrect Salary',2),(3,1,'Payslip Request',4),(4,1,'Tax (TDS) Queries',3),
(5,1,'Full & Final Settlement',2),(6,1,'Bonus/Incentive Query',3),(7,1,'Reimbursement Claims',3),
(8,2,'Leave Application Issue',3),(9,2,'Leave Balance Mismatch',2),(10,2,'Attendance Correction',2),(11,2,'Shift Allocation Issue',2),
(12,2,'Holiday Working Credit',3),(13,2,'Comp-off Request',3),(14,2,'Relocation Leave',3),(15,2,'OD/Half Day',3),(16,2,'Shift Working',3),
(17,3,'Joining Formalities',3),(18,3,'Medical Insurance Card',2),(19,3,'Portal Access',3),(20,3,'IT Accessories',3),(21,3,'JD Not Assigned',2),(22,3,'KRA Not Assigned',4),
(23,4,'Workplace Harassment',1),(24,4,'Misconduct Complaint',1),(25,4,'Supervisor Issue',2),(26,4,'Policy Violation',2),(27,4,'Disciplinary Action Query',3),(28,4,'General Grievance',2),
(29,5,'Relocation Claim',2),(30,5,'Travel Claim Issue',2),(31,5,'PF Withdrawal',3),(32,5,'ESIC Query',3),(33,5,'Perquisite Query',3),(34,5,'Benefit Policy Clarification',4),(35,5,'Flexi Benefit',2),(36,5,'ESOP',2),
(37,6,'Training Nomination',4),(38,6,'Training Schedule',4),(39,6,'Certification Issue',3),(40,6,'LMS Access',2),(41,6,'Skill Development Request',4),
(42,7,'HRMS Access Issue',1),(43,7,'Email ID Creation',2),(44,7,'System Access Request',2),(45,7,'Password Reset',2),(46,7,'Biometric Issue',2),
(47,8,'ID Card Issue',3),(48,8,'Address Change',4),(49,8,'Bank Detail Update',2),(50,8,'Document Request',4),(51,8,'Personal Data Correction',2),
(52,9,'POSH Complaint',1),(53,9,'SA8000 Complaint',1),(54,9,'Safety Concern',1),(55,9,'Whistleblower Complaint',1),(56,9,'Code Of Conduct Violation',1);

CREATE TABLE IF NOT EXISTS TicketStatus (
  StatusID INT AUTO_INCREMENT PRIMARY KEY,
  StatusName VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO TicketStatus(StatusID, StatusName) VALUES
(1,'Open'), (2,'Assigned'), (3,'In Progress'), (4,'On Hold'), (5,'Resolved'), (6,'Closed'), (7,'Reopened');

CREATE TABLE IF NOT EXISTS SystemConfig (
  ConfigKey VARCHAR(100) PRIMARY KEY,
  ConfigValue VARCHAR(500) NOT NULL,
  Description VARCHAR(300),
  UpdatedDate DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO SystemConfig(ConfigKey, ConfigValue, Description) VALUES
('AUTO_CLOSE_DAYS','2','Resolved tickets auto-close after this many days'),
('REOPEN_ALLOWED_DAYS','3','Employees can reopen closed/resolved tickets within this many days'),
('SLA_WARNING_MINUTES','60','Warn before resolution SLA breach');

CREATE TABLE IF NOT EXISTS Tickets (
  TicketID INT AUTO_INCREMENT PRIMARY KEY,
  TicketNumber VARCHAR(30) NOT NULL UNIQUE,
  EmployeeID VARCHAR(20) NOT NULL,
  CategoryID INT NOT NULL,
  SubCategoryID INT NOT NULL,
  PriorityID INT NOT NULL,
  Subject VARCHAR(250) NOT NULL,
  Description LONGTEXT,
  Attachment VARCHAR(500),
  AssignedTo VARCHAR(20),
  StatusID INT NOT NULL,
  FirstResponseDate DATETIME,
  ResponseDue DATETIME,
  ResolutionDue DATETIME,
  SLABreached BOOLEAN DEFAULT FALSE,
  CreatedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  UpdatedDate DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ResolvedDate DATETIME,
  ClosedDate DATETIME,
  CloseApproved TINYINT DEFAULT 0,
  CloseApprovalPending TINYINT DEFAULT 0,
  SlaWarningSent TINYINT DEFAULT 0,
  CONSTRAINT FK_Ticket_Employee FOREIGN KEY(EmployeeID) REFERENCES Employees(EmployeeID),
  CONSTRAINT FK_Ticket_Category FOREIGN KEY(CategoryID) REFERENCES Categories(CategoryID),
  CONSTRAINT FK_Ticket_SubCategory FOREIGN KEY(SubCategoryID) REFERENCES SubCategories(SubCategoryID),
  CONSTRAINT FK_Ticket_Priority FOREIGN KEY(PriorityID) REFERENCES Priorities(PriorityID),
  CONSTRAINT FK_Ticket_Status FOREIGN KEY(StatusID) REFERENCES TicketStatus(StatusID),
  CONSTRAINT FK_Ticket_AssignedTo FOREIGN KEY(AssignedTo) REFERENCES Employees(EmployeeID)
);

CREATE TABLE IF NOT EXISTS TicketHistory (
  HistoryID INT AUTO_INCREMENT PRIMARY KEY,
  TicketID INT NOT NULL,
  OldStatus INT,
  NewStatus INT,
  ChangedBy VARCHAR(20),
  Remarks LONGTEXT,
  ChangedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT FK_History_Ticket FOREIGN KEY(TicketID) REFERENCES Tickets(TicketID),
  CONSTRAINT FK_History_OldStatus FOREIGN KEY(OldStatus) REFERENCES TicketStatus(StatusID),
  CONSTRAINT FK_History_NewStatus FOREIGN KEY(NewStatus) REFERENCES TicketStatus(StatusID)
);

CREATE TABLE IF NOT EXISTS Escalations (
  EscalationID INT AUTO_INCREMENT PRIMARY KEY,
  TicketID INT NOT NULL,
  EscalationLevel INT,
  EscalatedTo VARCHAR(20),
  Reason VARCHAR(300),
  EscalationDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT FK_Escalation_Ticket FOREIGN KEY(TicketID) REFERENCES Tickets(TicketID),
  CONSTRAINT FK_Escalation_User FOREIGN KEY(EscalatedTo) REFERENCES Employees(EmployeeID)
);

CREATE TABLE IF NOT EXISTS TicketAttachments (
  AttachmentID INT AUTO_INCREMENT PRIMARY KEY,
  TicketID INT NOT NULL,
  FileName VARCHAR(250),
  OriginalName VARCHAR(250),
  MimeType VARCHAR(120),
  FileSize BIGINT,
  FilePath VARCHAR(500),
  UploadedBy VARCHAR(20),
  UploadedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT FK_Attachment_Ticket FOREIGN KEY(TicketID) REFERENCES Tickets(TicketID),
  CONSTRAINT FK_Attachment_User FOREIGN KEY(UploadedBy) REFERENCES Employees(EmployeeID)
);

CREATE TABLE IF NOT EXISTS Notifications (
  NotificationID INT AUTO_INCREMENT PRIMARY KEY,
  TicketID INT,
  EmployeeID VARCHAR(20),
  NotificationType VARCHAR(50),
  NotificationText LONGTEXT,
  Channel VARCHAR(30) DEFAULT 'in_app',
  IsRead BOOLEAN DEFAULT FALSE,
  SentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT FK_Notification_Ticket FOREIGN KEY(TicketID) REFERENCES Tickets(TicketID),
  CONSTRAINT FK_Notification_Employee FOREIGN KEY(EmployeeID) REFERENCES Employees(EmployeeID)
);

CREATE TABLE IF NOT EXISTS FAQ (
  FAQID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryID INT NOT NULL,
  Question VARCHAR(500) NOT NULL,
  Answer LONGTEXT,
  IsActive BOOLEAN DEFAULT TRUE,
  CONSTRAINT FK_FAQ_Category FOREIGN KEY(CategoryID) REFERENCES Categories(CategoryID)
);

CREATE TABLE IF NOT EXISTS Feedback (
  FeedbackID INT AUTO_INCREMENT PRIMARY KEY,
  TicketID INT NOT NULL UNIQUE,
  Rating INT CHECK (Rating BETWEEN 1 AND 5),
  Comments LONGTEXT,
  SubmittedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT FK_Feedback_Ticket FOREIGN KEY(TicketID) REFERENCES Tickets(TicketID)
);

CREATE TABLE IF NOT EXISTS WorkflowAssignment (
  WorkflowID INT AUTO_INCREMENT PRIMARY KEY,
  CategoryID INT NOT NULL,
  SubCategoryID INT NOT NULL,
  AssignedRoleID INT,
  AssignedEmployeeID VARCHAR(20),
  EscalationRoleID INT DEFAULT 3,
  IsApprovalRequired BOOLEAN DEFAULT FALSE,
  IsActive BOOLEAN DEFAULT TRUE,
  UNIQUE KEY UK_Workflow (CategoryID, SubCategoryID),
  CONSTRAINT FK_Workflow_Category FOREIGN KEY(CategoryID) REFERENCES Categories(CategoryID),
  CONSTRAINT FK_Workflow_SubCategory FOREIGN KEY(SubCategoryID) REFERENCES SubCategories(SubCategoryID),
  CONSTRAINT FK_Workflow_Role FOREIGN KEY(AssignedRoleID) REFERENCES Roles(RoleID),
  CONSTRAINT FK_Workflow_EscalationRole FOREIGN KEY(EscalationRoleID) REFERENCES Roles(RoleID),
  CONSTRAINT FK_Workflow_Employee FOREIGN KEY(AssignedEmployeeID) REFERENCES Employees(EmployeeID)
);

INSERT IGNORE INTO WorkflowAssignment(CategoryID, SubCategoryID, AssignedRoleID)
SELECT CategoryID, SubCategoryID, 2 FROM SubCategories;

CREATE TABLE IF NOT EXISTS AuditLog (
  AuditID INT AUTO_INCREMENT PRIMARY KEY,
  UserID VARCHAR(20),
  ActionPerformed VARCHAR(250),
  TableName VARCHAR(100),
  RecordID INT,
  Details JSON,
  ActionDate DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO FAQ(FAQID, CategoryID, Question, Answer) VALUES
(1,1,'When is salary credited?','Salary is generally credited on the last working day of every month.'),
(2,2,'How do I apply for leave?','Leave can be applied through the Employee Self Service portal.'),
(3,5,'How do I claim medical reimbursement?','Submit the reimbursement form along with supporting bills to HR.'),
(4,6,'Where can I access LMS?','LMS can be accessed using your company credentials.'),
(5,8,'How can I update my bank details?','Submit a bank update request with cancelled cheque to HR.');

DELIMITER $$
CREATE PROCEDURE ensure_index(IN p_table VARCHAR(64), IN p_index VARCHAR(64), IN p_sql TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = p_table AND index_name = p_index
  ) THEN
    SET @ddl = p_sql;
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$

CREATE PROCEDURE ensure_column(IN p_table VARCHAR(64), IN p_column VARCHAR(64), IN p_sql TEXT)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = p_table AND column_name = p_column
  ) THEN
    SET @ddl = p_sql;
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END$$
DELIMITER ;

CALL ensure_index('Tickets','IDX_Employee','CREATE INDEX IDX_Employee ON Tickets(EmployeeID)');
CALL ensure_index('Tickets','IDX_Status','CREATE INDEX IDX_Status ON Tickets(StatusID)');
CALL ensure_index('Tickets','IDX_AssignedTo','CREATE INDEX IDX_AssignedTo ON Tickets(AssignedTo)');
CALL ensure_index('Tickets','IDX_CreatedDate','CREATE INDEX IDX_CreatedDate ON Tickets(CreatedDate)');
CALL ensure_index('Tickets','IDX_ResolutionDue','CREATE INDEX IDX_ResolutionDue ON Tickets(ResolutionDue)');
CALL ensure_index('TicketHistory','IDX_History_Ticket','CREATE INDEX IDX_History_Ticket ON TicketHistory(TicketID)');
CALL ensure_index('Escalations','IDX_Escalation_Ticket','CREATE INDEX IDX_Escalation_Ticket ON Escalations(TicketID)');
CALL ensure_index('TicketAttachments','IDX_Attachment_Ticket','CREATE INDEX IDX_Attachment_Ticket ON TicketAttachments(TicketID)');
CALL ensure_index('Notifications','IDX_Notification_User','CREATE INDEX IDX_Notification_User ON Notifications(EmployeeID, IsRead)');
CALL ensure_index('FAQ','IDX_FAQ_Category','CREATE INDEX IDX_FAQ_Category ON FAQ(CategoryID)');
CALL ensure_index('AuditLog','IDX_Audit_User','CREATE INDEX IDX_Audit_User ON AuditLog(UserID)');
CALL ensure_index('AuditLog','IDX_Audit_Date','CREATE INDEX IDX_Audit_Date ON AuditLog(ActionDate)');
DROP PROCEDURE ensure_index;
CALL ensure_column('Employees','PasswordHash','ALTER TABLE Employees ADD COLUMN PasswordHash VARCHAR(255) NULL');
DROP PROCEDURE ensure_column;

CREATE OR REPLACE VIEW vw_HRDashboard AS
SELECT t.TicketID, t.TicketNumber, e.EmployeeName, c.CategoryName, s.SubCategoryName,
       p.PriorityName, ts.StatusName, t.CreatedDate, t.AssignedTo, t.ResponseDue, t.ResolutionDue
FROM Tickets t
JOIN Employees e ON t.EmployeeID=e.EmployeeID
JOIN Categories c ON t.CategoryID=c.CategoryID
JOIN SubCategories s ON t.SubCategoryID=s.SubCategoryID
JOIN Priorities p ON t.PriorityID=p.PriorityID
JOIN TicketStatus ts ON t.StatusID=ts.StatusID;

CREATE OR REPLACE VIEW vw_EmployeeDashboard AS
SELECT EmployeeID, COUNT(*) TotalTickets, SUM(StatusID=1) OpenTickets,
       SUM(StatusID=5) ResolvedTickets, SUM(StatusID=6) ClosedTickets
FROM Tickets GROUP BY EmployeeID;

SELECT 'HR Ticketing Database Ready Successfully' AS Message;

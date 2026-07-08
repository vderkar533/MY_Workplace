# HR Ticketing Backend

Node.js + Express.js + MySQL backend for the HR Ticketing Tool. It uses `mysql2` directly with a layered structure:

- `src/controllers` HTTP request handlers
- `src/routes` REST route definitions
- `src/services` business logic
- `src/repositories` MySQL access
- `src/middleware` auth, validation, uploads, errors
- `src/config` environment and database config
- `src/cron` SLA warning, breach escalation, and auto-close jobs
- `db/schema.sql` idempotent database setup script

## Setup

```powershell
cd C:\HR\backend
copy .env.example .env
npm install
```

Update `.env` with MySQL credentials and JWT secret.

Create/update the database:

```powershell
mysql -u root -p < db/schema.sql
```

Run the API:

```powershell
npm start
```

Health check:

```text
GET /health
```

## Auth

- `POST /api/auth/sso-login` accepts `{ "email": "...", "password": "..." }`, calls the SSO endpoint with `clientId=internal-portal`, upserts the employee as role `Employee`, and returns a JWT.
- `POST /api/auth/profile-login` is for Admin-created HR/Admin profiles already stored in `Employees`.
- Send `Authorization: Bearer <token>` for protected APIs.

## Main APIs

- Tickets: `/api/tickets`
- Masters: `/api/master/categories`, `/api/master/subcategories`, `/api/master/priorities`, `/api/master/statuses`
- Admin: `/api/admin/users`, `/api/admin/categories`, `/api/admin/subcategories`, `/api/admin/workflows`, `/api/admin/config`
- FAQ: `/api/faq`
- Feedback/CSAT: `/api/feedback`
- Dashboards: `/api/dashboards/me`, `/api/dashboards/all`
- Reports: `/api/reports/tickets.xlsx`, `/api/reports/tickets.pdf`
- Notifications: `/api/notifications`

## Notes

- Attachments are stored under `uploads/tickets` and metadata is saved in `TicketAttachments`.
- Priority is derived from the selected subcategory. SLA due dates are calculated from the priority.
- Ticket numbers use `HR-YYYY-000001`.
- Email is skipped unless SMTP values are configured. In-app notifications are always stored.
- WhatsApp can be added later by extending `notificationService`.

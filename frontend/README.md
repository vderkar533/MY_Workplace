# LMEL HR Ticketing Frontend

React frontend for the HR Ticketing Tool. It follows a corporate operations layout with a fixed sidebar, top navigation, dashboard cards, tables, filters, forms, charts, notifications, and role-based views.

## Setup

```powershell
cd C:\HR\frontend
copy .env.example .env
npm install
npm run dev
```

Default API base URL:

```text
http://localhost:5000/api
```

Update `VITE_API_BASE_URL` in `.env` if your backend runs elsewhere.

## Main Screens

- `/login` SSO and profile login
- `/dashboard` role-aware dashboard
- `/tickets/create` employee ticket creation with priority/SLA preview
- `/tickets/my` ticket list with filters/search/pagination
- `/tickets/:id` ticket details and timeline
- `/hr-executive/assigned` HR Executive work queue
- `/hr-manager/all-tickets` HR Manager all-ticket view
- `/hr-manager/escalations` SLA escalation queue
- `/admin/*` category, subcategory, workflow, FAQ, users, reports, and settings
- `/knowledge-base` employee FAQ search
- `/feedback` CSAT feedback

## Notes

- Uses Material UI, React Router DOM, Axios, React Context API, React Hook Form, React Icons, SweetAlert2, React Toastify, Chart.js, Day.js, and CSS Modules.
- JWT is stored in local storage and attached through the Axios interceptor.
- Report exports are downloaded through authenticated Axios blob requests.

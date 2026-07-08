import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ProtectedRoute from './layouts/ProtectedRoute';
import RoleRoute from './layouts/RoleRoute';
import Loader from './components/Loader/Loader';

const Login = lazy(() => import('./pages/Login/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const CreateTicket = lazy(() => import('./pages/Tickets/CreateTicket/CreateTicket'));
const MyTickets = lazy(() => import('./pages/Tickets/MyTickets/MyTickets'));
const TicketDetails = lazy(() => import('./pages/Tickets/TicketDetails/TicketDetails'));
const EditTicket = lazy(() => import('./pages/Tickets/EditTicket/EditTicket'));
const AssignedTickets = lazy(() => import('./pages/HRExecutive/AssignedTickets/AssignedTickets'));
const UpdateTicket = lazy(() => import('./pages/HRExecutive/UpdateTicket/UpdateTicket'));
const AllTickets = lazy(() => import('./pages/HRManager/AllTickets/AllTickets'));
const Escalations = lazy(() => import('./pages/HRManager/Escalations/Escalations'));
const Categories = lazy(() => import('./pages/Admin/Categories/Categories'));
const SubCategories = lazy(() => import('./pages/Admin/SubCategories/SubCategories'));
const Workflow = lazy(() => import('./pages/Admin/Workflow/Workflow'));
const FAQAdmin = lazy(() => import('./pages/Admin/FAQ/FAQ'));
const Users = lazy(() => import('./pages/Admin/Users/Users'));
const Reports = lazy(() => import('./pages/Admin/Reports/Reports'));
const Settings = lazy(() => import('./pages/Admin/Settings/Settings'));
const EmployeeMaster = lazy(() => import('./pages/Admin/EmployeeMaster/EmployeeMaster'));
const SuperAdmin = lazy(() => import('./pages/Admin/SuperAdmin/SuperAdmin'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase/KnowledgeBase'));

function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets/create" element={<CreateTicket />} />
            <Route path="/tickets/my" element={<MyTickets />} />
            <Route path="/tickets/:id" element={<TicketDetails />} />
            <Route path="/tickets/:id/edit" element={<EditTicket />} />
            <Route path="/hr-executive/assigned" element={<RoleRoute roles={['HR Executive', 'HR Manager', 'HR Head', 'Super Admin']}><AssignedTickets /></RoleRoute>} />
            <Route path="/hr-executive/tickets/:id/update" element={<RoleRoute roles={['HR Executive', 'HR Manager', 'HR Head', 'Super Admin']}><UpdateTicket /></RoleRoute>} />
            <Route path="/hr-manager/all-tickets" element={<RoleRoute roles={['HR Manager', 'HR Head', 'Super Admin']}><AllTickets /></RoleRoute>} />
            <Route path="/hr-manager/escalations" element={<RoleRoute roles={['HR Manager', 'HR Head']}><Escalations /></RoleRoute>} />
            <Route path="/admin/employee-master" element={<RoleRoute roles={['HR Executive', 'HR Manager', 'HR Head', 'Super Admin']}><EmployeeMaster /></RoleRoute>} />
            <Route path="/admin/categories" element={<RoleRoute roles={['Super Admin']}><Categories /></RoleRoute>} />
            <Route path="/admin/subcategories" element={<RoleRoute roles={['Super Admin']}><SubCategories /></RoleRoute>} />
            <Route path="/admin/workflow" element={<RoleRoute roles={['Super Admin', 'HR Manager', 'HR Head']}><Workflow /></RoleRoute>} />
            <Route path="/admin/faq" element={<RoleRoute roles={['HR Executive', 'HR Manager', 'HR Head', 'Super Admin']}><FAQAdmin /></RoleRoute>} />
            <Route path="/admin/users" element={<RoleRoute roles={['HR Head', 'HR Manager', 'Super Admin']}><Users /></RoleRoute>} />
            <Route path="/admin/reports" element={<RoleRoute roles={['HR Executive', 'HR Manager', 'HR Head', 'Super Admin']}><Reports /></RoleRoute>} />
            <Route path="/admin/settings" element={<RoleRoute roles={['Super Admin']}><Settings /></RoleRoute>} />
            <Route path="/admin/super-admin" element={<RoleRoute roles={['Super Admin']}><SuperAdmin /></RoleRoute>} />
            <Route path="/knowledge-base" element={<KnowledgeBase />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RoleRoute({ roles, children }) {
  const { role } = useAuth();
  return role === 'Super Admin' || roles.includes(role) ? children : <Navigate to="/dashboard" replace />;
}

export default RoleRoute;

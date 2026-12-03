import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ role, children }) {
  const userRole = localStorage.getItem('role');
  const allowed = role === 'exhibutor' ? ['exhibutor', 'exhibitor'] : [role];
  if (!allowed.includes(userRole)) return <Navigate to="/login" replace />;
  return children;
}

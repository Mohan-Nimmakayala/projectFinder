import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, admin = false }) {
  const { user, isAuthed } = useAuth();
  const location = useLocation();

  if (!isAuthed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingBlock from '../ui/LoadingBlock';

export default function ProtectedRoute({ children, admin = false }) {
  const { user, isAuthed, loading } = useAuth();
  const location = useLocation();

  // While auth is being restored from localStorage, show a loading indicator
  if (loading) return <LoadingBlock />;

  if (!isAuthed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (admin && user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

import { Navigate } from 'react-router-dom';
import LoadingState from './LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState label="Checking session..." />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}


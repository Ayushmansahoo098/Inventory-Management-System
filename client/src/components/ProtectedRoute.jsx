import { Link, Navigate } from 'react-router-dom';
import LoadingState from './LoadingState.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingState label="Checking your access..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length && !roles.includes(user.role)) {
    return (
      <div className="access-denied">
        <h2>Access denied</h2>
        <p>You do not have permission to open this area.</p>
        <Link className="btn btn--primary" to="/dashboard">
          Go back
        </Link>
      </div>
    );
  }

  return children;
}

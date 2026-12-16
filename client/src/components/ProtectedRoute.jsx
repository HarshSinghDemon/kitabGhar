import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Card from './ui/Card.jsx';

export function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-ink-muted dark:text-slate-400">
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-editorial text-2xl font-medium text-ink">Access Denied</h1>
          <p className="text-sm text-ink-muted">
            Your account role (<strong>{user.roleName || user.role}</strong>) does not have permission to access this area.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper hover:opacity-90"
            >
              Return to Bookstore
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;

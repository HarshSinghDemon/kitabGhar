import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import useAuth from '../../hooks/useAuth.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from || null;

  const [form, setForm] = useState({ usernameOrEmail: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(form);
      if (redirectFrom) {
        navigate(redirectFrom, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'librarian' || user.role === 'institutional_admin') {
        navigate('/library-ops', { replace: true });
      } else if (user.role === 'author') {
        navigate('/author-dashboard', { replace: true });
      } else if (user.role === 'publisher') {
        navigate('/publisher-dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="font-editorial text-3xl font-normal text-ink">Welcome Back</h1>
          <p className="text-sm text-ink-muted">
            Sign in to access your reading library, orders, and workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Username or Email"
            name="usernameOrEmail"
            required
            value={form.usernameOrEmail}
            onChange={(e) => setForm((p) => ({ ...p, usernameOrEmail: e.target.value }))}
            placeholder="reader@kitabghar.local or user1"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-xs font-medium text-accent hover:underline">
              Forgot password?
            </Link>
          </div>

          {error ? (
            <p className="rounded-xl border border-accent/40 bg-accent-soft px-3.5 py-2.5 text-xs text-ink">
              {error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          New to KitabGhar?{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default LoginPage;

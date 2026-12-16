import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { resetPassword } from '../../services/authService.js';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await resetPassword({ token, newPassword });
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="space-y-6">
        <h1 className="font-editorial text-center text-3xl font-normal text-ink">
          Set New Password
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Reset Token" required value={token} onChange={(e) => setToken(e.target.value)} />
          <Input
            label="New Password"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          {message ? (
            <p className="text-xs text-emerald-700 dark:text-emerald-400">
              {message}{' '}
              <Link to="/login" className="font-semibold underline">
                Sign In
              </Link>
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default ResetPasswordPage;

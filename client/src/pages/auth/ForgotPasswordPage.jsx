import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { forgotPassword } from '../../services/authService.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await forgotPassword(email);
      setResult(res);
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
          <h1 className="font-editorial text-3xl font-normal text-ink">Reset Password</h1>
          <p className="text-sm text-ink-muted">
            Enter your account email to receive password reset instructions
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          {result ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <p>{result.message}</p>
              {result.data?.devResetToken ? (
                <p className="mt-2 break-all">
                  Development reset token: <code>{result.data.devResetToken}</code> —{' '}
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(result.data.devResetToken)}`}
                    className="font-semibold underline"
                  >
                    Proceed to Reset
                  </Link>
                </p>
              ) : null}
            </div>
          ) : null}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Sending...' : 'Request Reset Link'}
          </Button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          <Link to="/login" className="font-medium text-accent hover:underline">
            Back to Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default ForgotPasswordPage;

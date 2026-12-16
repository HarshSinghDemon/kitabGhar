import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import { verifyEmail } from '../../services/authService.js';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState({ loading: true, message: '', error: '' });

  useEffect(() => {
    if (!token) {
      setStatus({ loading: false, message: '', error: 'Verification token is missing.' });
      return;
    }
    verifyEmail(token)
      .then(() => setStatus({ loading: false, message: 'Your email address has been verified.', error: '' }))
      .catch((err) => setStatus({ loading: false, message: '', error: err.message }));
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="space-y-4 text-center">
        <h1 className="font-editorial text-2xl font-normal text-ink">Email Verification</h1>
        {status.loading ? <p className="text-sm text-ink-muted">Verifying...</p> : null}
        {status.message ? <p className="text-sm text-sage">{status.message}</p> : null}
        {status.error ? <p className="text-sm text-accent">{status.error}</p> : null}
        <Link to="/dashboard" className="inline-block rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper">
          Go to Dashboard
        </Link>
      </Card>
    </div>
  );
}

export default VerifyEmailPage;

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import useAuth from '../../hooks/useAuth.js';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    role: 'customer',
    penName: '',
    publisherName: '',
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await register(form);
      if (data.user.role === 'author') {
        navigate('/author-dashboard', { replace: true });
      } else if (data.user.role === 'publisher') {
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
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card className="space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="font-editorial text-3xl font-normal text-ink">Create Your Account</h1>
          <p className="text-sm text-ink-muted">
            Join KitabGhar as a reader, author, publisher, or educator
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="First Name"
              name="firstName"
              required
              value={form.firstName}
              onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))}
            />
            <Input
              label="Last Name"
              name="lastName"
              required
              value={form.lastName}
              onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))}
            />
          </div>

          <Input
            label="Username"
            name="username"
            required
            helper="Alphanumeric, 3–50 characters"
            value={form.username}
            onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            required
            helper="Minimum 8 characters"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />

          <Select
            label="Account Role"
            name="role"
            value={form.role}
            onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
          >
            <option value="customer">Customer / Reader</option>
            <option value="author">Author</option>
            <option value="publisher">Publisher</option>
            <option value="educator">Educator</option>
          </Select>

          {form.role === 'author' ? (
            <Input
              label="Author Pen Name"
              name="penName"
              value={form.penName}
              onChange={(e) => setForm((p) => ({ ...p, penName: e.target.value }))}
              placeholder="Optional display pen name"
            />
          ) : null}

          {form.role === 'publisher' ? (
            <Input
              label="Publishing House Name"
              name="publisherName"
              value={form.publisherName}
              onChange={(e) => setForm((p) => ({ ...p, publisherName: e.target.value }))}
              placeholder="e.g., Horizon Press"
            />
          ) : null}

          {error ? (
            <p className="rounded-xl border border-accent/40 bg-accent-soft px-3.5 py-2.5 text-xs text-ink">
              {error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-xs text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

export default RegisterPage;

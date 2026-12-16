import { useState } from 'react';
import { Link } from 'react-router-dom';
import { subscribeNewsletter } from '../services/publicService.js';
import BrandMark from './BrandMark.jsx';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: null, message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setStatus({ type: null, message: '' });
    try {
      const res = await subscribeNewsletter(email.trim());
      setStatus({ type: 'success', message: res.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-paper-border bg-surface text-ink-muted">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5 text-ink">
              <BrandMark className="h-7 w-7 text-ink" />
              <span className="font-editorial text-xl font-medium">KitabGhar</span>
            </Link>
            <p className="font-reading text-sm leading-relaxed">
              An editorial digital bookstore, reading workspace, and institutional library platform built with warm typography and enduring utility.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Bookstore</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/explore" className="transition hover:text-accent">Explore Books</Link></li>
              <li><Link to="/categories" className="transition hover:text-accent">All Categories</Link></li>
              <li><Link to="/authors" className="transition hover:text-accent">Author Profiles</Link></li>
              <li><Link to="/publishers" className="transition hover:text-accent">Publisher Profiles</Link></li>
              <li><Link to="/subscriptions" className="transition hover:text-accent">Memberships &amp; Plans</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Information &amp; Support</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="transition hover:text-accent">About Us</Link></li>
              <li><Link to="/faq" className="transition hover:text-accent">FAQ</Link></li>
              <li><Link to="/contact" className="transition hover:text-accent">Contact Us</Link></li>
              <li><Link to="/dashboard/support" className="transition hover:text-accent">Support Desk</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Editorial Dispatch</h4>
            <p className="mt-3 text-sm">Receive curated reading lists, new editions, and seasonal releases.</p>
            <form onSubmit={handleSubscribe} className="mt-3 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-full border border-paper-border bg-paper px-4 py-2 text-sm text-ink focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? '...' : 'Join'}
              </button>
            </form>
            {status.message ? (
              <p className={`mt-2 text-xs ${status.type === 'error' ? 'text-accent' : 'text-sage'}`}>
                {status.message}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-paper-border pt-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} KitabGhar — Ebook Management System</p>
          <p>JavaScript Full-Stack Platform (React • Express • Sequelize • MySQL)</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

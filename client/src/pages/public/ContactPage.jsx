import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import { submitContactInquiry } from '../../services/publicService.js';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: null, text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: null, text: '' });
    try {
      const res = await submitContactInquiry(form);
      setFeedback({ type: 'success', text: res.message });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">Contact Us</h1>
        <p className="font-reading text-sm text-ink-muted">
          Questions about digital editions, author onboarding, institutional partnerships, or billing? Send us a note.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </div>
          <Input
            label="Subject"
            required
            value={form.subject}
            onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted dark:text-slate-300">
              Message
            </label>
            <textarea
              rows="5"
              required
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              className="w-full rounded-xl border border-paper-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
          {feedback.text ? (
            <p className={`text-sm ${feedback.type === 'error' ? 'text-accent' : 'text-sage'}`}>
              {feedback.text}
            </p>
          ) : null}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Message'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default ContactPage;

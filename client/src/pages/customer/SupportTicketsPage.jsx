import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import {
  createSupportTicket,
  fetchMySupportTickets,
  fetchSupportTicketDetail,
  replySupportTicket,
} from '../../services/phase3Service.js';

export function SupportTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ subject: '', category: 'technical', priority: 'medium', description: '' });
  const [attachment, setAttachment] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState(null);
  const [notice, setNotice] = useState(null);

  const load = () => {
    fetchMySupportTickets().then(setTickets);
  };

  useEffect(() => {
    load();
  }, []);

  const openTicket = async (id) => {
    const detail = await fetchSupportTicketDetail(id);
    setSelected(detail);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('subject', form.subject);
    fd.append('category', form.category);
    fd.append('priority', form.priority);
    fd.append('description', form.description);
    if (attachment) fd.append('attachment', attachment);

    await createSupportTicket(fd);
    setForm({ subject: '', category: 'technical', priority: 'medium', description: '' });
    setAttachment(null);
    setNotice('Support ticket created.');
    load();
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    const fd = new FormData();
    fd.append('message', replyText.trim());
    if (replyFile) fd.append('attachment', replyFile);
    await replySupportTicket(selected.id, fd);
    setReplyText('');
    setReplyFile(null);
    openTicket(selected.id);
  };

  return (
    <div className="space-y-8">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Customer Support</h2>
      {notice ? <p className="text-sm text-emerald-700">{notice}</p> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-5">
          <h3 className="font-editorial text-xl font-bold">Open New Ticket</h3>
          <form onSubmit={handleCreate} className="space-y-3">
            <Input label="Subject" required value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
            <div className="grid grid-cols-2 gap-3">
              <Select label="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
                <option value="account">Account</option>
                <option value="payment">Payment</option>
                <option value="ebook_reader">eBook Reader</option>
                <option value="institutional_library">Institutional Library</option>
                <option value="technical">Technical</option>
                <option value="other">Other</option>
              </Select>
              <Select label="Priority" value={form.priority} onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
            <textarea
              rows="4"
              required
              placeholder="Describe the issue..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-sm  bg-surface text-ink"
            />
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.log"
              onChange={(e) => setAttachment(e.target.files?.[0] || null)}
              className="text-xs text-ink-muted"
            />
            <Button type="submit" className="w-full">Submit Ticket</Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-7">
          <h3 className="font-editorial text-xl font-bold">My Support History</h3>
          {tickets.length === 0 ? (
            <Card><p className="text-sm text-ink-muted">No support tickets submitted yet.</p></Card>
          ) : (
            tickets.map((t) => (
              <Card key={t.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button type="button" onClick={() => openTicket(t.id)} className="text-left font-semibold text-accent hover:underline ">
                    {t.ticketNumber} — {t.subject}
                  </button>
                  <Badge tone={t.status === 'resolved' ? 'success' : 'plum'}>{t.status}</Badge>
                </div>
                <p className="text-xs text-ink-muted">{t.category} • Priority: {t.priority}</p>
              </Card>
            ))
          )}

          {selected ? (
            <Card className="space-y-4 border-accent/40">
              <div className="flex items-center justify-between">
                <h4 className="font-editorial text-lg font-bold">{selected.ticketNumber}: {selected.subject}</h4>
                <Badge tone="plum">{selected.status}</Badge>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(selected.messages || []).map((m) => (
                  <div key={m.id} className="rounded-lg border border-paper-border p-3 text-sm ">
                    <p className="text-xs font-semibold text-ink-soft">
                      {m.sender?.profile?.firstName || m.sender?.email} • {new Date(m.created_at).toLocaleString()}
                    </p>
                    <p className="mt-1">{m.message}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleReply} className="space-y-2">
                <textarea
                  rows="2"
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-sm  bg-surface text-ink"
                />
                <div className="flex items-center justify-between gap-2">
                  <input type="file" onChange={(e) => setReplyFile(e.target.files?.[0] || null)} className="text-xs" />
                  <Button type="submit" size="sm">Send Reply</Button>
                </div>
              </form>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default SupportTicketsPage;

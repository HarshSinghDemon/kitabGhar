import {
  BarChart3,
  BookOpen,
  Building2,
  DollarSign,
  LayoutDashboard,
  PlusCircle,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import BookEditorPanel from '../../components/studio/BookEditorPanel.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Input from '../../components/ui/Input.jsx';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import {
  fetchPublisherDashboard,
  updateBookStatus,
  updatePublisherProfile,
} from '../../services/creatorService.js';

const navItems = [
  { to: '/publisher-dashboard', label: 'Publisher Portal', icon: LayoutDashboard, end: true },
];

export function PublisherDashboardPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('overview');
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: '', imprint: '', contactEmail: '', website: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchPublisherDashboard()
      .then((res) => {
        setData(res);
        setProfileForm({
          name: res.publisher?.name || '',
          imprint: res.publisher?.imprint || '',
          contactEmail: res.publisher?.contactEmail || '',
          website: res.publisher?.website || '',
        });
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Unable to load publisher portal data.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'books', label: 'Published & Managed Books', icon: BookOpen },
    { id: 'authors', label: 'Authors', icon: Users },
    { id: 'manage', label: 'Add / Upload Book', icon: PlusCircle },
    { id: 'sales', label: 'Sales & Earnings', icon: DollarSign },
    { id: 'profile', label: 'Publisher Profile', icon: Building2 },
  ];

  const bookCols = [
    { key: 'title', label: 'Title' },
    { key: 'author', label: 'Author', render: (r) => r.author?.penName || '—' },
    { key: 'category', label: 'Category', render: (r) => r.category?.name || '—' },
    { key: 'price', label: 'Price', render: (r) => `₹${Number(r.price).toFixed(2)}` },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <select
          value={r.status}
          onChange={async (e) => {
            setError(null);
            try {
              await updateBookStatus(r.id, e.target.value);
              load();
            } catch (err) {
              setError(err?.response?.data?.message || 'Unable to update publication status.');
            }
          }}
          className="rounded-full border border-paper-border bg-surface px-3 py-1 text-xs text-ink"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setEditingBook(r);
            setTab('manage');
          }}
        >
          Edit / Upload
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Publisher Portal"
      subtitle="Manage imprints, roster authors, sales reports & analytics"
      navItems={navItems}
    >
      <div className="space-y-6">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2 border-b border-paper-border pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (t.id !== 'manage') setEditingBook(null);
                  setTab(t.id);
                }}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                  tab === t.id
                    ? 'bg-accent text-white'
                    : 'bg-surface text-ink-muted border border-paper-border hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="text-sm text-ink-muted">Loading publisher portal...</p>
        ) : tab === 'overview' && data ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card><p className="text-xs uppercase text-ink-soft">Managed Books</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.totalBooks}</p></Card>
            <Card><p className="text-xs uppercase text-ink-soft">Published</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.publishedBooks}</p></Card>
            <Card><p className="text-xs uppercase text-ink-soft">Roster Authors</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.authorsCount}</p></Card>
            <Card><p className="text-xs uppercase text-ink-soft">Net Revenue (80%)</p><p className="mt-2 font-editorial text-3xl font-bold">₹{data.stats.publisherNetRevenue.toFixed(2)}</p></Card>
          </div>
        ) : tab === 'books' && data ? (
          <DataTable columns={bookCols} rows={data.books} emptyText="No publisher books found." />
        ) : tab === 'authors' && data ? (
          <DataTable
            columns={[
              { key: 'penName', label: 'Author' },
              { key: 'verified', label: 'Verified', render: (r) => <Badge tone={r.verified ? 'success' : 'neutral'}>{r.verified ? 'Verified' : 'Standard'}</Badge> },
            ]}
            rows={data.authors}
            emptyText="No authors linked to your catalog yet."
          />
        ) : tab === 'manage' ? (
          <BookEditorPanel
            initialBook={editingBook}
            role="publisher"
            onSaved={() => load()}
            onCancel={() => {
              setEditingBook(null);
              setTab('books');
            }}
          />
        ) : tab === 'sales' && data ? (
          <DataTable
            columns={[
              { key: 'ebook', label: 'Book', render: (r) => r.ebook?.title },
              { key: 'quantity', label: 'Units' },
              { key: 'lineTotal', label: 'Gross', render: (r) => `₹${Number(r.lineTotal).toFixed(2)}` },
              { key: 'order', label: 'Order #', render: (r) => r.order?.orderNumber },
            ]}
            rows={data.sales}
            emptyText="No sales recorded yet."
          />
        ) : tab === 'profile' ? (
          <Card className="max-w-xl">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                setProfileMsg(null);
                try {
                  await updatePublisherProfile(profileForm);
                  setProfileMsg('Publisher profile updated.');
                  load();
                } catch (err) {
                  setError(err?.response?.data?.message || 'Unable to update publisher profile.');
                }
              }}
              className="space-y-4"
            >
              <Input label="Publishing House Name" required value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} />
              <Input label="Imprint" value={profileForm.imprint} onChange={(e) => setProfileForm((p) => ({ ...p, imprint: e.target.value }))} />
              <Input label="Contact Email" type="email" value={profileForm.contactEmail} onChange={(e) => setProfileForm((p) => ({ ...p, contactEmail: e.target.value }))} />
              <Input label="Website" value={profileForm.website} onChange={(e) => setProfileForm((p) => ({ ...p, website: e.target.value }))} />
              {profileMsg ? <p className="text-xs text-emerald-700">{profileMsg}</p> : null}
              <Button type="submit">Save Publisher Profile</Button>
            </form>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default PublisherDashboardPage;

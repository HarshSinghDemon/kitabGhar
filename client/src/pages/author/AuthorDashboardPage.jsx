import {
  BarChart3,
  BookOpen,
  DollarSign,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  User,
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
  fetchAuthorDashboard,
  updateAuthorProfile,
  updateBookStatus,
} from '../../services/creatorService.js';

const navItems = [
  { to: '/author-dashboard', label: 'Overview & Studio', icon: LayoutDashboard, end: true },
];

export function AuthorDashboardPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('overview');
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ penName: '', biography: '', website: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    fetchAuthorDashboard()
      .then((res) => {
        setData(res);
        setProfileForm({
          penName: res.author?.penName || '',
          biography: res.author?.biography || '',
          website: res.author?.website || '',
        });
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Unable to load author dashboard data.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'books', label: 'My Books', icon: BookOpen },
    { id: 'editor', label: editingBook ? 'Edit Book' : 'Add Book & Upload', icon: PlusCircle },
    { id: 'sales', label: 'Sales & Earnings', icon: DollarSign },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'profile', label: 'Author Profile', icon: User },
  ];

  const handleStatusChange = async (bookId, status) => {
    setError(null);
    try {
      await updateBookStatus(bookId, status);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to update book status.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await updateAuthorProfile(profileForm);
      setProfileMsg('Author profile saved.');
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save author profile.');
    }
  };

  const bookCols = [
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category', render: (r) => r.category?.name || '—' },
    { key: 'price', label: 'Price', render: (r) => `₹${Number(r.price).toFixed(2)}` },
    { key: 'downloadsCount', label: 'Downloads' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <select
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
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
            setTab('editor');
          }}
        >
          Edit / Upload
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout title="Author Studio" subtitle="Publish editions, track royalties & reader reviews" navItems={navItems}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-paper-border pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (t.id !== 'editor') setEditingBook(null);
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

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : null}

        {loading ? (
          <p className="text-sm text-ink-muted">Loading author studio...</p>
        ) : tab === 'overview' && data ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card><p className="text-xs uppercase text-ink-soft">Total Books</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.totalBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Published</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.publishedBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Total Downloads</p><p className="mt-2 font-editorial text-3xl font-bold">{data.stats.totalDownloads}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Estimated Earnings (70%)</p><p className="mt-2 font-editorial text-3xl font-bold">₹{data.stats.estimatedEarnings.toFixed(2)}</p></Card>
            </div>
            <Card>
              <h3 className="font-editorial text-xl font-bold mb-3">Recent Catalog Performance</h3>
              <DataTable columns={bookCols} rows={data.books.slice(0, 5)} />
            </Card>
          </div>
        ) : tab === 'books' && data ? (
          <DataTable columns={bookCols} rows={data.books} emptyText="You haven't created any books yet." />
        ) : tab === 'editor' ? (
          <BookEditorPanel
            initialBook={editingBook}
            role="author"
            onSaved={() => load()}
            onCancel={() => {
              setEditingBook(null);
              setTab('books');
            }}
          />
        ) : tab === 'sales' && data ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Card><p className="text-xs uppercase text-ink-soft">Units Sold</p><p className="mt-2 font-editorial text-2xl font-bold">{data.stats.totalSalesCount}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Gross Sales</p><p className="mt-2 font-editorial text-2xl font-bold">₹{data.stats.grossRevenue.toFixed(2)}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Author Net Royalty</p><p className="mt-2 font-editorial text-2xl font-bold">₹{data.stats.estimatedEarnings.toFixed(2)}</p></Card>
            </div>
            <DataTable
              columns={[
                { key: 'ebook', label: 'Book', render: (r) => r.ebook?.title },
                { key: 'quantity', label: 'Qty' },
                { key: 'lineTotal', label: 'Revenue', render: (r) => `₹${Number(r.lineTotal).toFixed(2)}` },
                { key: 'order', label: 'Order #', render: (r) => r.order?.orderNumber },
              ]}
              rows={data.sales}
              emptyText="No paid sales recorded yet."
            />
          </div>
        ) : tab === 'reviews' && data ? (
          <div className="space-y-3">
            {data.reviews.length === 0 ? (
              <Card><p className="text-sm text-ink-muted">No reader reviews yet.</p></Card>
            ) : (
              data.reviews.map((r) => (
                <Card key={r.id} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{r.ebook?.title}</span>
                    <Badge tone="plum">{r.rating} ★</Badge>
                  </div>
                  <p className="text-sm text-ink-muted dark:text-slate-300">{r.comment}</p>
                </Card>
              ))
            )}
          </div>
        ) : tab === 'profile' ? (
          <Card className="max-w-xl">
            <form onSubmit={handleProfileSave} className="space-y-4">
              <Input label="Pen Name" required value={profileForm.penName} onChange={(e) => setProfileForm((p) => ({ ...p, penName: e.target.value }))} />
              <Input label="Website" value={profileForm.website} onChange={(e) => setProfileForm((p) => ({ ...p, website: e.target.value }))} />
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">Biography</label>
                <textarea
                  rows="4"
                  value={profileForm.biography}
                  onChange={(e) => setProfileForm((p) => ({ ...p, biography: e.target.value }))}
                  className="w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-sm  bg-surface text-ink"
                />
              </div>
              {profileMsg ? <p className="text-xs text-emerald-700">{profileMsg}</p> : null}
              <Button type="submit">Save Author Profile</Button>
            </form>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default AuthorDashboardPage;

import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  CreditCard,
  FileText,
  FolderTree,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Plug,
  Receipt,
  Repeat,
  Settings,
  Shield,
  Users,
  UserCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookEditorPanel from '../../components/studio/BookEditorPanel.jsx';
import AdminDocsCenter from './AdminDocsCenter.jsx';
import AdminDiscoveryCenter from './AdminDiscoveryCenter.jsx';
import AnalyticsBarChart from '../../components/ui/AnalyticsBarChart.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import * as adminService from '../../services/adminService.js';
import { fetchCategories } from '../../services/bookService.js';
import { updateBookStatus } from '../../services/creatorService.js';
import * as phase3Service from '../../services/phase3Service.js';

const adminNavItems = [
  { to: '/admin?tab=overview', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin?tab=analytics', label: 'Analytics & Charts', icon: BarChart3 },
  { to: '/admin?tab=users', label: 'Users', icon: Users },
  { to: '/admin?tab=roles', label: 'Roles & Permissions', icon: Shield },
  { to: '/admin?tab=books', label: 'eBooks', icon: BookOpen },
  { to: '/admin?tab=discovery', label: 'Book Discovery & Import', icon: Globe },
  { to: '/admin?tab=authors', label: 'Authors', icon: UserCheck },
  { to: '/admin?tab=publishers', label: 'Publishers', icon: Building2 },
  { to: '/admin?tab=categories', label: 'Categories', icon: FolderTree },
  { to: '/admin?tab=orders', label: 'Orders', icon: Receipt },
  { to: '/admin?tab=subscriptions', label: 'Subscriptions', icon: Repeat },
  { to: '/admin?tab=payments', label: 'Payments', icon: CreditCard },
  { to: '/admin?tab=reviews', label: 'Review Moderation', icon: MessageSquare },
  { to: '/admin?tab=support', label: 'Support Tickets', icon: LifeBuoy },
  { to: '/admin?tab=announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin?tab=audit', label: 'Audit Logs', icon: Activity },
  { to: '/admin?tab=settings', label: 'System Settings', icon: Settings },
  { to: '/admin?tab=integrations', label: 'Integrations', icon: Plug },
  { to: '/admin?tab=docs', label: 'Documentation Center', icon: FileText },
];

export function AdminDashboardPage() {
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'overview';

  const [overview, setOverview] = useState(null);
  const [listData, setListData] = useState({ items: [], pagination: { page: 1, totalPages: 1 } });
  const [rolesData, setRolesData] = useState({ roles: [], permissions: [] });
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editingBook, setEditingBook] = useState(null);
  const [showBookEditor, setShowBookEditor] = useState(false);

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newAuthor, setNewAuthor] = useState({ penName: '', biography: '' });
  const [newPublisher, setNewPublisher] = useState({ name: '', imprint: '', contactEmail: '' });
  const [newRoleName, setNewRoleName] = useState('');
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [supportTickets, setSupportTickets] = useState([]);
  const [settingsList, setSettingsList] = useState([]);
  const [integrations, setIntegrations] = useState([]);
  const [devEmailOutbox, setDevEmailOutbox] = useState([]);
  const [announcementForm, setAnnouncementForm] = useState({ title: '', message: '' });
  const [settingForm, setSettingForm] = useState({ key: '', category: 'general', value: '' });
  const [ticketReply, setTicketReply] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadTab = async (tab = activeTab, currentPage = page, q = searchTerm) => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await adminService.fetchAdminOverview();
        setOverview(res);
      } else if (tab === 'users') {
        const [usersRes, rolesRes] = await Promise.all([
          adminService.fetchAdminUsers({ page: currentPage, q }),
          adminService.fetchRolesAndPermissions(),
        ]);
        setListData(usersRes);
        setRolesData(rolesRes);
      } else if (tab === 'roles') {
        setRolesData(await adminService.fetchRolesAndPermissions());
      } else if (tab === 'books') {
        setListData(await adminService.fetchAdminBooks({ page: currentPage, q }));
      } else if (tab === 'authors') {
        setListData(await adminService.fetchAdminAuthors({ page: currentPage, q }));
      } else if (tab === 'publishers') {
        setListData(await adminService.fetchAdminPublishers({ page: currentPage, q }));
      } else if (tab === 'categories') {
        setCategories(await fetchCategories());
      } else if (tab === 'orders') {
        setListData(await adminService.fetchAdminOrders({ page: currentPage }));
      } else if (tab === 'subscriptions') {
        setListData(await adminService.fetchAdminSubscriptions({ page: currentPage }));
      } else if (tab === 'payments') {
        setListData(await adminService.fetchAdminPayments({ page: currentPage }));
      } else if (tab === 'reviews') {
        setListData(await adminService.fetchAdminReviews({ page: currentPage }));
      } else if (tab === 'analytics') {
        setAnalytics(await phase3Service.fetchAdminAnalytics());
      } else if (tab === 'support') {
        setSupportTickets(await phase3Service.fetchAdminSupportTickets());
      } else if (tab === 'audit') {
        setListData(await phase3Service.fetchAdminAuditLogs({ page: currentPage }));
      } else if (tab === 'settings') {
        setSettingsList(await phase3Service.fetchAdminSettings());
      } else if (tab === 'integrations') {
        const [intgList, outboxList] = await Promise.all([
          phase3Service.fetchIntegrationsStatus(),
          phase3Service.fetchDevEmailOutbox().catch(() => []),
        ]);
        setIntegrations(intgList);
        setDevEmailOutbox(Array.isArray(outboxList) ? outboxList : []);
      }
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load administrative data for this section.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    setShowBookEditor(false);
    setEditingBook(null);
    loadTab(activeTab, 1, searchTerm);
  }, [activeTab]);

  const handleTogglePermission = async (role, permId) => {
    const current = (role.permissions || []).map((p) => p.id);
    const next = current.includes(permId) ? current.filter((id) => id !== permId) : [...current, permId];
    await adminService.updateRolePermissions(role.id, next);
    setNotice(`Updated permissions for ${role.name}.`);
    loadTab('roles', 1, '');
  };

  return (
    <DashboardLayout
      title="Platform Administration"
      subtitle="Users, RBAC governance, catalog management, orders & moderation"
      navItems={adminNavItems}
    >
      <div className="space-y-6">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        ) : null}
        {notice ? (
          <div className="rounded-2xl border border-sage/50 bg-sage-soft px-4 py-2.5 text-sm text-ink">
            {notice}
          </div>
        ) : null}

        {['users', 'books', 'authors', 'publishers'].includes(activeTab) && !showBookEditor ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              loadTab(activeTab, 1, searchTerm);
            }}
            className="flex flex-wrap items-center gap-3"
          >
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${activeTab}...`}
              className="w-full max-w-sm rounded-full border border-paper-border bg-surface px-4 py-2 text-sm text-ink"
            />
            <Button type="submit" size="sm">Search</Button>
            {activeTab === 'books' ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setEditingBook(null);
                  setShowBookEditor(true);
                }}
              >
                + Add / Bulk Import eBooks
              </Button>
            ) : null}
          </form>
        ) : null}

        {loading ? (
          <p className="text-sm text-ink-muted">Loading administrative records...</p>
        ) : activeTab === 'overview' && overview ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card><p className="text-xs uppercase text-ink-soft">Total Users</p><p className="mt-2 font-editorial text-3xl font-bold">{overview.stats.totalUsers}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Published eBooks</p><p className="mt-2 font-editorial text-3xl font-bold">{overview.stats.publishedBooks} / {overview.stats.totalBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Paid Revenue</p><p className="mt-2 font-editorial text-3xl font-bold">₹{overview.stats.totalRevenue.toFixed(2)}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Active Subscriptions</p><p className="mt-2 font-editorial text-3xl font-bold">{overview.stats.activeSubscriptions}</p></Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="space-y-3">
                <h3 className="font-editorial text-xl font-bold">Recent Orders</h3>
                <DataTable
                  columns={[
                    { key: 'orderNumber', label: 'Order #' },
                    { key: 'user', label: 'Customer', render: (r) => r.user?.email },
                    { key: 'totalAmount', label: 'Total', render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
                    { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'paid' ? 'success' : 'warning'}>{r.status}</Badge> },
                  ]}
                  rows={overview.recentOrders}
                />
              </Card>
              <Card className="space-y-3">
                <h3 className="font-editorial text-xl font-bold">Recent Accounts</h3>
                <DataTable
                  columns={[
                    { key: 'email', label: 'Email' },
                    { key: 'role', label: 'Role', render: (r) => <Badge tone="plum">{r.role?.name}</Badge> },
                    { key: 'status', label: 'Status' },
                  ]}
                  rows={overview.recentUsers}
                />
              </Card>
            </div>
          </div>
        ) : activeTab === 'users' ? (
          <div className="space-y-4">
            <DataTable
              columns={[
                { key: 'email', label: 'Email' },
                { key: 'username', label: 'Username', render: (r) => r.credential?.username || '—' },
                {
                  key: 'role',
                  label: 'Role',
                  render: (r) => (
                    <select
                      value={r.roleId}
                      onChange={async (e) => {
                        await adminService.updateAdminUser(r.id, { roleId: Number(e.target.value) });
                        loadTab('users', page, searchTerm);
                      }}
                      className="rounded border border-paper-border bg-surface px-2 py-1 text-xs  bg-surface text-ink"
                    >
                      {rolesData.roles.map((role) => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  ),
                },
                {
                  key: 'status',
                  label: 'Status',
                  render: (r) => (
                    <select
                      value={r.status}
                      onChange={async (e) => {
                        await adminService.updateAdminUser(r.id, { status: e.target.value });
                        loadTab('users', page, searchTerm);
                      }}
                      className="rounded border border-paper-border bg-surface px-2 py-1 text-xs  bg-surface text-ink"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  ),
                },
              ]}
              rows={listData.items}
            />
            <Pagination page={page} totalPages={listData.pagination?.totalPages} onPageChange={(p) => { setPage(p); loadTab('users', p, searchTerm); }} />
          </div>
        ) : activeTab === 'roles' ? (
          <div className="space-y-6">
            <Card>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newRoleName.trim()) return;
                  await adminService.createRole({ name: newRoleName.trim() });
                  setNewRoleName('');
                  loadTab('roles', 1, '');
                }}
                className="flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[220px]">
                  <Input label="New Role Name" value={newRoleName} onChange={(e) => setNewRoleName(e.target.value)} />
                </div>
                <Button type="submit">Create Role</Button>
              </form>
            </Card>
            <div className="space-y-4">
              {rolesData.roles.map((role) => (
                <Card key={role.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-editorial text-lg font-bold">{role.name}</h3>
                      <p className="text-xs text-ink-soft">Slug: {role.slug}</p>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {rolesData.permissions.map((perm) => {
                      const checked = (role.permissions || []).some((p) => p.id === perm.id);
                      return (
                        <label key={perm.id} className="flex items-center gap-2 text-xs text-ink dark:text-slate-300">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleTogglePermission(role, perm.id)}
                          />
                          <span>{perm.key}</span>
                        </label>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : activeTab === 'books' ? (
          showBookEditor ? (
            <BookEditorPanel
              initialBook={editingBook}
              role="admin"
              onSaved={() => loadTab('books', page, searchTerm)}
              onCancel={() => {
                setShowBookEditor(false);
                setEditingBook(null);
              }}
            />
          ) : (
            <div className="space-y-4">
              <DataTable
                columns={[
                  { key: 'title', label: 'Title' },
                  { key: 'author', label: 'Author', render: (r) => r.author?.penName },
                  { key: 'category', label: 'Category', render: (r) => r.category?.name },
                  { key: 'price', label: 'Price', render: (r) => `₹${Number(r.price).toFixed(2)}` },
                  {
                    key: 'status',
                    label: 'Status',
                    render: (r) => (
                      <select
                        value={r.status}
                        onChange={async (e) => {
                          await updateBookStatus(r.id, e.target.value);
                          loadTab('books', page, searchTerm);
                        }}
                        className="rounded border border-paper-border bg-surface px-2 py-1 text-xs  bg-surface text-ink"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                      </select>
                    ),
                  },
                  {
                    key: 'actions',
                    label: 'Edit',
                    render: (r) => (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingBook(r);
                          setShowBookEditor(true);
                        }}
                      >
                        Edit / Files
                      </Button>
                    ),
                  },
                ]}
                rows={listData.items}
              />
              <Pagination page={page} totalPages={listData.pagination?.totalPages} onPageChange={(p) => { setPage(p); loadTab('books', p, searchTerm); }} />
            </div>
          )
        ) : activeTab === 'authors' ? (
          <div className="space-y-6">
            <Card>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.saveAdminAuthor(null, { ...newAuthor, verified: true });
                  setNewAuthor({ penName: '', biography: '' });
                  loadTab('authors', 1, searchTerm);
                }}
                className="grid gap-3 sm:grid-cols-3 items-end"
              >
                <Input label="Pen Name" required value={newAuthor.penName} onChange={(e) => setNewAuthor((p) => ({ ...p, penName: e.target.value }))} />
                <Input label="Biography" value={newAuthor.biography} onChange={(e) => setNewAuthor((p) => ({ ...p, biography: e.target.value }))} />
                <Button type="submit">Add Author</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'penName', label: 'Pen Name' },
                {
                  key: 'verified',
                  label: 'Verified',
                  render: (r) => (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={async () => {
                        await adminService.saveAdminAuthor(r.id, { verified: !r.verified });
                        loadTab('authors', page, searchTerm);
                      }}
                    >
                      {r.verified ? 'Verified ✓' : 'Mark Verified'}
                    </Button>
                  ),
                },
              ]}
              rows={listData.items}
            />
          </div>
        ) : activeTab === 'publishers' ? (
          <div className="space-y-6">
            <Card>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.saveAdminPublisher(null, { ...newPublisher, verified: true });
                  setNewPublisher({ name: '', imprint: '', contactEmail: '' });
                  loadTab('publishers', 1, searchTerm);
                }}
                className="grid gap-3 sm:grid-cols-4 items-end"
              >
                <Input label="Name" required value={newPublisher.name} onChange={(e) => setNewPublisher((p) => ({ ...p, name: e.target.value }))} />
                <Input label="Imprint" value={newPublisher.imprint} onChange={(e) => setNewPublisher((p) => ({ ...p, imprint: e.target.value }))} />
                <Input label="Email" type="email" value={newPublisher.contactEmail} onChange={(e) => setNewPublisher((p) => ({ ...p, contactEmail: e.target.value }))} />
                <Button type="submit">Add Publisher</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'name', label: 'Publisher' },
                { key: 'imprint', label: 'Imprint' },
                { key: 'contactEmail', label: 'Email' },
              ]}
              rows={listData.items}
            />
          </div>
        ) : activeTab === 'categories' ? (
          <div className="space-y-6">
            <Card>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.saveAdminCategory(null, newCategory);
                  setNewCategory({ name: '', description: '' });
                  loadTab('categories', 1, '');
                }}
                className="grid gap-3 sm:grid-cols-3 items-end"
              >
                <Input label="Category Name" required value={newCategory.name} onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))} />
                <Input label="Description" value={newCategory.description} onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))} />
                <Button type="submit">Create Category</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'name', label: 'Name' },
                { key: 'slug', label: 'Slug' },
                { key: 'bookCount', label: 'Books' },
                {
                  key: 'actions',
                  label: 'Delete',
                  render: (r) => (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={async () => {
                        await adminService.deleteAdminCategory(r.id);
                        loadTab('categories', 1, '');
                      }}
                    >
                      Remove
                    </Button>
                  ),
                },
              ]}
              rows={categories}
            />
          </div>
        ) : activeTab === 'orders' ? (
          <DataTable
            columns={[
              { key: 'orderNumber', label: 'Order ID' },
              {
                key: 'customerName',
                label: 'Name',
                render: (r) =>
                  r.billingName ||
                  (r.user?.profile ? `${r.user.profile.firstName} ${r.user.profile.lastName}` : 'Reader'),
              },
              { key: 'email', label: 'Email', render: (r) => r.billingEmail || r.user?.email || '—' },
              { key: 'phone', label: 'Phone', render: (r) => r.user?.profile?.phoneNumber || '—' },
              {
                key: 'bookName',
                label: 'Book Name',
                render: (r) => r.items?.map((i) => i.ebook?.title).filter(Boolean).join(', ') || '—',
              },
              {
                key: 'author',
                label: 'Author',
                render: (r) =>
                  [...new Set(r.items?.map((i) => i.ebook?.author?.penName).filter(Boolean))].join(', ') || '—',
              },
              { key: 'totalAmount', label: 'Price', render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
              {
                key: 'paymentType',
                label: 'Payment Type',
                render: (r) => r.payments?.[0]?.paymentMethod || '—',
              },
              {
                key: 'orderedAt',
                label: 'Order Time',
                render: (r) => new Date(r.orderedAt).toLocaleString(),
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => <Badge tone={r.status === 'paid' ? 'success' : 'warning'}>{r.status}</Badge>,
              },
              {
                key: 'actions',
                label: 'Show Order',
                render: (r) => (
                  <Button size="sm" variant="secondary" onClick={() => setSelectedOrder(r)}>
                    Show Order
                  </Button>
                ),
              },
            ]}
            rows={listData.items}
          />
        ) : activeTab === 'subscriptions' ? (
          <DataTable
            columns={[
              { key: 'user', label: 'User', render: (r) => r.user?.email },
              { key: 'plan', label: 'Plan', render: (r) => r.plan?.name },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'active' ? 'success' : 'warning'}>{r.status}</Badge> },
              { key: 'endsAt', label: 'Ends', render: (r) => new Date(r.endsAt).toLocaleDateString() },
            ]}
            rows={listData.items}
          />
        ) : activeTab === 'payments' ? (
          <DataTable
            columns={[
              { key: 'providerReference', label: 'Reference' },
              { key: 'user', label: 'User', render: (r) => r.user?.email },
              { key: 'paymentMethod', label: 'Method' },
              { key: 'amount', label: 'Amount', render: (r) => `₹${Number(r.amount).toFixed(2)}` },
              { key: 'status', label: 'Status' },
              {
                key: 'refund',
                label: 'Refund',
                render: (r) =>
                  r.status === 'completed' ? (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={async () => {
                        await adminService.refundAdminPayment(r.id, 'Admin initiated refund');
                        loadTab('payments', page, '');
                      }}
                    >
                      Refund
                    </Button>
                  ) : (
                    '—'
                  ),
              },
            ]}
            rows={listData.items}
          />
        ) : activeTab === 'reviews' ? (
            <DataTable
              columns={[
                { key: 'ebook', label: 'Book', render: (r) => r.ebook?.title },
                { key: 'rating', label: 'Rating', render: (r) => `${r.rating} ★` },
                { key: 'comment', label: 'Comment' },
                { key: 'reports', label: 'Reports', render: (r) => r.reports?.length || 0 },
                {
                  key: 'moderationStatus',
                  label: 'Moderate',
                  render: (r) => (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          await adminService.moderateAdminReview(r.id, 'approved');
                          loadTab('reviews', page, '');
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={async () => {
                          await adminService.moderateAdminReview(r.id, 'rejected');
                          loadTab('reviews', page, '');
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  ),
                },
              ]}
              rows={listData.items}
            />
        ) : activeTab === 'analytics' && analytics ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card><p className="text-xs uppercase text-ink-soft">Active / Total Users</p><p className="mt-2 font-editorial text-2xl font-bold">{analytics.summary.activeUsers} / {analytics.summary.totalUsers}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">New Users (30d)</p><p className="mt-2 font-editorial text-2xl font-bold">{analytics.summary.newRegistrations30d}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Draft / Published Books</p><p className="mt-2 font-editorial text-2xl font-bold">{analytics.summary.draftBooks} / {analytics.summary.publishedBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Total Downloads</p><p className="mt-2 font-editorial text-2xl font-bold">{analytics.summary.totalDownloads}</p></Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <AnalyticsBarChart
                title="Most Popular Books (Downloads)"
                items={(analytics.popularBooks || []).map((b) => ({ label: b.title, value: b.downloadsCount || 0 }))}
              />
              <AnalyticsBarChart
                title="Most Popular Authors (Downloads)"
                items={(analytics.popularAuthors || []).map((a) => ({ label: a.author?.penName || 'Author', value: a.downloads || 0 }))}
              />
              <AnalyticsBarChart
                title="Most Popular Genres (Downloads)"
                items={(analytics.popularGenres || []).map((g) => ({ label: g.category?.name || 'Genre', value: g.downloads || 0 }))}
              />
              <AnalyticsBarChart
                title="Reading Completion Breakdown"
                items={(analytics.readingCompletion || []).map((r) => ({ label: r.readingStatus, value: r.count || 0 }))}
              />
            </div>

            <AnalyticsBarChart
              title="Peak Usage Times (Events by Hour UTC)"
              items={(analytics.peakUsageHours || []).map((h) => ({ label: `${String(h.hour).padStart(2, '0')}:00`, value: h.events || 0 }))}
            />
          </div>
        ) : activeTab === 'support' ? (
          <div className="space-y-4">
            {supportTickets.map((t) => (
              <Card key={t.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{t.ticketNumber} — {t.subject}</h3>
                    <p className="text-xs text-ink-muted">{t.requester?.email} • {t.category} • Priority: {t.priority}</p>
                  </div>
                  <select
                    value={t.status}
                    onChange={async (e) => {
                      await phase3Service.updateAdminSupportTicket(t.id, { status: e.target.value });
                      loadTab('support', 1, '');
                    }}
                    className="rounded border border-paper-border bg-surface px-2.5 py-1 text-xs  bg-surface text-ink"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <p className="text-sm text-ink-muted dark:text-slate-300">{t.description}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ticketReply[t.id] || ''}
                    onChange={(e) => setTicketReply((p) => ({ ...p, [t.id]: e.target.value }))}
                    placeholder="Admin response..."
                    className="flex-1 rounded-lg border border-paper-border bg-surface px-3 py-1.5 text-sm  bg-surface text-ink"
                  />
                  <Button
                    size="sm"
                    onClick={async () => {
                      if (!ticketReply[t.id]?.trim()) return;
                      const fd = new FormData();
                      fd.append('message', ticketReply[t.id].trim());
                      await phase3Service.replySupportTicket(t.id, fd);
                      setTicketReply((p) => ({ ...p, [t.id]: '' }));
                      setNotice(`Reply sent to ${t.ticketNumber}`);
                      loadTab('support', 1, '');
                    }}
                  >
                    Reply
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : activeTab === 'announcements' ? (
          <Card className="max-w-xl space-y-4">
            <h3 className="font-editorial text-xl font-bold">Broadcast Platform Announcement</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await phase3Service.broadcastAdminAnnouncement(announcementForm);
                setNotice(`Announcement delivered to ${res.recipientCount} active user(s).`);
                setAnnouncementForm({ title: '', message: '' });
              }}
              className="space-y-3"
            >
              <Input label="Title" required value={announcementForm.title} onChange={(e) => setAnnouncementForm((p) => ({ ...p, title: e.target.value }))} />
              <textarea
                rows="4"
                required
                placeholder="Announcement message..."
                value={announcementForm.message}
                onChange={(e) => setAnnouncementForm((p) => ({ ...p, message: e.target.value }))}
                className="w-full rounded-lg border border-paper-border bg-surface px-3 py-2 text-sm  bg-surface text-ink"
              />
              <Button type="submit">Send Announcement</Button>
            </form>
          </Card>
        ) : activeTab === 'audit' ? (
          <div className="space-y-4">
            <DataTable
              columns={[
                { key: 'created_at', label: 'Timestamp', render: (r) => new Date(r.created_at).toLocaleString() },
                { key: 'actor', label: 'Actor', render: (r) => r.actor?.email || 'System' },
                { key: 'action', label: 'Action' },
                { key: 'entityType', label: 'Entity' },
                { key: 'entityId', label: 'ID' },
              ]}
              rows={listData.items}
            />
            <Pagination page={page} totalPages={listData.pagination?.totalPages} onPageChange={(p) => { setPage(p); loadTab('audit', p, ''); }} />
          </div>
        ) : activeTab === 'settings' ? (
          <div className="space-y-6">
            <Card>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  let parsed = settingForm.value;
                  try {
                    parsed = JSON.parse(settingForm.value);
                  } catch {
                    // keep string
                  }
                  await phase3Service.saveAdminSetting({ key: settingForm.key, category: settingForm.category, valueJson: parsed });
                  setSettingForm({ key: '', category: 'general', value: '' });
                  loadTab('settings', 1, '');
                }}
                className="grid gap-3 sm:grid-cols-4 items-end"
              >
                <Input label="Setting Key" required value={settingForm.key} onChange={(e) => setSettingForm((p) => ({ ...p, key: e.target.value }))} />
                <Input label="Category" value={settingForm.category} onChange={(e) => setSettingForm((p) => ({ ...p, category: e.target.value }))} />
                <Input label="Value (JSON or string)" required value={settingForm.value} onChange={(e) => setSettingForm((p) => ({ ...p, value: e.target.value }))} />
                <Button type="submit">Save Setting</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'category', label: 'Category' },
                { key: 'key', label: 'Key' },
                { key: 'valueJson', label: 'Value', render: (r) => JSON.stringify(r.valueJson) },
              ]}
              rows={settingsList}
            />
          </div>
        ) : activeTab === 'integrations' ? (
          <div className="space-y-6">
            <Card className="border-accent/30 bg-accent-soft/50">
              <h3 className="font-editorial text-lg font-medium text-ink">
                External Integrations &amp; Development Fallbacks
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                KitabGhar runs completely locally with zero external vendor credentials required. Integrations marked{' '}
                <strong>Dev Fallback Active</strong> operate using built-in adapters and only require vendor keys in production.
              </p>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              {integrations.map((intg) => (
                <Card key={intg.key} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{intg.category}</p>
                      <h3 className="font-semibold text-ink">{intg.name}</h3>
                    </div>
                    <Badge tone={intg.configured ? 'success' : intg.fallbackActive ? 'accent' : 'neutral'}>
                      {intg.configured ? 'Live Configured' : 'Dev Fallback Active'}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-ink">Active Mode: {intg.mode}</p>
                  {intg.description ? (
                    <p className="text-xs text-ink-muted">{intg.description}</p>
                  ) : null}
                  {intg.requiredEnv?.length > 0 ? (
                    <p className="text-[11px] text-ink-muted">
                      Optional / Production Env: {intg.requiredEnv.join(', ')}
                    </p>
                  ) : null}
                </Card>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="font-editorial text-lg font-medium text-ink">
                Local Development Email Outbox ({devEmailOutbox.length})
              </h3>
              <DataTable
                columns={[
                  { key: 'queuedAt', label: 'Captured At', render: (r) => new Date(r.queuedAt).toLocaleString() },
                  { key: 'to', label: 'Recipient' },
                  { key: 'subject', label: 'Subject' },
                  { key: 'text', label: 'Body Preview' },
                ]}
                rows={devEmailOutbox}
                emptyText="No development emails queued yet. Register, request password reset, or resend verification to test the local outbox fallback."
              />
            </div>
          </div>
        ) : activeTab === 'discovery' ? (
          <AdminDiscoveryCenter onBookImported={() => loadTab('overview')} />
        ) : activeTab === 'docs' ? (
          <AdminDocsCenter />
        ) : null}
      </div>

      {/* Experiment 5 Show Order Detail Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : 'Order Details'}
        maxWidth="max-w-xl"
      >
        {selectedOrder ? (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-paper-border bg-paper p-3 text-xs">
              <div>
                <p className="text-ink-muted">Customer Name</p>
                <p className="font-medium text-ink">
                  {selectedOrder.billingName ||
                    (selectedOrder.user?.profile
                      ? `${selectedOrder.user.profile.firstName} ${selectedOrder.user.profile.lastName}`
                      : 'Reader')}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Email / Phone</p>
                <p className="font-medium text-ink">
                  {selectedOrder.billingEmail || selectedOrder.user?.email}
                  {selectedOrder.user?.profile?.phoneNumber ? ` • ${selectedOrder.user.profile.phoneNumber}` : ''}
                </p>
              </div>
              <div>
                <p className="text-ink-muted">Invoice #</p>
                <p className="font-medium text-ink">{selectedOrder.invoiceNumber || 'Pending'}</p>
              </div>
              <div>
                <p className="text-ink-muted">Payment Method &amp; Ref</p>
                <p className="font-medium text-ink">
                  {selectedOrder.payments?.[0]?.paymentMethod || 'N/A'} ({selectedOrder.payments?.[0]?.providerReference || 'pending'})
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Line Items</p>
              {(selectedOrder.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between border-b border-paper-border pb-2 last:border-0">
                  <div>
                    <p className="font-medium text-ink">{item.ebook?.title}</p>
                    <p className="text-xs text-ink-muted">
                      {item.ebook?.author?.penName || 'Author'} • Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">₹{Number(item.lineTotal).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between border-t border-paper-border pt-3 font-semibold">
              <span>Total Paid</span>
              <span className="tabular-nums text-accent">₹{Number(selectedOrder.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

export default AdminDashboardPage;

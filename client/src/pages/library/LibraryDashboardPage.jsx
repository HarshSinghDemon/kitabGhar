import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  BookMarked,
  Building2,
  Download,
  FileBarChart,
  GraduationCap,
  LayoutDashboard,
  Package,
  Printer,
  Receipt,
  RefreshCw,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import * as libraryService from '../../services/libraryService.js';

const libraryNavItems = [
  { to: '/library-ops?tab=dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/library-ops?tab=books', label: 'Books', icon: BookMarked },
  { to: '/library-ops?tab=inventory', label: 'Inventory & Copies', icon: Package },
  { to: '/library-ops?tab=branches', label: 'Branches', icon: Building2 },
  { to: '/library-ops?tab=students', label: 'Students', icon: GraduationCap },
  { to: '/library-ops?tab=faculty', label: 'Faculty', icon: UserCheck },
  { to: '/library-ops?tab=members', label: 'All Members', icon: Users },
  { to: '/library-ops?tab=librarians', label: 'Librarians', icon: Users },
  { to: '/library-ops?tab=issue', label: 'Issue Book', icon: ArrowUpRight },
  { to: '/library-ops?tab=return', label: 'Return Book', icon: ArrowDownLeft },
  { to: '/library-ops?tab=renewals', label: 'Renewals', icon: RefreshCw },
  { to: '/library-ops?tab=fines', label: 'Fines', icon: AlertTriangle },
  { to: '/library-ops?tab=bills', label: 'Bills', icon: Receipt },
  { to: '/library-ops?tab=transactions', label: 'Transactions', icon: FileBarChart },
  { to: '/library-ops?tab=reports', label: 'Reports', icon: FileBarChart },
  { to: '/library-ops?tab=settings', label: 'Settings', icon: Settings },
];

function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function LibraryDashboardPage() {
  const [params] = useSearchParams();
  const activeTab = params.get('tab') || 'dashboard';

  const [dashboard, setDashboard] = useState(null);
  const [books, setBooks] = useState([]);
  const [branches, setBranches] = useState([]);
  const [members, setMembers] = useState([]);
  const [librarians, setLibrarians] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [fines, setFines] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  // Forms
  const [bookForm, setBookForm] = useState({
    title: '',
    authorName: '',
    publisherName: '',
    isbn: '',
    materialType: 'study_book',
    edition: '',
    price: 0,
    subject: '',
    branchId: '',
    rackNo: 'R-A01',
    quantity: 1,
  });
  const [branchForm, setBranchForm] = useState({ name: '', code: '', address: '', phone: '' });
  const [memberForm, setMemberForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    addressLine: '',
    branchId: '',
    memberCode: '',
    memberType: 'student',
    department: 'Computer Science',
    enrollmentNo: '',
    employeeNo: '',
    maxBookLimit: 5,
  });
  const [issueForm, setIssueForm] = useState({ libraryMemberId: '', physicalBookCopyId: '', dueDate: '', notes: '' });
  const [returnForm, setReturnForm] = useState({ transactionId: '', conditionStatus: 'available', notes: '' });
  const [billForm, setBillForm] = useState({ libraryMemberId: '', customAmount: 0 });
  const [settingsForm, setSettingsForm] = useState({
    name: '',
    code: '',
    defaultLoanDays: 14,
    maxRenewals: 2,
    finePerDay: 5,
    defaultStudentLimit: 5,
    defaultFacultyLimit: 10,
  });
  const [receiptData, setReceiptData] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, bks, brs, mems, libs, txns, fns, bls] = await Promise.all([
        libraryService.fetchLibraryDashboard(),
        libraryService.fetchPhysicalBooks({ q: search }),
        libraryService.fetchBranches(),
        libraryService.fetchLibraryMembers({ q: search }),
        libraryService.fetchLibrarians(),
        libraryService.fetchLibraryTransactions(),
        libraryService.fetchLibraryFines(),
        libraryService.fetchLibraryBills(),
      ]);
      setDashboard(dash);
      setBooks(bks);
      setBranches(brs);
      setMembers(mems);
      setLibrarians(libs);
      setTransactions(txns);
      setFines(fns);
      setBills(bls);

      if (brs[0]) {
        setBookForm((p) => ({ ...p, branchId: p.branchId || brs[0].id }));
        setMemberForm((p) => ({ ...p, branchId: p.branchId || brs[0].id }));
      }
      if (dash?.institution) {
        const s = dash.institution.settingsJson || {};
        setSettingsForm({
          name: dash.institution.name,
          code: dash.institution.code,
          defaultLoanDays: s.defaultLoanDays ?? 14,
          maxRenewals: s.maxRenewals ?? 2,
          finePerDay: s.finePerDay ?? 5,
          defaultStudentLimit: s.defaultStudentLimit ?? 5,
          defaultFacultyLimit: s.defaultFacultyLimit ?? 10,
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const availableCopies = books.flatMap((b) =>
    (b.copies || [])
      .filter((c) => c.status === 'available')
      .map((c) => ({ ...c, bookTitle: b.title, materialType: b.materialType }))
  );

  const activeTransactions = transactions.filter((t) => ['issued', 'renewed', 'overdue'].includes(t.status));

  const filteredMembers =
    activeTab === 'students'
      ? members.filter((m) => m.memberType === 'student')
      : activeTab === 'faculty'
        ? members.filter((m) => m.memberType === 'faculty')
        : members;

  return (
    <DashboardLayout
      title={dashboard?.institution?.name || 'Institutional Library System'}
      subtitle="Physical circulation, branches, members, fines & institutional reporting"
      navItems={libraryNavItems}
    >
      <div className="space-y-6">
        {notice ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
            {notice}
          </div>
        ) : null}
        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
            {error}
          </div>
        ) : null}

        {loading ? (
          <p className="text-sm text-ink-muted">Loading institutional library records...</p>
        ) : activeTab === 'dashboard' && dashboard ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card><p className="text-xs uppercase text-ink-soft">Total Physical Copies</p><p className="mt-2 font-editorial text-3xl font-bold">{dashboard.stats.totalBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Available Copies</p><p className="mt-2 font-editorial text-3xl font-bold">{dashboard.stats.availableBooks}</p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Issued / Overdue</p><p className="mt-2 font-editorial text-3xl font-bold">{dashboard.stats.issuedBooks} / <span className="text-rose-600">{dashboard.stats.overdueBooks}</span></p></Card>
              <Card><p className="text-xs uppercase text-ink-soft">Active Members / Pending Fines</p><p className="mt-2 font-editorial text-2xl font-bold">{dashboard.stats.activeMemberships} / ₹{dashboard.stats.pendingFinesAmount.toFixed(0)}</p></Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="space-y-3">
                <h3 className="font-editorial text-lg font-bold">Inventory Breakdown</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between"><span>Study Books</span><strong>{dashboard.inventorySummary.studyBooks}</strong></li>
                  <li className="flex justify-between"><span>Journals</span><strong>{dashboard.inventorySummary.journals}</strong></li>
                  <li className="flex justify-between"><span>Magazines</span><strong>{dashboard.inventorySummary.magazines}</strong></li>
                  <li className="flex justify-between"><span>Reference</span><strong>{dashboard.inventorySummary.reference}</strong></li>
                </ul>
              </Card>
              <Card className="space-y-3 lg:col-span-2">
                <h3 className="font-editorial text-lg font-bold">Recent Issues &amp; Returns</h3>
                <DataTable
                  columns={[
                    { key: 'transactionCode', label: 'Txn ID' },
                    { key: 'member', label: 'Member', render: (r) => r.member?.memberCode },
                    { key: 'book', label: 'Book', render: (r) => r.bookCopy?.physicalBook?.title },
                    { key: 'dueDate', label: 'Due Date' },
                    { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'returned' ? 'success' : 'plum'}>{r.status}</Badge> },
                  ]}
                  rows={[...dashboard.recentIssues, ...dashboard.recentReturns].slice(0, 6)}
                />
              </Card>
            </div>
          </div>
        ) : activeTab === 'books' || activeTab === 'inventory' ? (
          <div className="space-y-6">
            <Card>
              <h3 className="font-editorial text-xl font-bold mb-4">Add Physical Book &amp; Copies</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError(null);
                  try {
                    await libraryService.createPhysicalBook({
                      ...bookForm,
                      branchId: Number(bookForm.branchId),
                      price: Number(bookForm.price),
                      quantity: Number(bookForm.quantity),
                    });
                    setNotice(`Added "${bookForm.title}" to physical inventory.`);
                    setBookForm((p) => ({ ...p, title: '', authorName: '', isbn: '' }));
                    loadData();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="grid gap-3 sm:grid-cols-3"
              >
                <Input label="Title" required value={bookForm.title} onChange={(e) => setBookForm((p) => ({ ...p, title: e.target.value }))} />
                <Input label="Author" required value={bookForm.authorName} onChange={(e) => setBookForm((p) => ({ ...p, authorName: e.target.value }))} />
                <Select label="Material Type" value={bookForm.materialType} onChange={(e) => setBookForm((p) => ({ ...p, materialType: e.target.value }))}>
                  <option value="study_book">Study Book</option>
                  <option value="journal">Journal</option>
                  <option value="magazine">Magazine</option>
                  <option value="reference">Reference / General</option>
                </Select>
                <Select label="Branch" required value={bookForm.branchId} onChange={(e) => setBookForm((p) => ({ ...p, branchId: e.target.value }))}>
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Select>
                <Input label="Rack No" required value={bookForm.rackNo} onChange={(e) => setBookForm((p) => ({ ...p, rackNo: e.target.value }))} />
                <Input label="Quantity" type="number" min="1" value={bookForm.quantity} onChange={(e) => setBookForm((p) => ({ ...p, quantity: e.target.value }))} />
                <Input label="Edition" value={bookForm.edition} onChange={(e) => setBookForm((p) => ({ ...p, edition: e.target.value }))} />
                <Input label="Price (₹)" type="number" min="0" value={bookForm.price} onChange={(e) => setBookForm((p) => ({ ...p, price: e.target.value }))} />
                <div className="flex items-end">
                  <Button type="submit" className="w-full">Add to Inventory</Button>
                </div>
              </form>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadData();
                }}
                className="flex gap-2"
              >
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search physical catalog..."
                  className="rounded-lg border border-paper-border bg-surface px-3 py-1.5 text-sm  bg-surface text-ink"
                />
                <Button type="submit" size="sm">Filter</Button>
              </form>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  exportToCsv(
                    'physical-inventory.csv',
                    books.map((b) => ({
                      id: b.id,
                      title: b.title,
                      author: b.authorName,
                      type: b.materialType,
                      total: b.totalQuantity,
                      available: b.availableQuantity,
                    }))
                  )
                }
              >
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </div>

            <DataTable
              columns={[
                { key: 'id', label: 'Book ID' },
                { key: 'title', label: 'Title' },
                { key: 'authorName', label: 'Author' },
                { key: 'materialType', label: 'Type', render: (r) => <Badge tone="plum">{r.materialType}</Badge> },
                { key: 'edition', label: 'Edition', render: (r) => r.edition || '—' },
                { key: 'availableQuantity', label: 'Avail / Total', render: (r) => `${r.availableQuantity} / ${r.totalQuantity}` },
                {
                  key: 'copies',
                  label: 'Copy Codes & Racks',
                  render: (r) => (r.copies || []).map((c) => `${c.copyCode} (${c.rackNo}: ${c.status})`).join(', '),
                },
              ]}
              rows={books}
            />
          </div>
        ) : activeTab === 'branches' ? (
          <div className="space-y-6">
            <Card>
              <h3 className="font-editorial text-xl font-bold mb-4">Add Branch</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await libraryService.createBranch(branchForm);
                  setNotice(`Branch "${branchForm.name}" created.`);
                  setBranchForm({ name: '', code: '', address: '', phone: '' });
                  loadData();
                }}
                className="grid gap-3 sm:grid-cols-4 items-end"
              >
                <Input label="Branch Name" required value={branchForm.name} onChange={(e) => setBranchForm((p) => ({ ...p, name: e.target.value }))} />
                <Input label="Code" required value={branchForm.code} onChange={(e) => setBranchForm((p) => ({ ...p, code: e.target.value }))} />
                <Input label="Address" value={branchForm.address} onChange={(e) => setBranchForm((p) => ({ ...p, address: e.target.value }))} />
                <Button type="submit">Add Branch</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'code', label: 'Code' },
                { key: 'name', label: 'Branch Name' },
                { key: 'address', label: 'Address' },
                { key: 'phone', label: 'Phone' },
              ]}
              rows={branches}
            />
          </div>
        ) : ['students', 'faculty', 'members'].includes(activeTab) ? (
          <div className="space-y-6">
            <Card>
              <h3 className="font-editorial text-xl font-bold mb-4">Register Library Member</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError(null);
                  try {
                    await libraryService.createLibraryMember({
                      ...memberForm,
                      branchId: Number(memberForm.branchId),
                      maxBookLimit: Number(memberForm.maxBookLimit),
                      memberType: activeTab === 'faculty' ? 'faculty' : activeTab === 'students' ? 'student' : memberForm.memberType,
                    });
                    setNotice(`Registered member ${memberForm.memberCode}.`);
                    loadData();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="grid gap-3 sm:grid-cols-3"
              >
                <Input label="First Name" required value={memberForm.firstName} onChange={(e) => setMemberForm((p) => ({ ...p, firstName: e.target.value }))} />
                <Input label="Last Name" required value={memberForm.lastName} onChange={(e) => setMemberForm((p) => ({ ...p, lastName: e.target.value }))} />
                <Input label="Email" type="email" required value={memberForm.email} onChange={(e) => setMemberForm((p) => ({ ...p, email: e.target.value }))} />
                <Input label="Member ID / Code" required value={memberForm.memberCode} onChange={(e) => setMemberForm((p) => ({ ...p, memberCode: e.target.value }))} />
                <Select label="Membership Type" value={activeTab === 'faculty' ? 'faculty' : activeTab === 'students' ? 'student' : memberForm.memberType} onChange={(e) => setMemberForm((p) => ({ ...p, memberType: e.target.value }))}>
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </Select>
                <Select label="Branch" value={memberForm.branchId} onChange={(e) => setMemberForm((p) => ({ ...p, branchId: e.target.value }))}>
                  {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </Select>
                <Input label="Phone" value={memberForm.phoneNumber} onChange={(e) => setMemberForm((p) => ({ ...p, phoneNumber: e.target.value }))} />
                <Input label="Max Book Limit" type="number" min="1" value={memberForm.maxBookLimit} onChange={(e) => setMemberForm((p) => ({ ...p, maxBookLimit: e.target.value }))} />
                <div className="flex items-end"><Button type="submit" className="w-full">Add Member</Button></div>
              </form>
            </Card>

            <DataTable
              columns={[
                { key: 'memberCode', label: 'Member ID' },
                { key: 'name', label: 'Name', render: (r) => `${r.user?.profile?.firstName || ''} ${r.user?.profile?.lastName || ''}` },
                { key: 'memberType', label: 'Type', render: (r) => <Badge tone="plum">{r.memberType}</Badge> },
                { key: 'branch', label: 'Branch', render: (r) => r.branch?.name },
                { key: 'issued', label: 'Issued / Max', render: (r) => `${r.booksIssuedCount} / ${r.maxBookLimit}` },
                {
                  key: 'status',
                  label: 'Status',
                  render: (r) => (
                    <select
                      value={r.status}
                      onChange={async (e) => {
                        await libraryService.updateLibraryMember(r.id, { status: e.target.value });
                        loadData();
                      }}
                      className="rounded border border-paper-border bg-surface px-2 py-1 text-xs  bg-surface text-ink"
                    >
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="expired">Expired</option>
                    </select>
                  ),
                },
              ]}
              rows={filteredMembers}
            />
          </div>
        ) : activeTab === 'librarians' ? (
          <DataTable
            columns={[
              { key: 'employeeCode', label: 'Employee Code' },
              { key: 'name', label: 'Name', render: (r) => `${r.user?.profile?.firstName || ''} ${r.user?.profile?.lastName || ''}` },
              { key: 'designation', label: 'Designation' },
              { key: 'branch', label: 'Branch', render: (r) => r.branch?.name },
            ]}
            rows={librarians}
          />
        ) : activeTab === 'issue' ? (
          <Card className="max-w-2xl space-y-4">
            <h3 className="font-editorial text-xl font-bold">Issue Physical Book</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                try {
                  const txn = await libraryService.issuePhysicalBook({
                    libraryMemberId: Number(issueForm.libraryMemberId),
                    physicalBookCopyId: Number(issueForm.physicalBookCopyId),
                    ...(issueForm.dueDate ? { dueDate: issueForm.dueDate } : {}),
                    notes: issueForm.notes,
                  });
                  setNotice(`Book issued! Transaction: ${txn.transactionCode}`);
                  setReceiptData({ type: 'issue', record: txn });
                  loadData();
                } catch (err) {
                  setError(err.message);
                }
              }}
              className="space-y-4"
            >
              <Select label="Select Active Member" required value={issueForm.libraryMemberId} onChange={(e) => setIssueForm((p) => ({ ...p, libraryMemberId: e.target.value }))}>
                <option value="">Choose member...</option>
                {members.filter((m) => m.status === 'active').map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.memberCode} — {m.user?.profile?.firstName} {m.user?.profile?.lastName} ({m.booksIssuedCount}/{m.maxBookLimit})
                  </option>
                ))}
              </Select>
              <Select label="Select Available Copy" required value={issueForm.physicalBookCopyId} onChange={(e) => setIssueForm((p) => ({ ...p, physicalBookCopyId: e.target.value }))}>
                <option value="">Choose available physical copy...</option>
                {availableCopies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.copyCode} — {c.bookTitle} (Rack {c.rackNo})
                  </option>
                ))}
              </Select>
              <Input label="Custom Due Date (Optional)" type="date" value={issueForm.dueDate} onChange={(e) => setIssueForm((p) => ({ ...p, dueDate: e.target.value }))} />
              <Button type="submit">Confirm Issue</Button>
            </form>
          </Card>
        ) : activeTab === 'return' ? (
          <Card className="max-w-2xl space-y-4">
            <h3 className="font-editorial text-xl font-bold">Return Physical Book</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                try {
                  const res = await libraryService.returnPhysicalBook({
                    transactionId: Number(returnForm.transactionId),
                    conditionStatus: returnForm.conditionStatus,
                    notes: returnForm.notes,
                  });
                  setNotice(
                    res.fine
                      ? `Book returned with overdue/condition fine of ₹${Number(res.fine.amount).toFixed(2)}.`
                      : 'Book returned cleanly to inventory.'
                  );
                  loadData();
                } catch (err) {
                  setError(err.message);
                }
              }}
              className="space-y-4"
            >
              <Select label="Active Transaction" required value={returnForm.transactionId} onChange={(e) => setReturnForm((p) => ({ ...p, transactionId: e.target.value }))}>
                <option value="">Choose active loan...</option>
                {activeTransactions.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.transactionCode} — {t.bookCopy?.physicalBook?.title} ({t.member?.memberCode}, Due: {t.dueDate})
                  </option>
                ))}
              </Select>
              <Select label="Returned Condition" value={returnForm.conditionStatus} onChange={(e) => setReturnForm((p) => ({ ...p, conditionStatus: e.target.value }))}>
                <option value="available">Good Condition (Available)</option>
                <option value="damaged">Damaged</option>
                <option value="lost">Lost</option>
              </Select>
              <Button type="submit">Confirm Return</Button>
            </form>
          </Card>
        ) : activeTab === 'renewals' ? (
          <DataTable
            columns={[
              { key: 'transactionCode', label: 'Txn ID' },
              { key: 'member', label: 'Member', render: (r) => r.member?.memberCode },
              { key: 'book', label: 'Book', render: (r) => r.bookCopy?.physicalBook?.title },
              { key: 'dueDate', label: 'Due Date' },
              { key: 'renewals', label: 'Renewals Used', render: (r) => r.renewals?.length || 0 },
              {
                key: 'action',
                label: 'Renew',
                render: (r) => (
                  <Button
                    size="sm"
                    onClick={async () => {
                      setError(null);
                      try {
                        const res = await libraryService.renewPhysicalBook({ transactionId: r.id });
                        setNotice(`Renewed until ${res.transaction.dueDate}`);
                        loadData();
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                  >
                    Renew Loan
                  </Button>
                ),
              },
            ]}
            rows={activeTransactions}
          />
        ) : activeTab === 'fines' ? (
          <DataTable
            columns={[
              { key: 'member', label: 'Member', render: (r) => r.member?.memberCode },
              { key: 'fineReason', label: 'Reason' },
              { key: 'daysOverdue', label: 'Days Overdue' },
              { key: 'amount', label: 'Amount', render: (r) => `₹${Number(r.amount).toFixed(2)}` },
              { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'paid' ? 'success' : 'warning'}>{r.status}</Badge> },
              {
                key: 'pay',
                label: 'Action',
                render: (r) =>
                  r.status !== 'paid' ? (
                    <Button
                      size="sm"
                      onClick={async () => {
                        await libraryService.payLibraryFine(r.id, { paymentMethod: 'cash' });
                        loadData();
                      }}
                    >
                      Mark Paid
                    </Button>
                  ) : (
                    'Settled'
                  ),
              },
            ]}
            rows={fines}
          />
        ) : activeTab === 'bills' ? (
          <div className="space-y-6">
            <Card>
              <h3 className="font-editorial text-xl font-bold mb-3">Create Member Bill</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await libraryService.createLibraryBill({
                    libraryMemberId: Number(billForm.libraryMemberId),
                    customAmount: Number(billForm.customAmount),
                  });
                  setNotice('Library bill generated.');
                  loadData();
                }}
                className="grid gap-3 sm:grid-cols-3 items-end"
              >
                <Select label="Member" required value={billForm.libraryMemberId} onChange={(e) => setBillForm((p) => ({ ...p, libraryMemberId: e.target.value }))}>
                  <option value="">Choose member...</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.memberCode}</option>)}
                </Select>
                <Input label="Amount (₹)" type="number" min="1" required value={billForm.customAmount} onChange={(e) => setBillForm((p) => ({ ...p, customAmount: e.target.value }))} />
                <Button type="submit">Generate Bill</Button>
              </form>
            </Card>
            <DataTable
              columns={[
                { key: 'billNo', label: 'Bill #' },
                { key: 'member', label: 'Member', render: (r) => r.member?.memberCode },
                { key: 'billDate', label: 'Date' },
                { key: 'totalAmount', label: 'Total', render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
                { key: 'status', label: 'Status' },
                {
                  key: 'actions',
                  label: 'Actions',
                  render: (r) => (
                    <div className="flex gap-2">
                      {r.status !== 'paid' ? (
                        <Button
                          size="sm"
                          onClick={async () => {
                            await libraryService.payLibraryBill(r.id, {});
                            loadData();
                          }}
                        >
                          Pay
                        </Button>
                      ) : null}
                      <Button size="sm" variant="secondary" onClick={() => setReceiptData({ type: 'bill', record: r })}>
                        <Printer className="h-3.5 w-3.5" /> Print
                      </Button>
                    </div>
                  ),
                },
              ]}
              rows={bills}
            />
          </div>
        ) : activeTab === 'transactions' || activeTab === 'reports' ? (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  exportToCsv(
                    'library-circulation-report.csv',
                    transactions.map((t) => ({
                      transactionCode: t.transactionCode,
                      memberCode: t.member?.memberCode,
                      bookTitle: t.bookCopy?.physicalBook?.title,
                      copyCode: t.bookCopy?.copyCode,
                      dateOfIssue: t.dateOfIssue,
                      dueDate: t.dueDate,
                      dateOfReturn: t.dateOfReturn || '',
                      status: t.status,
                    }))
                  )
                }
              >
                <Download className="h-4 w-4" /> Export Circulation CSV
              </Button>
            </div>
            <DataTable
              columns={[
                { key: 'transactionCode', label: 'Txn ID' },
                { key: 'member', label: 'Member', render: (r) => r.member?.memberCode },
                { key: 'book', label: 'Book', render: (r) => r.bookCopy?.physicalBook?.title },
                { key: 'dateOfIssue', label: 'Issued' },
                { key: 'dueDate', label: 'Due' },
                { key: 'dateOfReturn', label: 'Returned', render: (r) => r.dateOfReturn || '—' },
                { key: 'status', label: 'Status' },
              ]}
              rows={transactions}
            />
          </div>
        ) : activeTab === 'settings' && dashboard?.institution ? (
          <Card className="max-w-xl space-y-6">
            <div>
              <h3 className="font-editorial text-xl font-medium text-ink">Institution Circulation Rules</h3>
              <p className="text-xs text-ink-muted">Configure default loan periods, renewal caps, and daily overdue fines.</p>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await libraryService.saveInstitution(dashboard.institution.id, {
                  name: settingsForm.name,
                  code: settingsForm.code,
                  settingsJson: {
                    defaultLoanDays: Number(settingsForm.defaultLoanDays),
                    maxRenewals: Number(settingsForm.maxRenewals),
                    finePerDay: Number(settingsForm.finePerDay),
                    defaultStudentLimit: Number(settingsForm.defaultStudentLimit),
                    defaultFacultyLimit: Number(settingsForm.defaultFacultyLimit),
                  },
                });
                setNotice('Institution rules updated.');
                loadData();
              }}
              className="space-y-3"
            >
              <Input label="Institution Name" value={settingsForm.name} onChange={(e) => setSettingsForm((p) => ({ ...p, name: e.target.value }))} />
              <div className="grid gap-3 sm:grid-cols-3">
                <Input label="Loan Days" type="number" value={settingsForm.defaultLoanDays} onChange={(e) => setSettingsForm((p) => ({ ...p, defaultLoanDays: e.target.value }))} />
                <Input label="Max Renewals" type="number" value={settingsForm.maxRenewals} onChange={(e) => setSettingsForm((p) => ({ ...p, maxRenewals: e.target.value }))} />
                <Input label="Fine / Day (₹)" type="number" value={settingsForm.finePerDay} onChange={(e) => setSettingsForm((p) => ({ ...p, finePerDay: e.target.value }))} />
              </div>
              <Button type="submit">Save Rules</Button>
            </form>
            <div className="border-t border-paper-border pt-4 text-xs text-ink-muted">
              Staff Account Security:{' '}
              <a href="/dashboard/settings" className="font-medium text-accent underline">
                Change Librarian Password &amp; Interface Theme →
              </a>
            </div>
          </Card>
        ) : null}
      </div>

      {/* Printable Receipt / Bill Modal */}
      <Modal open={Boolean(receiptData)} onClose={() => setReceiptData(null)} title={receiptData?.type === 'bill' ? 'Library Bill Receipt' : 'Book Issue Receipt'}>
        {receiptData ? (
          <div className="space-y-3 text-sm">
            <p><strong>Reference:</strong> {receiptData.record.billNo || receiptData.record.transactionCode}</p>
            <p><strong>Member:</strong> {receiptData.record.member?.memberCode}</p>
            {receiptData.record.dueDate ? <p><strong>Due Date:</strong> {receiptData.record.dueDate}</p> : null}
            {receiptData.record.totalAmount !== undefined ? <p><strong>Total Amount:</strong> ₹{Number(receiptData.record.totalAmount).toFixed(2)}</p> : null}
            <Button onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Receipt
            </Button>
          </div>
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}

export default LibraryDashboardPage;

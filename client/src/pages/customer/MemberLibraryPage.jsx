import { Download, Printer } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import DataTable from '../../components/ui/DataTable.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { fetchMyLibraryMemberRecord } from '../../services/libraryService.js';

export function MemberLibraryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyLibraryMemberRecord()
      .then((res) => setRecords(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));
  }, []);

  const exportMemberReport = (rec) => {
    const rows = (rec.transactions || []).map((t) => ({
      TransactionCode: t.transactionCode,
      BookTitle: t.bookCopy?.physicalBook?.title || '',
      IssueDate: t.dateOfIssue,
      DueDate: t.dueDate,
      ReturnDate: t.returnDate || 'Not returned',
      Status: t.status,
    }));
    const headers = ['TransactionCode', 'BookTitle', 'IssueDate', 'DueDate', 'ReturnDate', 'Status'];
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `library-report-${rec.memberCode}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading campus library record...</p>;
  if (records.length === 0) {
    return (
      <EmptyState
        title="No Institutional Membership Found"
        description="Ask your institutional librarian to link your account to a branch membership."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-border pb-3">
        <div>
          <h2 className="font-editorial text-2xl font-medium text-ink">Institutional Library Pass</h2>
          <p className="text-xs text-ink-muted">Physical borrowing quota, branch records, and circulation reports</p>
        </div>
        <Button size="sm" variant="secondary" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Member Report
        </Button>
      </div>

      {records.map((rec) => (
        <div key={rec.id} className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-editorial text-xl font-medium text-ink">{rec.institution?.name}</h3>
              <p className="text-xs text-ink-muted">
                Branch: {rec.branch?.name} • Member ID: {rec.memberCode} ({rec.memberType})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">Issued {rec.booksIssuedCount} / {rec.maxBookLimit}</Badge>
              <Badge tone={rec.status === 'active' ? 'success' : 'warning'}>{rec.status}</Badge>
              <Button size="sm" variant="secondary" onClick={() => exportMemberReport(rec)}>
                <Download className="h-3.5 w-3.5" /> Export Report
              </Button>
            </div>
          </Card>

          <DataTable
            columns={[
              { key: 'transactionCode', label: 'Txn ID' },
              { key: 'book', label: 'Book', render: (r) => r.bookCopy?.physicalBook?.title },
              { key: 'dateOfIssue', label: 'Issued' },
              { key: 'dueDate', label: 'Due Date' },
              { key: 'status', label: 'Status' },
            ]}
            rows={rec.transactions || []}
            emptyText="No physical loans recorded."
          />
        </div>
      ))}
    </div>
  );
}

export default MemberLibraryPage;

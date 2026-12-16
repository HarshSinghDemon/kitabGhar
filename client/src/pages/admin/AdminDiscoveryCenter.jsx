import { CheckSquare, ExternalLink, Globe, Import, RefreshCw, Search, Square } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import BookCover from '../../components/ui/BookCover.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Select from '../../components/ui/Select.jsx';
import * as adminService from '../../services/adminService.js';

const PROVIDER_LABELS = {
  google_books: 'Google Books',
  open_library: 'Open Library',
  gutendex: 'Gutendex',
};

export function AdminDiscoveryCenter({ onBookImported }) {
  const [provider, setProvider] = useState('all');
  const [q, setQ] = useState('classic literature');
  const [category, setCategory] = useState('');
  const [language, setLanguage] = useState('');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);

  const [results, setResults] = useState([]);
  const [providerStatuses, setProviderStatuses] = useState([]);
  const [totalEstimated, setTotalEstimated] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const [previewBook, setPreviewBook] = useState(null);
  const [activeBatch, setActiveBatch] = useState(null);
  const [recentBatches, setRecentBatches] = useState([]);

  const keyOf = (item) => `${item.provider}:${item.providerId}`;

  const loadBatches = async () => {
    try {
      const list = await adminService.fetchDiscoveryBatches();
      setRecentBatches(Array.isArray(list) ? list : []);
    } catch {
      // ignore
    }
  };

  const runSearch = async (targetPage = 1) => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const data = await adminService.searchExternalDiscovery({
        provider,
        q,
        category,
        language,
        year,
        page: targetPage,
        limit: 12,
      });
      setResults(data?.items || []);
      setProviderStatuses(data?.providerStatuses || []);
      setTotalEstimated(data?.totalEstimated || 0);
      setPage(targetPage);
      setSelectedKeys(new Set());
    } catch (err) {
      setError(err?.message || 'Discovery search failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(1);
    loadBatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeBatch || ['completed', 'partial_failure', 'failed'].includes(activeBatch.status)) {
      return undefined;
    }
    const timer = setInterval(async () => {
      try {
        const updated = await adminService.fetchDiscoveryBatchStatus(activeBatch.id);
        setActiveBatch(updated);
        if (['completed', 'partial_failure', 'failed'].includes(updated.status)) {
          loadBatches();
          runSearch(page);
          onBookImported?.();
        }
      } catch {
        // ignore polling blip
      }
    }, 1200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBatch?.id, activeBatch?.status]);

  const toggleSelect = (item) => {
    const k = keyOf(item);
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const handleImportOne = async (item) => {
    setError('');
    setNotice('');
    try {
      const res = await adminService.importExternalBook(item);
      if (res.status === 'skipped_duplicate') {
        setNotice(`Skipped duplicate: ${res.reason}`);
      } else {
        setNotice(`Imported "${item.title}" (${PROVIDER_LABELS[item.provider] || item.provider}) cleanly.`);
      }
      await runSearch(page);
      onBookImported?.();
    } catch (err) {
      setError(err?.message || 'Import failed');
    }
  };

  const handleBatchImport = async () => {
    const chosen = results.filter((r) => selectedKeys.has(keyOf(r)));
    if (chosen.length === 0) return;
    setError('');
    setNotice('');
    try {
      const batch = await adminService.batchImportExternalBooks(provider, chosen);
      setActiveBatch(batch);
      setNotice(`Queued batch #${batch.id} with ${chosen.length} selected book(s).`);
    } catch (err) {
      setError(err?.message || 'Batch queue failed');
    }
  };

  const handleRetryBatch = async (batchId) => {
    try {
      const retried = await adminService.retryDiscoveryBatch(batchId);
      setActiveBatch(retried);
    } catch (err) {
      setError(err?.message || 'Retry failed');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-ink">
              Book Discovery &amp; Import Center
            </h2>
            <p className="text-xs text-ink-muted">
              Search Google Books, Open Library, and Gutendex with ISBN/title deduplication and rights-separated selective import.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={selectedKeys.size === 0}
              onClick={handleBatchImport}
            >
              <Import className="h-3.5 w-3.5" />
              Import Selected ({selectedKeys.size})
            </Button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(1);
          }}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end"
        >
          <Select
            label="Provider"
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
          >
            <option value="all">All Providers</option>
            <option value="google_books">Google Books</option>
            <option value="open_library">Open Library</option>
            <option value="gutendex">Gutendex (Gutenberg)</option>
          </Select>

          <div className="lg:col-span-2">
            <Input
              label="Search Title, Author, ISBN"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. Pride and Prejudice, 9780141439518"
            />
          </div>

          <Input
            label="Category / Subject"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Science, Fiction"
          />

          <Input
            label="Language (ISO)"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            placeholder="en, hi, fr"
          />

          <div className="flex gap-2">
            <Input
              label="Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="2020"
            />
            <Button type="submit" disabled={loading} className="shrink-0">
              <Search className="h-3.5 w-3.5" />
              Search
            </Button>
          </div>
        </form>

        {providerStatuses.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {providerStatuses.map((ps) => (
              <Badge key={ps.provider} tone={ps.error ? 'warning' : 'neutral'}>
                {PROVIDER_LABELS[ps.provider] || ps.provider}: {ps.count} shown
                {ps.error ? ` (${ps.error})` : ''}
              </Badge>
            ))}
            <span className="text-ink-muted self-center ml-auto">
              Est. provider matches: {totalEstimated.toLocaleString()}
            </span>
          </div>
        ) : null}
      </Card>

      {error ? (
        <div className="rounded-xl border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-ink">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div className="rounded-xl border border-sage/40 bg-sage-soft px-4 py-2.5 text-sm text-ink">
          {notice}
        </div>
      ) : null}

      {activeBatch ? (
        <Card className="space-y-2 border-accent/40">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium text-sm text-ink">
              Background Import Queue — Batch #{activeBatch.id} ({activeBatch.status})
            </h3>
            {activeBatch.failedItems > 0 ? (
              <Button size="sm" variant="secondary" onClick={() => handleRetryBatch(activeBatch.id)}>
                <RefreshCw className="h-3.5 w-3.5" /> Retry Failed
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div>Processed: <strong>{activeBatch.processedItems} / {activeBatch.totalItems}</strong></div>
            <div>Imported: <strong className="text-sage">{activeBatch.importedItems}</strong></div>
            <div>Skipped Duplicates: <strong>{activeBatch.skippedDuplicates}</strong></div>
            <div>Failed: <strong className="text-accent">{activeBatch.failedItems}</strong></div>
            <div>Remaining: <strong>{Math.max(0, activeBatch.totalItems - activeBatch.processedItems)}</strong></div>
          </div>
        </Card>
      ) : null}

      {loading ? (
        <p className="text-sm text-ink-muted">Querying external book providers...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => {
            const k = keyOf(item);
            const checked = selectedKeys.has(k);
            return (
              <Card key={k} className="flex gap-4">
                <div className="w-24 shrink-0">
                  <BookCover
                    src={item.coverUrl}
                    title={item.title}
                    author={item.authors?.[0]}
                    size="sm"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-editorial text-base font-medium text-ink line-clamp-2">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleSelect(item)}
                        aria-label={`Select ${item.title}`}
                        className="text-ink-muted hover:text-accent shrink-0"
                      >
                        {checked ? <CheckSquare className="h-4 w-4 text-accent" /> : <Square className="h-4 w-4" />}
                      </button>
                    </div>
                    <p className="text-xs text-ink-muted truncate">
                      {item.authors?.join(', ')} {item.publicationYear ? `• ${item.publicationYear}` : ''}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge tone="neutral">{PROVIDER_LABELS[item.provider] || item.provider}</Badge>
                      <Badge tone={item.accessStatus === 'free_authorized' ? 'success' : 'warning'}>
                        {item.accessStatus.replace(/_/g, ' ')}
                      </Badge>
                      {item.existingMatch ? (
                        <Badge tone="accent">In DB (#{item.existingMatch.id})</Badge>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button size="sm" variant="ghost" onClick={() => setPreviewBook(item)}>
                      Preview
                    </Button>
                    {item.sourceUrl ? (
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
                      >
                        <Globe className="h-3 w-3" /> Record
                      </a>
                    ) : null}
                    <Button
                      size="sm"
                      disabled={Boolean(item.existingMatch)}
                      onClick={() => handleImportOne(item)}
                      className="ml-auto"
                    >
                      {item.existingMatch ? 'Imported' : 'Import'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1 || loading}
          onClick={() => runSearch(page - 1)}
        >
          Previous Page
        </Button>
        <span className="text-xs text-ink-muted">Page {page}</span>
        <Button
          size="sm"
          variant="secondary"
          disabled={results.length === 0 || loading}
          onClick={() => runSearch(page + 1)}
        >
          Next Page
        </Button>
      </div>

      {recentBatches.length > 0 ? (
        <Card className="space-y-2">
          <h3 className="font-editorial text-base font-medium text-ink">Recent Import Batches</h3>
          <div className="space-y-1.5 text-xs">
            {recentBatches.slice(0, 5).map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-border/60 pb-1.5">
                <span>Batch #{b.id} ({b.provider}) — <strong>{b.status}</strong></span>
                <span className="text-ink-muted">
                  Imported {b.importedItems} • Skipped {b.skippedDuplicates} • Failed {b.failedItems}
                </span>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Modal
        open={Boolean(previewBook)}
        onClose={() => setPreviewBook(null)}
        title={previewBook?.title || 'External Record Preview'}
        maxWidth="max-w-xl"
      >
        {previewBook ? (
          <div className="space-y-4 text-sm">
            <div className="flex gap-4">
              <div className="w-28 shrink-0">
                <BookCover src={previewBook.coverUrl} title={previewBook.title} author={previewBook.authors?.[0]} />
              </div>
              <div className="space-y-1.5 text-xs">
                <p><strong>Authors:</strong> {previewBook.authors?.join(', ')}</p>
                <p><strong>Publisher:</strong> {previewBook.publisher}</p>
                <p><strong>Language:</strong> {previewBook.language}</p>
                <p><strong>ISBN-13 / 10:</strong> {previewBook.isbn13 || '—'} / {previewBook.isbn10 || '—'}</p>
                <p><strong>Rights Status:</strong> {previewBook.rightsStatus}</p>
                <p><strong>License Info:</strong> {previewBook.licenseInfo}</p>
              </div>
            </div>
            {previewBook.description ? (
              <p className="text-xs leading-relaxed text-ink-muted">{previewBook.description}</p>
            ) : null}
            <div className="flex justify-end gap-2">
              {previewBook.previewUrl ? (
                <a
                  href={previewBook.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-paper-border px-4 py-1.5 text-xs font-medium text-ink hover:bg-paper-subtle"
                >
                  Open Provider Preview <ExternalLink className="h-3 w-3" />
                </a>
              ) : null}
              <Button
                size="sm"
                disabled={Boolean(previewBook.existingMatch)}
                onClick={async () => {
                  await handleImportOne(previewBook);
                  setPreviewBook(null);
                }}
              >
                {previewBook.existingMatch ? 'Already in Database' : 'Import to KitabGhar'}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default AdminDiscoveryCenter;

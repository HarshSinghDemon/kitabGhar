import { FileUp, ImagePlus, UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import { fetchAuthors, fetchCategories, fetchPublishers } from '../../services/bookService.js';
import {
  bulkImportCsv,
  createBook,
  updateBook,
  uploadBookCover,
  uploadBookFiles,
} from '../../services/creatorService.js';

export function BookEditorPanel({
  initialBook = null,
  role = 'author',
  onSaved = () => {},
  onCancel = null,
}) {
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [publishers, setPublishers] = useState([]);

  const [form, setForm] = useState({
    title: initialBook?.title || '',
    subtitle: initialBook?.subtitle || '',
    isbn: initialBook?.isbn || '',
    genre: initialBook?.genre || '',
    summary: initialBook?.summary || '',
    description: initialBook?.description || '',
    language: initialBook?.language || 'English',
    pageCount: initialBook?.pageCount || '',
    edition: initialBook?.edition || '',
    price: initialBook?.price ?? 0,
    discountPrice: initialBook?.discountPrice ?? '',
    categoryId: initialBook?.categoryId || '',
    authorId: initialBook?.authorId || '',
    publisherId: initialBook?.publisherId || '',
    status: initialBook?.status || 'draft',
    tags: (initialBook?.tags || []).map((t) => t.name).join(', '),
  });

  const [savedBookId, setSavedBookId] = useState(initialBook?.id || null);
  const [ebookFiles, setEbookFiles] = useState([]);
  const [isSample, setIsSample] = useState(false);
  const [coverFile, setCoverFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [csvFile, setCsvFile] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchCategories().then((cats) => {
      setCategories(cats);
      if (!form.categoryId && cats[0]) {
        setForm((p) => ({ ...p, categoryId: cats[0].id }));
      }
    });
    if (role === 'admin' || role === 'publisher') {
      fetchAuthors().then(setAuthors);
    }
    if (role === 'admin' || role === 'author') {
      fetchPublishers().then(setPublishers);
    }
  }, [role]);

  const handleSaveMetadata = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        price: Number(form.price || 0),
        discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
        pageCount: form.pageCount === '' ? null : Number(form.pageCount),
        categoryId: Number(form.categoryId),
        ...(form.authorId ? { authorId: Number(form.authorId) } : {}),
        ...(form.publisherId ? { publisherId: Number(form.publisherId) } : { publisherId: null }),
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      const saved = savedBookId ? await updateBook(savedBookId, payload) : await createBook(payload);
      setSavedBookId(saved.id);
      setFeedback(`Metadata saved for "${saved.title}" (ID #${saved.id}). You can now attach PDF/EPUB/MOBI files and cover art.`);
      onSaved(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadFiles = async () => {
    if (!savedBookId || ebookFiles.length === 0) return;
    setBusy(true);
    setError(null);
    setUploadProgress(0);
    try {
      const uploaded = await uploadBookFiles(savedBookId, ebookFiles, isSample, setUploadProgress);
      setFeedback(`Uploaded ${uploaded.length} eBook file(s) securely.`);
      setEbookFiles([]);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleUploadCover = async () => {
    if (!savedBookId || !coverFile) return;
    setBusy(true);
    setError(null);
    try {
      await uploadBookCover(savedBookId, coverFile);
      setFeedback('Cover image uploaded securely.');
      setCoverFile(null);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleBulkCsv = async () => {
    if (!csvFile) return;
    setBusy(true);
    setError(null);
    try {
      const res = await bulkImportCsv(csvFile);
      setFeedback(`Bulk CSV import complete: ${res.importedCount} book(s) imported, ${res.errorCount} error(s).`);
      setCsvFile(null);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
          {feedback}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      ) : null}

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-editorial text-xl font-bold text-ink dark:text-white">
            {savedBookId ? 'Edit eBook Metadata' : 'Create New eBook'}
          </h3>
          {onCancel ? (
            <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
          ) : null}
        </div>

        <form onSubmit={handleSaveMetadata} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Title" required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
            <Input label="Subtitle" value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Select label="Category" required value={form.categoryId} onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}>
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Input label="Genre" value={form.genre} onChange={(e) => setForm((p) => ({ ...p, genre: e.target.value }))} />
            <Select label="Publication Status" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </Select>
          </div>

          {(role === 'admin' || role === 'publisher') && authors.length > 0 ? (
            <Select label="Author" required value={form.authorId} onChange={(e) => setForm((p) => ({ ...p, authorId: e.target.value }))}>
              <option value="">Select Author</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>{a.penName}</option>
              ))}
            </Select>
          ) : null}

          {(role === 'admin' || role === 'author') && publishers.length > 0 ? (
            <Select label="Publisher (Optional)" value={form.publisherId} onChange={(e) => setForm((p) => ({ ...p, publisherId: e.target.value }))}>
              <option value="">Self-Published / None</option>
              {publishers.map((pub) => (
                <option key={pub.id} value={pub.id}>{pub.name}</option>
              ))}
            </Select>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-4">
            <Input label="ISBN" value={form.isbn} onChange={(e) => setForm((p) => ({ ...p, isbn: e.target.value }))} />
            <Input label="Edition" value={form.edition} onChange={(e) => setForm((p) => ({ ...p, edition: e.target.value }))} />
            <Input label="Language" value={form.language} onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))} />
            <Input label="Pages" type="number" min="1" value={form.pageCount} onChange={(e) => setForm((p) => ({ ...p, pageCount: e.target.value }))} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Price (₹)" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
            <Input label="Discount Price (₹)" type="number" min="0" step="0.01" value={form.discountPrice} onChange={(e) => setForm((p) => ({ ...p, discountPrice: e.target.value }))} />
            <Input label="Tags (comma-separated)" value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted dark:text-slate-300">Summary</label>
            <textarea
              rows="2"
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              className="w-full rounded-xl border border-paper-border bg-surface px-3.5 py-2 text-sm text-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">Full Description</label>
            <textarea
              rows="4"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-paper-border bg-surface px-3.5 py-2 text-sm text-ink"
            />
          </div>

          <Button type="submit" disabled={busy}>
            {busy ? 'Saving...' : savedBookId ? 'Save Changes' : 'Save Book & Continue to Upload'}
          </Button>
        </form>
      </Card>

      {/* File & Cover Upload */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-editorial text-lg font-medium text-ink">Upload eBook Files</h4>
            <Badge tone="accent">PDF • EPUB • MOBI</Badge>
          </div>
          {!savedBookId ? (
            <p className="text-xs text-ink-muted">Save book metadata first to enable multi-format file upload.</p>
          ) : (
            <>
              <input
                type="file"
                multiple
                accept=".pdf,.epub,.mobi"
                onChange={(e) => setEbookFiles(Array.from(e.target.files || []))}
                className="block w-full text-xs text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-accent-soft file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-accent"
              />
              <label className="flex items-center gap-2 text-xs text-ink">
                <input type="checkbox" checked={isSample} onChange={(e) => setIsSample(e.target.checked)} />
                Upload as public sample preview file
              </label>
              {uploadProgress > 0 && uploadProgress < 100 ? (
                <div className="h-2 w-full overflow-hidden rounded-full bg-paper-subtle">
                  <div className="h-full bg-accent" style={{ width: `${uploadProgress}%` }} />
                </div>
              ) : null}
              <Button size="sm" onClick={handleUploadFiles} disabled={busy || ebookFiles.length === 0}>
                <UploadCloud className="h-4 w-4" /> Upload Files
              </Button>
            </>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-editorial text-lg font-medium text-ink">Upload Cover Image</h4>
            <Badge>JPG • PNG • WEBP • SVG</Badge>
          </div>
          {!savedBookId ? (
            <p className="text-xs text-ink-muted">Save book metadata first to upload cover artwork.</p>
          ) : (
            <>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.svg"
                onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-accent-soft file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-accent"
              />
              <Button size="sm" onClick={handleUploadCover} disabled={busy || !coverFile}>
                <ImagePlus className="h-4 w-4" /> Upload Cover
              </Button>
            </>
          )}
        </Card>
      </div>

      {/* Bulk CSV Import */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-editorial text-lg font-medium text-ink">Bulk CSV Metadata Import</h4>
            <p className="text-xs text-ink-muted">
              Columns: <code>title,category,author,price,status,isbn,genre,language,summary</code>
            </p>
          </div>
          <Badge tone="accent">CSV</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
            className="text-xs text-ink-muted file:mr-3 file:rounded-full file:border-0 file:bg-accent-soft file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-accent"
          />
          <Button size="sm" variant="secondary" onClick={handleBulkCsv} disabled={busy || !csvFile}>
            <FileUp className="h-4 w-4" /> Run CSV Import
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default BookEditorPanel;

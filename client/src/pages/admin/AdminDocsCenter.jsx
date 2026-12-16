import { Download, FileCode, FileText, Image } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchAdminDocContent, fetchAdminDocsList } from '../../services/adminService.js';

const CATEGORIES = [
  'All',
  'Master Index',
  'Architecture & SRS',
  'Future Development',
  'Diagrams (SVG)',
  'Diagrams (Source)',
  'Testing',
  'SCM',
  'Risk Management',
];

export function AdminDocsCenter() {
  const [docs, setDocs] = useState([]);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchAdminDocsList()
      .then((list) => {
        setDocs(list);
        const master = list.find((d) => d.path === 'KITABGHAR-SOFTWARE-PROJECT-DOCUMENTATION.md') || list[0];
        if (master) {
          fetchAdminDocContent(master.path).then(setSelected).catch(() => {});
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = docs.filter((d) => {
    const matchCat = category === 'All' || d.category === category;
    const matchQ = !query.trim() || d.path.toLowerCase().includes(query.trim().toLowerCase());
    return matchCat && matchQ;
  });

  const handleSelect = async (docPath) => {
    setError(null);
    try {
      const data = await fetchAdminDocContent(docPath);
      setSelected(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDownload = () => {
    if (!selected) return;
    const mime =
      selected.extension === 'svg'
        ? 'image/svg+xml'
        : selected.extension === 'md'
          ? 'text/markdown;charset=utf-8'
          : 'text/plain;charset=utf-8';
    const blob = new Blob([selected.content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = selected.name;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading administrator documentation center...</p>;
  if (error && docs.length === 0) return <p className="text-sm text-rose-600">{error}</p>;

  const svgDataUrl =
    selected?.extension === 'svg'
      ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(selected.content)}`
      : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">
            Project Documentation Center (Admin Only)
          </h2>
          <p className="text-xs text-ink-muted dark:text-slate-400">
            Internal engineering documentation, UML/ER CASE diagrams, testing reports, SCM &amp; risk logs ({docs.length} artifacts)
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter files..."
          className="rounded-full border border-paper-border bg-surface px-4 py-1.5 text-sm text-ink"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              category === cat
                ? 'bg-accent text-white'
                : 'border border-paper-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="max-h-[70vh] overflow-y-auto p-3 lg:col-span-4">
          <ul className="space-y-1 text-xs">
            {filtered.map((doc) => {
              const Icon = doc.extension === 'svg' ? Image : doc.extension === 'md' ? FileText : FileCode;
              const isSelected = selected?.path === doc.path;
              return (
                <li key={doc.path}>
                  <button
                    type="button"
                    onClick={() => handleSelect(doc.path)}
                    className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'bg-accent-soft font-semibold text-accent'
                        : 'text-ink-muted hover:bg-paper-subtle hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{doc.path}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card className="max-h-[70vh] overflow-y-auto lg:col-span-8">
          {selected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-border pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-editorial text-lg font-bold text-ink dark:text-white">{selected.name}</h3>
                    <Badge tone="plum">{selected.category}</Badge>
                  </div>
                  <p className="text-xs text-ink-soft">docs/{selected.path}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={handleDownload}>
                  <Download className="h-3.5 w-3.5" /> Download .{selected.extension}
                </Button>
              </div>

              {svgDataUrl ? (
                <div className="overflow-auto rounded-lg border border-paper-border bg-white p-4">
                  <img src={svgDataUrl} alt={selected.name} className="max-w-full h-auto mx-auto" />
                </div>
              ) : (
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink dark:text-slate-200">
                  {selected.content}
                </pre>
              )}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">Select a document or diagram to preview.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

export default AdminDocsCenter;

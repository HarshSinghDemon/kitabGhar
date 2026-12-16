import { Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import { fetchCategories } from '../../services/bookService.js';

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories()
      .then((res) => setCategories(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">All Categories</h1>
        <p className="font-reading text-base text-ink-muted">
          Explore every curated subject shelf across literature, computer science, space, history, and academic texts.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading categories...</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/explore?category=${encodeURIComponent(cat.slug)}`}>
              <Card className="h-full transition hover:border-accent">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Layers className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium tabular-nums text-ink-muted">
                    {cat.bookCount || 0} editions
                  </span>
                </div>
                <h2 className="mt-4 font-editorial text-xl font-medium text-ink">{cat.name}</h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  {cat.description || 'Explore digital editions in this subject.'}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default CategoriesPage;

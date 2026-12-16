import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchAuthors } from '../../services/bookService.js';

export function AuthorsPage() {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuthors()
      .then((res) => setAuthors(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">Author Directory</h1>
        <p className="font-reading text-base text-ink-muted">
          Explore novelists, researchers, and educators publishing on KitabGhar.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading authors...</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author) => (
            <Link key={author.id} to={`/authors/${author.id}`}>
              <Card className="h-full space-y-3 transition hover:border-accent">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-paper-subtle font-editorial text-lg font-medium text-ink">
                    {author.penName.charAt(0)}
                  </div>
                  {author.verified ? <Badge tone="success">Verified</Badge> : null}
                </div>
                <div>
                  <h2 className="font-editorial text-xl font-medium text-ink">{author.penName}</h2>
                  <p className="text-xs tabular-nums text-ink-muted">{author.bookCount || 0} published titles</p>
                </div>
                <p className="font-reading text-sm text-ink-muted line-clamp-3">
                  {author.biography || 'Independent author on KitabGhar.'}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default AuthorsPage;

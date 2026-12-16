import { Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import BookCard from '../../components/ui/BookCard.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchAuthorDetail } from '../../services/bookService.js';

export function AuthorDetailPage() {
  const { id } = useParams();
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAuthorDetail(id).then(setAuthor).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">Loading author profile...</div>;
  if (!author) return <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">Author not found.</div>;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <Card className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-paper-subtle font-editorial text-3xl font-medium text-ink">
          {author.penName.charAt(0)}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <h1 className="font-editorial text-3xl font-normal text-ink">{author.penName}</h1>
            {author.verified ? <Badge tone="success">Verified Author</Badge> : null}
          </div>
          <p className="font-reading max-w-3xl text-sm text-ink-muted">{author.biography}</p>
          {author.website ? (
            <p className="inline-flex items-center gap-1.5 text-xs text-accent">
              <Globe className="h-3.5 w-3.5" /> {author.website}
            </p>
          ) : null}
        </div>
      </Card>

      <section className="space-y-5">
        <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">
          Published Works ({author.ebooks?.length || 0})
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(author.ebooks || []).map((book) => (
            <BookCard key={book.id} book={{ ...book, author }} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default AuthorDetailPage;

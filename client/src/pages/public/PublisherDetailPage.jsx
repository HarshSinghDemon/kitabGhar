import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import BookCard from '../../components/ui/BookCard.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchPublisherDetail } from '../../services/bookService.js';

export function PublisherDetailPage() {
  const { id } = useParams();
  const [publisher, setPublisher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublisherDetail(id).then(setPublisher).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">Loading publisher...</div>;
  if (!publisher) return <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">Publisher not found.</div>;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <Card className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="font-editorial text-3xl font-bold text-ink dark:text-white">{publisher.name}</h1>
          {publisher.verified ? <Badge tone="plum">Verified Publisher</Badge> : null}
        </div>
        {publisher.imprint ? <p className="text-sm text-ink-muted dark:text-slate-300">{publisher.imprint}</p> : null}
        {publisher.contactEmail ? <p className="text-xs text-ink-soft">Contact: {publisher.contactEmail}</p> : null}
      </Card>

      <section className="space-y-5">
        <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">
          Catalog ({publisher.ebooks?.length || 0})
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {(publisher.ebooks || []).map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default PublisherDetailPage;

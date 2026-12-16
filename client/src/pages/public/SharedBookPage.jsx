import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import BookCover from '../../components/ui/BookCover.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import useAuth from '../../hooks/useAuth.js';
import { postBookDiscussion, resolveSharedBook } from '../../services/readerService.js';

export function SharedBookPage() {
  const { token } = useParams();
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState('');

  const load = () => {
    resolveSharedBook(token)
      .then(setData)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, [token]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-normal text-ink">Share Unavailable</h1>
        <p className="text-sm text-accent">{error}</p>
        <Link to="/explore" className="inline-block rounded-full bg-ink px-5 py-2 text-sm text-paper">
          Explore Bookstore
        </Link>
      </div>
    );
  }

  if (!data) return <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-ink-muted">Loading shared edition...</div>;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <Card className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="w-32 shrink-0">
          <BookCover src={data.book.coverImageUrl} title={data.book.title} author={data.book.author?.penName} />
        </div>
        <div className="space-y-2">
          <Badge tone="plum">Shared Permission: {data.share.permission}</Badge>
          <h1 className="font-editorial text-3xl font-bold text-ink dark:text-white">{data.book.title}</h1>
          <p className="text-sm text-ink-muted">
            Shared by {data.share.owner?.profile?.firstName || 'Reader'} • Expires {new Date(data.share.expiresAt).toLocaleString()}
          </p>
          <p className="text-sm text-ink-muted dark:text-slate-300">{data.book.summary}</p>
        </div>
      </Card>

      {data.annotations?.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Shared Annotations</h2>
          {data.annotations.map((a) => (
            <Card key={a.id} className="space-y-1">
              {a.highlightedText ? <p className="font-reading text-sm italic text-accent">&ldquo;{a.highlightedText}&rdquo;</p> : null}
              <p className="text-sm text-ink">{a.note}</p>
            </Card>
          ))}
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-medium text-ink">Reading Discussion</h2>
        {data.discussions?.map((d) => (
          <Card key={d.id} className="space-y-1">
            <p className="text-xs font-semibold text-accent">
              {d.author?.profile?.firstName || 'Reader'} • {new Date(d.created_at).toLocaleString()}
            </p>
            <p className="text-sm text-ink dark:text-slate-200">{d.message}</p>
          </Card>
        ))}

        {data.share.permission === 'collaborate' && isAuthenticated ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await postBookDiscussion(data.book.id, { message, shareId: data.share.id });
              setMessage('');
              load();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Add to reading discussion..."
              className="flex-1 rounded-lg border border-paper-border bg-white px-3 py-2 text-sm"
            />
            <Button type="submit">Post</Button>
          </form>
        ) : null}
      </section>
    </div>
  );
}

export default SharedBookPage;

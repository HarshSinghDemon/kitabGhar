import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { fetchReadingHistory } from '../../services/userService.js';

export function ReadingHistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReadingHistory().then(setItems).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-ink-muted">Loading reading history...</p>;
  if (items.length === 0) {
    return (
      <EmptyState
        title="No reading history yet"
        description="Reading progress will appear here as you open editions in your personal library."
      />
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-editorial text-2xl font-medium text-ink">Reading History</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <Card key={item.id} className="flex items-center justify-between gap-4">
            <div>
              <Link to={`/books/${item.ebook?.slug}`} className="font-editorial text-lg font-medium text-ink hover:text-accent">
                {item.ebook?.title}
              </Link>
              <p className="text-xs text-ink-muted">
                Page {item.currentPage} • Last read {new Date(item.lastReadAt).toLocaleString()}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums text-accent">
              {Number(item.progressPercent || 0).toFixed(0)}%
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ReadingHistoryPage;

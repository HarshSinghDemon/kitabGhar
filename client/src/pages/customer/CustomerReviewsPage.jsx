import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import StarRating from '../../components/ui/StarRating.jsx';
import { fetchMyReviews } from '../../services/userService.js';

export function CustomerReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyReviews().then(setReviews).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-ink-muted">Loading your reviews...</p>;
  if (reviews.length === 0) {
    return <EmptyState title="No reviews submitted" description="Share ratings and feedback on eBooks you own." />;
  }

  return (
    <div className="space-y-5">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">My Reviews</h2>
      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <Link to={`/books/${r.ebook?.slug}`} className="font-editorial text-lg font-bold text-ink dark:text-white">
                {r.ebook?.title}
              </Link>
              <Badge tone={r.moderationStatus === 'approved' ? 'success' : 'warning'}>{r.moderationStatus}</Badge>
            </div>
            <StarRating rating={r.rating} />
            <p className="text-sm text-ink-muted dark:text-slate-300">{r.comment}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default CustomerReviewsPage;

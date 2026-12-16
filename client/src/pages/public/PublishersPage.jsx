import { Building2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../../components/ui/Badge.jsx';
import Card from '../../components/ui/Card.jsx';
import { fetchPublishers } from '../../services/bookService.js';

export function PublishersPage() {
  const [publishers, setPublishers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublishers()
      .then((res) => setPublishers(Array.isArray(res) ? res : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-editorial text-4xl font-normal text-ink sm:text-5xl">Publishers &amp; Imprints</h1>
        <p className="font-reading text-base text-ink-muted">
          Academic presses and literary publishing houses distributing verified digital editions.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-ink-muted">Loading publishers...</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {publishers.map((pub) => (
            <Link key={pub.id} to={`/publishers/${pub.id}`}>
              <Card className="h-full space-y-3 transition hover:border-accent">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-paper-subtle text-ink">
                    <Building2 className="h-4 w-4" />
                  </div>
                  {pub.verified ? <Badge tone="success">Partner Press</Badge> : null}
                </div>
                <div>
                  <h2 className="font-editorial text-xl font-medium text-ink">{pub.name}</h2>
                  {pub.imprint ? <p className="text-xs text-ink-muted">{pub.imprint}</p> : null}
                </div>
                <p className="text-xs font-medium tabular-nums text-ink-muted">{pub.bookCount || 0} published editions</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default PublishersPage;

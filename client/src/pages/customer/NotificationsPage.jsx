import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import {
  deleteNotification,
  fetchNotificationPreferences,
  updateNotificationPreferences,
} from '../../services/phase3Service.js';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/userService.js';

export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [prefs, setPrefs] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([fetchNotifications(), fetchNotificationPreferences().catch(() => null)])
      .then(([notifs, p]) => {
        setItems(notifs);
        setPrefs(p);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const togglePref = async (key) => {
    if (!prefs) return;
    const updated = await updateNotificationPreferences({ [key]: !prefs[key] });
    setPrefs(updated);
  };

  if (loading) return <p className="text-sm text-ink-muted">Loading notifications...</p>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Notifications &amp; Preferences</h2>
        {items.some((i) => !i.isRead) ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await markAllNotificationsRead();
              load();
            }}
          >
            Mark All Read
          </Button>
        ) : null}
      </div>

      {prefs ? (
        <Card className="space-y-3">
          <h3 className="font-editorial text-lg font-bold">Notification Channels &amp; Topics</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {[
              ['inAppEnabled', 'In-App Alerts'],
              ['emailEnabled', 'Email Notifications'],
              ['newReleases', 'New Releases'],
              ['recommendations', 'Recommendations'],
              ['ordersPayments', 'Orders & Payments'],
              ['subscriptions', 'Subscription Updates'],
              ['libraryReminders', 'Library Due Reminders'],
              ['sharingInvites', 'Shared Book Invites'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-ink dark:text-slate-200">
                <input type="checkbox" checked={Boolean(prefs[key])} onChange={() => togglePref(key)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </Card>
      ) : null}

      {items.length === 0 ? (
        <Card><p className="text-sm text-ink-muted">You are all caught up.</p></Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-ink dark:text-white">{n.title}</h3>
                  {!n.isRead ? <Badge tone="plum">New</Badge> : null}
                </div>
                <p className="text-sm text-ink-muted dark:text-slate-300">{n.message}</p>
                <p className="text-xs text-ink-soft">{new Date(n.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {!n.isRead ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await markNotificationRead(n.id);
                      load();
                    }}
                  >
                    Mark Read
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Delete notification"
                  onClick={async () => {
                    await deleteNotification(n.id);
                    load();
                  }}
                >
                  <Trash2 className="h-4 w-4 text-rose-600" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;

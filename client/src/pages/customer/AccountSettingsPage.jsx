import { useState } from 'react';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import useAuth from '../../hooks/useAuth.js';
import useTheme from '../../hooks/useTheme.js';
import { resendVerification, verifyEmail } from '../../services/authService.js';
import { changePassword } from '../../services/userService.js';

export function AccountSettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme, fontScale, setFontScale, dyslexicUi, setDyslexicUi } = useTheme();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [pwErr, setPwErr] = useState(null);

  const [verifyMsg, setVerifyMsg] = useState(null);
  const [devToken, setDevToken] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    try {
      const res = await changePassword(pwForm);
      setPwMsg(res.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwErr(err.message);
    }
  };

  const handleResend = async () => {
    const res = await resendVerification();
    setVerifyMsg(res.message);
    if (res.data?.devVerificationToken) {
      setDevToken(res.data.devVerificationToken);
    }
  };

  const handleVerifyDevToken = async () => {
    await verifyEmail(devToken);
    await refreshUser();
    setVerifyMsg('Email verified successfully.');
    setDevToken('');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Account Security</h2>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-ink dark:text-white">Email Verification</h3>
            <p className="text-xs text-ink-muted">{user?.email}</p>
          </div>
          <Badge tone={user?.emailVerified ? 'success' : 'warning'}>
            {user?.emailVerified ? 'Verified' : 'Unverified'}
          </Badge>
        </div>
        {!user?.emailVerified ? (
          <div className="space-y-2 pt-2">
            <Button size="sm" variant="secondary" onClick={handleResend}>
              Send Verification Token
            </Button>
            {devToken ? (
              <div className="flex items-center gap-2 text-xs">
                <code>{devToken}</code>
                <Button size="sm" onClick={handleVerifyDevToken}>Verify Now</Button>
              </div>
            ) : null}
          </div>
        ) : null}
        {verifyMsg ? <p className="text-xs text-emerald-700">{verifyMsg}</p> : null}
      </Card>

      <Card className="space-y-4">
        <h3 className="font-editorial text-xl font-bold text-ink dark:text-white">Interface Theme &amp; Accessibility</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['light', 'Light Paper'],
            ['dark', 'Dark Ink'],
            ['sepia', 'Sepia Warm'],
            ['high-contrast', 'High Contrast'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTheme(key)}
              className={`rounded-full border px-3.5 py-2 text-xs font-medium ${
                theme === key
                  ? 'border-accent bg-accent text-white'
                  : 'border-paper-border bg-surface text-ink hover:bg-paper-subtle'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={fontScale === 'large'}
              onChange={(e) => setFontScale(e.target.checked ? 'large' : 'normal')}
            />
            <span>Large Interface Text</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={dyslexicUi}
              onChange={(e) => setDyslexicUi(e.target.checked)}
            />
            <span>Dyslexia-Friendly Typography</span>
          </label>
        </div>
      </Card>

      <Card className="space-y-4">
        <h3 className="font-editorial text-xl font-bold text-ink dark:text-white">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-3">
          <Input
            label="Current Password"
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))}
          />
          <Input
            label="New Password"
            type="password"
            required
            value={pwForm.newPassword}
            onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))}
          />
          {pwMsg ? <p className="text-xs text-emerald-700">{pwMsg}</p> : null}
          {pwErr ? <p className="text-xs text-rose-600">{pwErr}</p> : null}
          <Button type="submit">Update Password</Button>
        </form>
      </Card>
    </div>
  );
}

export default AccountSettingsPage;

import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import useAuth from '../../hooks/useAuth.js';
import { updateProfile } from '../../services/userService.js';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const p = user?.profile || {};

  const [form, setForm] = useState({
    firstName: p.firstName || '',
    lastName: p.lastName || '',
    phoneNumber: p.phoneNumber || '',
    city: p.city || '',
    state: p.state || '',
    zipCode: p.zipCode || '',
    country: p.country || '',
    gender: p.gender || '',
  });
  const [saved, setSaved] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(null);
    setError(null);
    try {
      await updateProfile(form);
      await refreshUser();
      setSaved('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="font-editorial text-2xl font-bold text-ink dark:text-white">Personal Profile</h2>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First Name" required value={form.firstName} onChange={(e) => setForm((s) => ({ ...s, firstName: e.target.value }))} />
            <Input label="Last Name" required value={form.lastName} onChange={(e) => setForm((s) => ({ ...s, lastName: e.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone Number" value={form.phoneNumber} onChange={(e) => setForm((s) => ({ ...s, phoneNumber: e.target.value }))} />
            <Select label="Gender" value={form.gender} onChange={(e) => setForm((s) => ({ ...s, gender: e.target.value }))}>
              <option value="">Prefer not to say</option>
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="O">Other</option>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="City" value={form.city} onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))} />
            <Input label="State" value={form.state} onChange={(e) => setForm((s) => ({ ...s, state: e.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="ZIP / Postal Code" value={form.zipCode} onChange={(e) => setForm((s) => ({ ...s, zipCode: e.target.value }))} />
            <Input label="Country" value={form.country} onChange={(e) => setForm((s) => ({ ...s, country: e.target.value }))} />
          </div>
          {saved ? <p className="text-xs text-emerald-700 dark:text-emerald-400">{saved}</p> : null}
          {error ? <p className="text-xs text-rose-600">{error}</p> : null}
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Profile'}</Button>
        </form>
      </Card>
    </div>
  );
}

export default ProfilePage;

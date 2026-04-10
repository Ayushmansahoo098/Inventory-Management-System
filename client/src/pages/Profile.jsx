import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import StatusPill from '../components/StatusPill.jsx';

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const { success, error: toastError } = useToast();
  const [profileForm, setProfileForm] = useState({ name: '', email: '', avatar: '' });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
      avatar: user?.avatar || ''
    });
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      success('Profile updated successfully');
    } catch (error) {
      toastError(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
      setErrors(nextErrors);
      toastError('Passwords do not match');
      return;
    }

    setErrors({});
    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      success('Password updated successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toastError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <section className="page">
      <PageHeader
        title="Profile"
        subtitle="Update your personal details and lock down your credentials."
        actions={<StatusPill value={user?.role} />}
      />

      <div className="grid grid--two">
        <div className="card card--surface">
          <div className="section-head">
            <h3>Personal details</h3>
            <p>These details are visible in audit trails and top bars.</p>
          </div>

          <form className="form-grid" onSubmit={saveProfile}>
            <FormField
              label="Full name"
              name="name"
              value={profileForm.name}
              onChange={(e) => setProfileForm((current) => ({ ...current, name: e.target.value }))}
            />
            <FormField
              label="Email"
              name="email"
              type="email"
              value={profileForm.email}
              onChange={(e) => setProfileForm((current) => ({ ...current, email: e.target.value }))}
            />
            <FormField
              label="Avatar URL"
              name="avatar"
              value={profileForm.avatar}
              onChange={(e) => setProfileForm((current) => ({ ...current, avatar: e.target.value }))}
              placeholder="https://..."
            />
            <button type="submit" className="btn btn--primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </div>

        <div className="card card--surface">
          <div className="section-head">
            <h3>Security</h3>
            <p>Change your password without disturbing the rest of the app.</p>
          </div>

          <form className="form-grid" onSubmit={savePassword}>
            <FormField
              label="Current password"
              name="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((current) => ({ ...current, currentPassword: e.target.value }))}
            />
            <FormField
              label="New password"
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm((current) => ({ ...current, newPassword: e.target.value }))}
            />
            <FormField
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm((current) => ({ ...current, confirmPassword: e.target.value }))}
              error={errors.confirmPassword}
            />
            <button type="submit" className="btn btn--primary" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update password'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}


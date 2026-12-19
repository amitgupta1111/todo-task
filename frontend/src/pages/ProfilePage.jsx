import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg(null);

    if (name.trim().length < 2) {
      setProfileMsg({ type: 'error', text: 'Name must be at least 2 characters.' });
      return;
    }

    setProfileSaving(true);
    try {
      const data = await profileAPI.update({
        name: name.trim(),
        email: email.trim(),
      });
      updateUser(data.user);
      setProfileMsg({ type: 'success', text: data.message || 'Profile updated.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Could not update profile.' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 6) {
      setPasswordMsg({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      const data = await profileAPI.changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'success', text: data.message || 'Password changed.' });
    } catch (err) {
      setPasswordMsg({
        type: 'error',
        text: err.message || 'Could not change password.',
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  return (
    <>
      <Navbar />

      <main className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Profile Settings</h1>
            <p className="page-subtitle">Manage your personal account details and password.</p>
          </div>
        </div>

        <div className="profile-grid">
          <section className="card">
            <h2 className="card-title">Basic Details</h2>
            <p className="card-subtitle">Update your display name and email address.</p>

            <form className="card-form" onSubmit={handleProfileSubmit}>
              {profileMsg && (
                <div
                  className={`alert ${
                    profileMsg.type === 'error' ? 'alert-error' : 'alert-success'
                  }`}
                >
                  {profileMsg.type === 'error' ? (
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="profile-name" className="form-label">
                  Full name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-email" className="form-label">
                  Email address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <button type="submit" className="btn btn-primary" disabled={profileSaving}>
                  {profileSaving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>

            {memberSince && (
              <div className="profile-meta">Member since {memberSince}</div>
            )}
          </section>

          <section className="card">
            <h2 className="card-title">Change Password</h2>
            <p className="card-subtitle">
              Choose a strong password to keep your account secure.
            </p>

            <form className="card-form" onSubmit={handlePasswordSubmit}>
              {passwordMsg && (
                <div
                  className={`alert ${
                    passwordMsg.type === 'error' ? 'alert-error' : 'alert-success'
                  }`}
                >
                  {passwordMsg.type === 'error' ? (
                    <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="current-password" className="form-label">
                  Current password
                </label>
                <div className="password-wrapper">
                  <input
                    id="current-password"
                    type={showPasswords ? 'text' : 'password'}
                    className="form-input"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
                  >
                    {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="new-password" className="form-label">
                  New password
                </label>
                <input
                  id="new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="form-input"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm-new-password" className="form-label">
                  Confirm new password
                </label>
                <input
                  id="confirm-new-password"
                  type={showPasswords ? 'text' : 'password'}
                  className="form-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordSaving}
                >
                  {passwordSaving ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}

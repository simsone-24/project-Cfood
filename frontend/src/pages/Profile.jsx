import { useState } from 'react';
import { changePassword, updateProfile } from '../services/profileService';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, refreshUser, signOut } = useAuth();
  const [profile, setProfile] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [address, setAddress] = useState(localStorage.getItem('customerAddress') || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const saveProfile = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const response = await updateProfile(profile);
      refreshUser(response.data.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to update profile');
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMessage('Password changed successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to change password');
    }
  };

  const saveAddress = (event) => {
    event.preventDefault();
    localStorage.setItem('customerAddress', address);
    setMessage('Address saved.');
  };

  return (
    <main className="page-content customer-shell">
      <section className="customer-hero compact">
        <div>
          <p>Customer profile</p>
          <h1>Manage your account</h1>
        </div>
        <button type="button" className="btn btn-secondary" onClick={signOut}>Logout</button>
      </section>

      {(message || error) && <p className={error ? 'error-message' : 'success-message'}>{error || message}</p>}

      <section className="profile-grid">
        <form className="customer-panel form-stack" onSubmit={saveProfile}>
          <h2>Profile details</h2>
          <label>
            First name
            <input value={profile.firstName} onChange={(event) => setProfile({ ...profile, firstName: event.target.value })} required />
          </label>
          <label>
            Last name
            <input value={profile.lastName} onChange={(event) => setProfile({ ...profile, lastName: event.target.value })} required />
          </label>
          <label>
            Email address
            <input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} required />
          </label>
          <label>
            Mobile number
            <input value={profile.mobile} onChange={(event) => setProfile({ ...profile, mobile: event.target.value })} />
          </label>
          <button type="submit" className="btn btn-primary">Save profile</button>
        </form>

        <form className="customer-panel form-stack" onSubmit={saveAddress}>
          <h2>Saved address</h2>
          <label>
            Delivery address
            <textarea value={address} onChange={(event) => setAddress(event.target.value)} placeholder="House, street, city, state, PIN" />
          </label>
          <button type="submit" className="btn btn-primary">Save address</button>
        </form>

        <form className="customer-panel form-stack" onSubmit={savePassword}>
          <h2>Change password</h2>
          <label>
            Current password
            <input type="password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} required />
          </label>
          <label>
            New password
            <input type="password" minLength="8" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} required />
          </label>
          <button type="submit" className="btn btn-primary">Update password</button>
        </form>
      </section>
    </main>
  );
};

export default Profile;

import React, { useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('New passwords do not match'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await api.put('/auth/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const rolePill = {
    admin: { bg: 'rgba(212,160,23,0.2)',  color: '#f5d97a', border: 'rgba(212,160,23,0.4)' },
    staff: { bg: 'rgba(212,160,23,0.12)', color: '#d4a017', border: 'rgba(212,160,23,0.3)' },
    user:  { bg: 'rgba(212,160,23,0.08)', color: 'rgba(212,160,23,0.7)', border: 'rgba(212,160,23,0.2)' },
  };
  const rp = rolePill[user?.role] || rolePill.user;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 fade-in">
      <h1 className="text-2xl font-bold gold-text-static mb-6">Profile</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-black text-2xl font-bold shadow-lg"
            style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold" style={{ color: '#f0e6c8' }}>{user?.name}</h2>
            <p className="text-sm mt-0.5" style={{ color: 'rgba(212,160,23,0.55)' }}>{user?.email}</p>
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold mt-1 inline-block capitalize"
              style={{ background: rp.bg, color: rp.color, border: `1px solid ${rp.border}` }}>
              {user?.role}
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 text-sm" style={{ borderTop: '1px solid rgba(212,160,23,0.12)' }}>
          <div>
            <p className="section-label mb-1">User ID</p>
            <p className="font-mono mt-1" style={{ color: 'rgba(212,160,23,0.6)' }}>{user?.uuid?.slice(0, 8)}...</p>
          </div>
          <div>
            <p className="section-label mb-1">Role</p>
            <p className="font-semibold mt-1 capitalize" style={{ color: '#f0e6c8' }}>{user?.role}</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#f0e6c8' }}>
          <Lock size={15} style={{ color: '#d4a017' }} /> Change Password
        </h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { label: 'Current Password', key: 'currentPassword' },
            { label: 'New Password', key: 'newPassword' },
            { label: 'Confirm New Password', key: 'confirm' },
          ].map(f => (
            <div key={f.key}>
              <label className="section-label block mb-1.5">{f.label}</label>
              <input type="password" className="input-field"
                value={pwForm[f.key]} onChange={e => setPwForm({ ...pwForm, [f.key]: e.target.value })} required />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" /> : <Save size={14} />}
            {loading ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}

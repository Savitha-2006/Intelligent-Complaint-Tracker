import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="w-full md:w-5/12 flex flex-col justify-center px-8 md:px-14 py-12">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
            <Shield size={18} className="text-black" />
          </div>
          <span className="font-bold text-lg tracking-wide gold-text">ComplaintMS</span>
        </div>

        <h2 className="text-2xl font-bold mb-1" style={{ color: '#f0e6c8' }}>Create Account</h2>
        <p className="text-sm mb-8" style={{ color: 'rgba(212,160,23,0.5)' }}>Join ComplaintMS today</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { key: 'name', type: 'text', placeholder: 'FULL NAME' },
            { key: 'email', type: 'email', placeholder: 'EMAIL ADDRESS' },
          ].map(f => (
            <input key={f.key} type={f.type} className="input-field"
              placeholder={f.placeholder} value={form[f.key]}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              required autoFocus={f.key === 'name'}
              style={{ letterSpacing: '0.05em', fontSize: '0.8rem' }} />
          ))}

          <div className="relative">
            <input type={showPw ? 'text' : 'password'} className="input-field pr-10"
              placeholder="PASSWORD (MIN. 6 CHARS)" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required
              style={{ letterSpacing: '0.05em', fontSize: '0.8rem' }} />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: 'rgba(212,160,23,0.4)' }}>
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          <input type="password" className="input-field" placeholder="CONFIRM PASSWORD"
            value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required
            style={{ letterSpacing: '0.05em', fontSize: '0.8rem' }} />

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-lg font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2 mt-2"
            style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)', color: '#0a0a0a', boxShadow: '0 4px 20px rgba(212,160,23,0.4)' }}>
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" /> : <UserPlus size={15} />}
            {loading ? 'Creating...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <p className="text-center text-xs mt-6" style={{ color: 'rgba(212,160,23,0.4)' }}>
          Already have an account?{' '}
          <Link to="/login" className="text-yellow-500 hover:text-yellow-400 font-semibold transition-colors">Sign in</Link>
        </p>
      </div>

      {/* Right panel */}
      <div className="hidden md:flex flex-col justify-center items-start flex-1 px-16 relative overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="absolute top-0 bottom-0 w-px"
            style={{ left: `${15 + i * 18}%`, background: `linear-gradient(to bottom, transparent, rgba(212,160,23,${0.04 + i * 0.02}), transparent)` }} />
        ))}
        <h1 className="text-6xl font-black mb-4 leading-tight gold-text">Get<br />Started.</h1>
        <p className="text-base max-w-xs leading-relaxed" style={{ color: 'rgba(212,160,23,0.6)' }}>
          Create your account and start submitting and tracking complaints with ease.
        </p>
        <p className="mt-10 text-xs uppercase tracking-widest" style={{ color: 'rgba(212,160,23,0.35)' }}>
          Already a member?{' '}
          <Link to="/login" className="text-yellow-500 hover:text-yellow-400 transition-colors">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin') navigate('/management/raise-complaint');
      else if (data.user.role === 'staff') navigate('/management');
      else navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { email: 'admin@cms.com', password: 'admin123' },
      staff: { email: 'staff@cms.com', password: 'staff123' },
    };
    setForm(creds[role]);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="w-full md:w-5/12 flex flex-col justify-center px-8 md:px-14 py-12 relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
            <Shield size={18} className="text-black" />
          </div>
          <span className="font-bold text-lg tracking-wide gold-text">ComplaintMS</span>
        </div>

        {/* Avatar */}
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ border: '2px solid rgba(212,160,23,0.3)' }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ border: '2px solid rgba(212,160,23,0.5)' }}>
              <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" stroke="#d4a017" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(212,160,23,0.4)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
            <input type="email" className="input-field pl-9 uppercase tracking-widest text-xs"
              placeholder="USERNAME / EMAIL" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required autoFocus />
          </div>

          {/* Password */}
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'rgba(212,160,23,0.4)' }}>
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <input type={showPw ? 'text' : 'password'} className="input-field pl-9 pr-10"
              placeholder="••••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
              style={{ color: 'rgba(212,160,23,0.4)' }}>
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Login button */}
          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-lg font-bold text-sm tracking-widest uppercase transition-all flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)', color: '#0a0a0a', boxShadow: '0 4px 20px rgba(212,160,23,0.4)' }}>
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" /> : <LogIn size={15} />}
            {loading ? 'Signing in...' : 'LOGIN'}
          </button>

          {/* Remember / Forgot */}
          <div className="flex items-center justify-between text-xs" style={{ color: 'rgba(212,160,23,0.5)' }}>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-3 h-3" style={{ accentColor: '#d4a017' }} />
              Remember me
            </label>
            <span className="hover:text-yellow-400 cursor-pointer transition-colors">Forgot your password?</span>
          </div>
        </form>

        {/* Demo accounts */}
        <div className="mt-6 pt-5" style={{ borderTop: '1px solid rgba(212,160,23,0.15)' }}>
          <p className="text-xs text-center mb-3 uppercase tracking-wider" style={{ color: 'rgba(212,160,23,0.4)' }}>Demo accounts</p>
          <div className="flex gap-2">
            <button onClick={() => fillDemo('admin')}
              className="flex-1 text-xs py-2 px-3 rounded-lg font-semibold transition-all"
              style={{ background: 'rgba(212,160,23,0.12)', color: '#d4a017', border: '1px solid rgba(212,160,23,0.25)' }}>
              Admin
            </button>
            <button onClick={() => fillDemo('staff')}
              className="flex-1 text-xs py-2 px-3 rounded-lg font-semibold transition-all"
              style={{ background: 'rgba(245,217,122,0.1)', color: '#f5d97a', border: '1px solid rgba(245,217,122,0.25)' }}>
              Staff
            </button>
          </div>
        </div>

        <p className="text-center text-xs mt-5" style={{ color: 'rgba(212,160,23,0.4)' }}>
          Not a member?{' '}
          <Link to="/register" className="text-yellow-500 hover:text-yellow-400 font-semibold transition-colors">Sign up now</Link>
        </p>
      </div>

      {/* Right panel */}
      <div className="hidden md:flex flex-col justify-center items-start flex-1 px-16 relative overflow-hidden">
        {/* Decorative lines */}
        {[...Array(5)].map((_, i) => (
          <div key={i} className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${15 + i * 18}%`,
              background: `linear-gradient(to bottom, transparent, rgba(212,160,23,${0.04 + i * 0.02}), transparent)`,
            }} />
        ))}

        <h1 className="text-6xl font-black mb-4 leading-tight gold-text">Welcome.</h1>
        <p className="text-base max-w-xs leading-relaxed" style={{ color: 'rgba(212,160,23,0.6)' }}>
          Manage and track complaints efficiently. Sign in to access your dashboard and stay on top of every issue.
        </p>

        <p className="mt-10 text-xs uppercase tracking-widest" style={{ color: 'rgba(212,160,23,0.35)' }}>
          Not a member?{' '}
          <Link to="/register" className="text-yellow-500 hover:text-yellow-400 transition-colors">Sign up now</Link>
        </p>
      </div>
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, User, ChevronDown, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatDistanceToNow } from 'date-fns';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const notifsRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (notifsRef.current && !notifsRef.current.contains(e.target)) setShowNotifs(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLink = "text-sm font-medium transition-colors hover:text-yellow-400"
    + " text-stone-400";

  const dropdownStyle = {
    background: '#111111',
    border: '1px solid rgba(212,160,23,0.2)',
    boxShadow: '0 16px 48px rgba(0,0,0,0.7)',
  };

  return (
    <nav className="sticky top-0 z-50" style={{ background: 'rgba(10,10,10,0.92)', backdropFilter: 'blur(18px)', borderBottom: '1px solid rgba(212,160,23,0.15)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
              <Shield size={17} className="text-black" />
            </div>
            <span className="font-bold text-base tracking-wide gold-text">ComplaintMS</span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-7">
            {user?.role === 'user' && (
              <>
                <Link to="/dashboard" className={navLink}>My Complaints</Link>
                <Link to="/submit" className={navLink}>Submit Complaint</Link>
              </>
            )}
            {user?.role === 'admin' && (
              <Link to="/management/raise-complaint" className={navLink}>Raise Complaint</Link>
            )}
            {user?.role === 'staff' && (
              <>
                <Link to="/management" className={navLink}>Dashboard</Link>
                <Link to="/management/complaints" className={navLink}>All Complaints</Link>
                <Link to="/management/analytics" className={navLink}>Analytics</Link>
              </>
            )}
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">

            {/* Notifications */}
            <div className="relative" ref={notifsRef}>
              <button onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-lg transition-colors text-stone-400 hover:text-yellow-400"
                aria-label="Notifications">
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 text-black text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold"
                    style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)', fontSize: '0.6rem' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl overflow-hidden z-50" style={dropdownStyle}>
                  <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(212,160,23,0.12)' }}>
                    <h3 className="font-semibold text-sm" style={{ color: '#f0e6c8' }}>Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs font-semibold text-yellow-500 hover:text-yellow-400">Mark all read</button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-stone-500">No notifications yet</div>
                    ) : (
                      notifications.slice(0, 10).map(n => (
                        <div key={n.id} onClick={() => markAsRead(n.id)}
                          className="px-4 py-3 cursor-pointer transition-colors hover:bg-white/5"
                          style={{ borderBottom: '1px solid rgba(212,160,23,0.07)', background: !n.is_read ? 'rgba(212,160,23,0.06)' : 'transparent' }}>
                          <p className={`text-sm ${!n.is_read ? 'font-semibold text-yellow-100' : 'text-stone-400'}`}>{n.message}</p>
                          <p className="text-xs text-stone-600 mt-1">{formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-colors hover:bg-white/5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-black text-xs font-bold"
                  style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-semibold leading-none" style={{ color: '#f0e6c8' }}>{user?.name}</p>
                  <span className="text-xs font-semibold mt-0.5 inline-block capitalize" style={{ color: '#d4a017' }}>{user?.role}</span>
                </div>
                <ChevronDown size={13} className="text-stone-500 hidden md:block" />
              </button>

              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl overflow-hidden z-50" style={dropdownStyle}>
                  <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(212,160,23,0.12)' }}>
                    <p className="text-sm font-semibold" style={{ color: '#f0e6c8' }}>{user?.name}</p>
                    <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                  </div>
                  <Link to="/profile" onClick={() => setShowProfile(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-400 hover:text-yellow-400 hover:bg-white/5 transition-colors">
                    <User size={14} /> Profile
                  </Link>
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

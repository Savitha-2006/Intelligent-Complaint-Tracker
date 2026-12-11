import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, CheckCircle, Loader, TrendingUp, FileText, Zap } from 'lucide-react';
import api from '../../api/axios';
import { getSocket } from '../../api/socket';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import { formatDistanceToNow } from 'date-fns';

const G = 'rgba(212,160,23,';

export default function ManagementDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveAlert, setLiveAlert] = useState(null);

  const fetchData = async () => {
    try {
      const [analyticsRes, complaintsRes] = await Promise.all([
        api.get('/analytics/summary'),
        api.get('/complaints', { params: { limit: 5, sort: 'created_at', order: 'DESC' } }),
      ]);
      setAnalytics(analyticsRes.data);
      setRecentComplaints(complaintsRes.data.complaints);
    } catch {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('new_complaint', (complaint) => {
      setRecentComplaints(prev => [complaint, ...prev.slice(0, 4)]);
      setLiveAlert(complaint);
      fetchData();
      setTimeout(() => setLiveAlert(null), 5000);
    });
    socket.on('complaint_updated', () => fetchData());
    return () => { socket.off('new_complaint'); socket.off('complaint_updated'); };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  const { summary, byCategory, byPriority, avgResolutionHours } = analytics || {};

  const priorityBarColors = {
    Low: '#a8a29e', Medium: '#d4a017', High: '#fb923c', Critical: '#f87171',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 fade-in">

      {/* Live alert */}
      {liveAlert && (
        <div className="mb-5 p-4 rounded-xl flex items-center gap-3 animate-pulse"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <Zap size={17} className="text-emerald-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-300">New complaint received!</p>
            <p className="text-sm text-emerald-300/70">{liveAlert.title}</p>
          </div>
          <Link to={`/complaints/${liveAlert.complaint_id}`}
            className="ml-auto text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors">
            View →
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gold-text-static">Management Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: `${G}0.5)` }}>Overview of all complaints and system status</p>
        </div>
        <Link to="/management/complaints" className="btn-primary">
          <FileText size={15} /> View All Complaints
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total',       value: summary?.total || 0,      color: '#f0e6c8', icon: <FileText size={17} style={{ color: `${G}0.5)` }} /> },
          { label: 'Pending',     value: summary?.pending || 0,    color: '#d4a017', icon: <Clock size={17} style={{ color: `${G}0.6)` }} /> },
          { label: 'In Progress', value: summary?.inProgress || 0, color: '#f5d97a', icon: <Loader size={17} style={{ color: 'rgba(245,217,122,0.6)' }} /> },
          { label: 'Resolved',    value: summary?.resolved || 0,   color: '#34d399', icon: <CheckCircle size={17} className="text-emerald-400/60" /> },
        ].map(s => (
          <div key={s.label} className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="section-label">{s.label}</p>
              {s.icon}
            </div>
            <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Urgent alert */}
      {summary?.urgent > 0 && (
        <div className="mb-6 p-4 rounded-xl flex items-center gap-3"
          style={{ background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.3)' }}>
          <AlertTriangle size={19} className="text-rose-400 flex-shrink-0" />
          <div>
            <p className="font-semibold text-rose-300">
              {summary.urgent} High/Critical complaint{summary.urgent > 1 ? 's' : ''} need attention
            </p>
            <p className="text-sm text-rose-300/60">These complaints are unresolved and require immediate action.</p>
          </div>
          <Link to="/management/complaints?priority=Critical" className="ml-auto btn-danger text-sm py-1.5">
            View Now
          </Link>
        </div>
      )}

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>By Category</h2>
          <div className="space-y-3">
            {byCategory?.map(({ category, count }) => (
              <div key={category} className="flex items-center gap-3">
                <span className="text-xs w-20 flex-shrink-0" style={{ color: `${G}0.6)` }}>{category}</span>
                <div className="flex-1 rounded-full h-1.5" style={{ background: `${G}0.1)` }}>
                  <div className="h-1.5 rounded-full transition-all"
                    style={{
                      width: `${summary?.total ? (count / summary.total) * 100 : 0}%`,
                      background: 'linear-gradient(90deg, #d4a017, #f5d97a)',
                    }} />
                </div>
                <span className="text-xs font-semibold w-6 text-right" style={{ color: '#f0e6c8' }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>By Priority</h2>
          <div className="space-y-3">
            {byPriority?.map(({ priority, count }) => (
              <div key={priority} className="flex items-center gap-3">
                <span className="text-xs w-20 flex-shrink-0" style={{ color: `${G}0.6)` }}>{priority}</span>
                <div className="flex-1 rounded-full h-1.5" style={{ background: `${G}0.1)` }}>
                  <div className="h-1.5 rounded-full transition-all"
                    style={{
                      width: `${summary?.total ? (count / summary.total) * 100 : 0}%`,
                      background: priorityBarColors[priority],
                    }} />
                </div>
                <span className="text-xs font-semibold w-6 text-right" style={{ color: '#f0e6c8' }}>{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Avg resolution */}
      {avgResolutionHours !== null && (
        <div className="card mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ background: `${G}0.12)`, border: `1px solid ${G}0.25)` }}>
              <TrendingUp size={18} style={{ color: '#d4a017' }} />
            </div>
            <div>
              <p className="section-label">Average Resolution Time</p>
              <p className="text-xl font-bold mt-0.5" style={{ color: '#f0e6c8' }}>
                {avgResolutionHours < 24
                  ? `${avgResolutionHours}h`
                  : `${(avgResolutionHours / 24).toFixed(1)} days`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent complaints */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold" style={{ color: '#f0e6c8' }}>Recent Complaints</h2>
          <Link to="/management/complaints"
            className="text-sm font-semibold transition-colors hover:text-yellow-400"
            style={{ color: '#d4a017' }}>
            View all →
          </Link>
        </div>
        <div className="space-y-2">
          {recentComplaints.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: `${G}0.35)` }}>No complaints yet</p>
          ) : (
            recentComplaints.map(c => (
              <Link key={c.complaint_id} to={`/complaints/${c.complaint_id}`}
                className="flex items-center gap-3 p-3 rounded-xl transition-all hover:-translate-y-0.5 group"
                style={{
                  background: ['High','Critical'].includes(c.priority)
                    ? 'rgba(244,63,94,0.06)'
                    : `${G}0.04)`,
                  border: `1px solid ${['High','Critical'].includes(c.priority)
                    ? 'rgba(244,63,94,0.2)'
                    : `${G}0.12)`}`,
                }}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-mono" style={{ color: `${G}0.4)` }}>{c.complaint_id}</span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                  </div>
                  <p className="text-sm font-semibold truncate group-hover:text-yellow-400 transition-colors"
                    style={{ color: '#f0e6c8' }}>
                    {c.title}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: `${G}0.4)` }}>
                    {c.user_name} • {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

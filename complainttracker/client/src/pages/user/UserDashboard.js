import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FileText } from 'lucide-react';
import api from '../../api/axios';
import { getSocket } from '../../api/socket';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import { formatDistanceToNow } from 'date-fns';

const G = 'rgba(212,160,23,';

export default function UserDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', category: '', search: '' });

  const fetchComplaints = async () => {
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints);
    } catch { toast.error('Failed to load complaints'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchComplaints(); }, [filters]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('complaint_updated', (u) =>
      setComplaints(prev => prev.map(c => c.complaint_id === u.complaint_id ? u : c))
    );
    return () => socket.off('complaint_updated');
  }, []);

  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'Pending').length,
    inProgress: complaints.filter(c => c.status === 'In Progress').length,
    resolved: complaints.filter(c => c.status === 'Resolved').length,
  };

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading your complaints..." /></div>;

  const statCards = [
    { label: 'Total',       value: stats.total,      color: '#f0e6c8' },
    { label: 'Pending',     value: stats.pending,    color: '#d4a017' },
    { label: 'In Progress', value: stats.inProgress, color: '#f5d97a' },
    { label: 'Resolved',    value: stats.resolved,   color: '#34d399' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gold-text">My Complaints</h1>
          <p className="text-sm mt-1" style={{ color: `${G}0.5)` }}>Track and manage your submitted complaints</p>
        </div>
        <Link to="/submit" className="btn-primary flex items-center gap-2"><Plus size={15} /> New Complaint</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map(s => (
          <div key={s.label} className="card">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: `${G}0.5)` }}>{s.label}</p>
            <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: `${G}0.4)` }} />
            <input type="text" placeholder="Search complaints..." className="input-field pl-9"
              value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <select className="input-field md:w-40" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            <option>Pending</option><option>In Progress</option><option>Resolved</option>
          </select>
          <select className="input-field md:w-40" value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            <option>Technical</option><option>Service</option><option>Billing</option><option>Other</option>
          </select>
        </div>
      </div>

      {/* List */}
      {complaints.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={44} className="mx-auto mb-3" style={{ color: `${G}0.2)` }} />
          <h3 className="text-base font-semibold mb-1" style={{ color: '#f0e6c8' }}>No complaints found</h3>
          <p className="text-sm mb-4" style={{ color: `${G}0.45)` }}>
            {filters.search || filters.status || filters.category ? 'Try adjusting your filters' : 'Submit your first complaint to get started'}
          </p>
          {!filters.search && !filters.status && !filters.category && (
            <Link to="/submit" className="btn-primary inline-flex items-center gap-2"><Plus size={15} /> Submit Complaint</Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {complaints.map(c => (
            <Link key={c.complaint_id} to={`/complaints/${c.complaint_id}`}
              className="card block transition-all hover:-translate-y-0.5"
              style={{ borderColor: ['High','Critical'].includes(c.priority) ? 'rgba(185,28,28,0.4)' : `${G}0.15)` }}>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-mono" style={{ color: `${G}0.4)` }}>{c.complaint_id}</span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    {c.auto_prioritized === 1 && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ background: `${G}0.15)`, color: '#d4a017', border: `1px solid ${G}0.3)` }}>Auto</span>
                    )}
                  </div>
                  <h3 className="font-semibold truncate mb-1" style={{ color: '#f0e6c8' }}>{c.title}</h3>
                  <p className="text-sm line-clamp-2" style={{ color: `${G}0.5)` }}>{c.description}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs" style={{ color: `${G}0.4)` }}>
                    <span className="px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.05)' }}>{c.category}</span>
                    <span>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                    {c.assigned_name && <span>Assigned: {c.assigned_name}</span>}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

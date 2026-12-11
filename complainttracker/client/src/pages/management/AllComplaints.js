import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, RefreshCw, AlertTriangle, PlusCircle, Shield } from 'lucide-react';
import api from '../../api/axios';
import { getSocket } from '../../api/socket';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import { formatDistanceToNow } from 'date-fns';

const G = 'rgba(212,160,23,';

export default function AllComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({
    status: '', category: '', priority: '', search: '', sort: 'created_at', order: 'DESC',
  });

  const fetchComplaints = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchComplaints(1); }, [fetchComplaints]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('new_complaint', () => fetchComplaints(1));
    socket.on('complaint_updated', (updated) => {
      setComplaints(prev => prev.map(c =>
        c.complaint_id === updated.complaint_id ? { ...c, ...updated } : c
      ));
    });
    return () => { socket.off('new_complaint'); socket.off('complaint_updated'); };
  }, [fetchComplaints]);

  const thStyle = {
    textAlign: 'left',
    fontSize: '0.68rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    padding: '0.75rem 1rem',
    color: `${G}0.5)`,
    whiteSpace: 'nowrap',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gold-text-static">All Complaints</h1>
          <p className="text-sm mt-1" style={{ color: `${G}0.5)` }}>{pagination.total} total complaints</p>
        </div>
        <div className="flex gap-2">
          <Link to="/management/raise-complaint" className="btn-primary">
            <PlusCircle size={14} /> Raise Complaint
          </Link>
          <button onClick={() => fetchComplaints(1)} className="btn-secondary">
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <div className="md:col-span-2 relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: `${G}0.4)` }} />
            <input type="text" placeholder="Search by title, ID..." className="input-field pl-9"
              value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <select className="input-field" value={filters.status}
            onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select className="input-field" value={filters.category}
            onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All Categories</option>
            <option value="Technical">Technical</option>
            <option value="Service">Service</option>
            <option value="Billing">Billing</option>
            <option value="Other">Other</option>
          </select>
          <select className="input-field" value={filters.priority}
            onChange={e => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <LoadingSpinner size="lg" text="Loading complaints..." />
        </div>
      ) : complaints.length === 0 ? (
        <div className="card text-center py-12">
          <Filter size={44} className="mx-auto mb-3" style={{ color: `${G}0.2)` }} />
          <p style={{ color: `${G}0.5)` }}>No complaints match your filters</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: `1px solid ${G}0.12)`, background: `${G}0.04)` }}>
                  {['ID', 'Title', 'User', 'Category', 'Priority', 'Status', 'Assigned', 'Created'].map(h => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c.complaint_id}
                    className="transition-colors hover:bg-white/[0.02]"
                    style={{
                      borderBottom: `1px solid ${G}0.07)`,
                      borderLeft: c.priority === 'Critical'
                        ? '3px solid #f43f5e'
                        : c.priority === 'High'
                          ? '3px solid #fb923c'
                          : `3px solid transparent`,
                      background: c.priority === 'Critical'
                        ? 'rgba(244,63,94,0.03)'
                        : c.priority === 'High'
                          ? 'rgba(251,146,60,0.03)'
                          : 'transparent',
                    }}>
                    <td className="px-4 py-3">
                      <Link to={`/complaints/${c.complaint_id}`}
                        className="text-xs font-mono font-semibold hover:text-yellow-400 transition-colors"
                        style={{ color: '#d4a017' }}>
                        {c.complaint_id}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {['High','Critical'].includes(c.priority) && (
                          <AlertTriangle size={11} className="text-rose-400 flex-shrink-0" />
                        )}
                        {c.raised_by_admin && (
                          <Shield size={11} className="flex-shrink-0" style={{ color: '#d4a017' }} title="Internal" />
                        )}
                        <Link to={`/complaints/${c.complaint_id}`}
                          className="text-sm font-medium max-w-xs truncate block transition-colors hover:text-yellow-400"
                          style={{ color: '#f0e6c8' }}>
                          {c.title}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: `${G}0.6)` }}>{c.user_name}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs px-2 py-0.5 rounded font-medium"
                        style={{ background: `${G}0.1)`, color: `${G}0.7)`, border: `1px solid ${G}0.2)` }}>
                        {c.category}
                      </span>
                    </td>
                    <td className="px-4 py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 text-sm" style={{ color: `${G}0.5)` }}>{c.assigned_name || '—'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: `${G}0.4)` }}>
                      {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-4 py-3"
              style={{ borderTop: `1px solid ${G}0.12)` }}>
              <p className="text-sm" style={{ color: `${G}0.5)` }}>
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </p>
              <div className="flex gap-2">
                <button onClick={() => fetchComplaints(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-30">
                  Previous
                </button>
                <button onClick={() => fetchComplaints(pagination.page + 1)}
                  disabled={pagination.page === pagination.pages}
                  className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-30">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

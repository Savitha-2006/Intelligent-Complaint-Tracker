import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserCheck, MessageSquare, Send, Paperclip, User, Clock, Shield } from 'lucide-react';
import api from '../../api/axios';
import { getSocket } from '../../api/socket';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import { format } from 'date-fns';

const G = 'rgba(212,160,23,';

export default function ComplaintManage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const fetchComplaint = async () => {
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setComplaint(data.complaint);
    } catch {
      toast.error('Failed to load complaint');
      navigate('/management/complaints');
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    if (user?.role !== 'admin') return;
    try {
      const { data } = await api.get('/users/staff');
      setStaff(data.staff);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchComplaint(); fetchStaff(); }, [id]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('complaint_updated', (updated) => {
      if (updated.complaint_id === id) setComplaint(updated);
    });
    return () => socket.off('complaint_updated');
  }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await api.patch(`/complaints/${id}/status`, { status });
      toast.success(`Status updated to ${status}`);
      fetchComplaint();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const updatePriority = async (priority) => {
    try {
      await api.patch(`/complaints/${id}/priority`, { priority });
      toast.success(`Priority updated to ${priority}`);
      fetchComplaint();
    } catch { toast.error('Failed to update priority'); }
  };

  const assignComplaint = async (assignedTo) => {
    try {
      await api.patch(`/complaints/${id}/assign`, { assigned_to: assignedTo ? parseInt(assignedTo) : null });
      toast.success(assignedTo ? 'Complaint assigned' : 'Assignment removed');
      fetchComplaint();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to assign complaint');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/complaints/${id}/comments`, { comment });
      setComment('');
      toast.success('Comment added');
      fetchComplaint();
    } catch { toast.error('Failed to add comment'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <LoadingSpinner size="lg" text="Loading complaint..." />
    </div>
  );
  if (!complaint) return null;

  const statusFlow = ['Pending', 'Verified', 'In Progress', 'Resolved'];
  const currentIdx = statusFlow.indexOf(complaint.status);
  const divider = { borderTop: `1px solid ${G}0.12)` };

  const priorityBtnStyle = (p) => {
    const map = {
      Low:      { bg: 'rgba(148,163,184,0.12)', color: '#a8a29e', ring: 'rgba(148,163,184,0.45)' },
      Medium:   { bg: `${G}0.12)`,              color: '#d4a017', ring: `${G}0.45)` },
      High:     { bg: 'rgba(251,146,60,0.12)',  color: '#fb923c', ring: 'rgba(251,146,60,0.45)' },
      Critical: { bg: 'rgba(244,63,94,0.12)',   color: '#f43f5e', ring: 'rgba(244,63,94,0.45)' },
    };
    const s = map[p];
    const active = complaint.priority === p;
    return {
      background: s.bg,
      color: s.color,
      border: `1px solid ${active ? s.ring : `${G}0.12)`}`,
      boxShadow: active ? `0 0 0 2px ${s.ring}` : 'none',
    };
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 fade-in">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 transition-all text-sm font-medium group"
        style={{ color: `${G}0.5)` }}>
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        <span className="group-hover:text-yellow-400 transition-colors">Back to complaints</span>
      </button>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Main */}
        <div className="md:col-span-2 space-y-5">

          {/* Header card */}
          <div className="card">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="text-xs font-mono px-2 py-0.5 rounded"
                    style={{ background: `${G}0.08)`, color: `${G}0.5)`, border: `1px solid ${G}0.15)` }}>
                    {complaint.complaint_id}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                  {complaint.auto_prioritized === 1 && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: `${G}0.15)`, color: '#d4a017', border: `1px solid ${G}0.3)` }}>
                      ⚡ Auto
                    </span>
                  )}
                  {complaint.raised_by_admin === 1 && (
                    <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: `${G}0.12)`, color: '#d4a017', border: `1px solid ${G}0.25)` }}>
                      <Shield size={9} /> Internal
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-bold" style={{ color: '#f0e6c8' }}>{complaint.title}</h1>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-4 text-sm" style={divider}>
              {[
                { label: 'Submitted by', value: complaint.user_name },
                { label: 'Email',        value: complaint.user_email },
                { label: 'Category',     value: complaint.category },
                { label: 'Created',      value: format(new Date(complaint.created_at), 'MMM d, yyyy h:mm a') },
              ].map(f => (
                <div key={f.label}>
                  <p className="section-label mb-1">{f.label}</p>
                  <p className="font-semibold" style={{ color: '#f0e6c8' }}>{f.value}</p>
                </div>
              ))}
              {complaint.resolved_at && (
                <div>
                  <p className="section-label mb-1">Resolved</p>
                  <p className="font-semibold text-emerald-400">
                    {format(new Date(complaint.resolved_at), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <h2 className="section-label mb-3">Description</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: `${G}0.75)` }}>
              {complaint.description}
            </p>
          </div>

          {/* Attachments */}
          {complaint.attachments?.length > 0 && (
            <div className="card">
              <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
                <Paperclip size={13} style={{ color: '#d4a017' }} /> Attachments
              </h2>
              <div className="space-y-2">
                {complaint.attachments.map(att => (
                  <a key={att.id}
                    href={`http://localhost:5000/uploads/${att.filename}`}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2.5 rounded-lg transition-all group"
                    style={{ background: `${G}0.06)`, border: `1px solid ${G}0.15)` }}>
                    <Paperclip size={12} style={{ color: `${G}0.5)` }} />
                    <span className="text-sm group-hover:text-yellow-400 transition-colors"
                      style={{ color: `${G}0.7)` }}>
                      {att.original_name}
                    </span>
                    <span className="text-xs ml-auto" style={{ color: `${G}0.4)` }}>
                      {(att.size / 1024).toFixed(0)} KB
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Activity Log */}
          <div className="card">
            <h2 className="font-semibold mb-4 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
              <Clock size={13} style={{ color: '#d4a017' }} /> Activity Log
            </h2>
            <div className="space-y-3">
              {complaint.logs?.length > 0 ? complaint.logs.map(log => (
                <div key={log.id} className="flex gap-3 pb-3" style={{ borderBottom: `1px solid ${G}0.08)` }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: `${G}0.15)`, border: `1px solid ${G}0.25)` }}>
                    <User size={12} style={{ color: '#d4a017' }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-semibold" style={{ color: '#f0e6c8' }}>{log.actor_name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded"
                        style={{ background: `${G}0.1)`, color: `${G}0.6)`, border: `1px solid ${G}0.2)` }}>
                        {log.actor_role}
                      </span>
                      <span className="text-xs" style={{ color: `${G}0.35)` }}>
                        {format(new Date(log.created_at), 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="text-sm" style={{ color: `${G}0.6)` }}>
                      <strong className="capitalize" style={{ color: `${G}0.8)` }}>
                        {log.action.replace('_', ' ')}
                      </strong>
                      {log.old_value && log.new_value && (
                        <span style={{ color: `${G}0.45)` }}>: {log.old_value} → {log.new_value}</span>
                      )}
                    </p>
                    {log.comment && (
                      <p className="text-sm mt-1 p-2 rounded-lg"
                        style={{ background: `${G}0.06)`, color: `${G}0.75)`, border: `1px solid ${G}0.12)` }}>
                        {log.comment}
                      </p>
                    )}
                  </div>
                </div>
              )) : (
                <p className="text-sm text-center py-4" style={{ color: `${G}0.3)` }}>No activity yet</p>
              )}
            </div>
          </div>

          {/* Comment */}
          <div className="card">
            <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
              <MessageSquare size={13} style={{ color: '#d4a017' }} /> Add Comment / Resolution
            </h2>
            <form onSubmit={handleComment} className="space-y-3">
              <textarea className="input-field resize-none" rows={3}
                placeholder="Add a comment, resolution notes, or update..."
                value={comment} onChange={e => setComment(e.target.value)} disabled={submitting} />
              <button type="submit" disabled={submitting || !comment.trim()} className="btn-primary">
                {submitting
                  ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
                  : <Send size={13} />}
                {submitting ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">

          {/* Status */}
          <div className="card">
            <h3 className="section-label mb-3">Update Status</h3>
            <div className="space-y-2">
              {statusFlow.map((s, i) => {
                // Only admin can set "Verified" status
                const isVerified = s === 'Verified';
                const canUpdate = isVerified ? user?.role === 'admin' : true;
                const isDisabled = updating || complaint.status === s || i < currentIdx || !canUpdate;
                
                return (
                  <button key={s} onClick={() => updateStatus(s)}
                    disabled={isDisabled}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2"
                    style={{
                      background: complaint.status === s
                        ? `${G}0.15)`
                        : i < currentIdx ? `${G}0.04)` : `${G}0.07)`,
                      color: complaint.status === s
                        ? '#f0e6c8'
                        : i < currentIdx ? `${G}0.3)` : `${G}0.7)`,
                      border: `1px solid ${complaint.status === s ? `${G}0.4)` : `${G}0.12)`}`,
                      boxShadow: complaint.status === s ? `0 0 12px ${G}0.15)` : 'none',
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                      opacity: !canUpdate && user?.role !== 'admin' ? 0.5 : 1,
                    }}>
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{
                        background: complaint.status === s ? `${G}0.3)` : `${G}0.08)`,
                        color: complaint.status === s ? '#f0e6c8' : `${G}0.4)`,
                      }}>
                      {i + 1}
                    </span>
                    {s}
                    {isVerified && user?.role !== 'admin' && (
                      <span className="ml-auto text-xs" style={{ color: `${G}0.4)` }}>
                        (Admin only)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority */}
          <div className="card">
            <h3 className="section-label mb-3">Priority</h3>
            <div className="grid grid-cols-2 gap-2">
              {['Low', 'Medium', 'High', 'Critical'].map(p => (
                <button key={p} onClick={() => updatePriority(p)}
                  className="px-2 py-2 rounded-lg text-xs font-semibold transition-all"
                  style={priorityBtnStyle(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Assign */}
          {user?.role === 'admin' && (
            <div className="card">
              <h3 className="section-label mb-3 flex items-center gap-2">
                <UserCheck size={13} style={{ color: '#d4a017' }} /> Assign To
              </h3>
              <select className="input-field" value={complaint.assigned_to || ''}
                onChange={e => assignComplaint(e.target.value)}>
                <option value="">Unassigned</option>
                {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
              </select>
              {complaint.assigned_name && (
                <p className="text-xs mt-2" style={{ color: `${G}0.4)` }}>
                  Currently: {complaint.assigned_name}
                </p>
              )}
            </div>
          )}

          {/* Details */}
          <div className="card">
            <h3 className="section-label mb-3">Details</h3>
            <div className="space-y-2.5 text-sm">
              {[
                { label: 'Category',       value: complaint.category },
                { label: 'Auto-prioritized', value: complaint.auto_prioritized ? 'Yes' : 'No',
                  color: complaint.auto_prioritized ? '#d4a017' : `${G}0.3)` },
                { label: 'Source',         value: complaint.raised_by_admin ? 'Internal' : 'User',
                  color: complaint.raised_by_admin ? '#d4a017' : `${G}0.5)` },
              ].map(f => (
                <div key={f.label} className="flex justify-between items-center">
                  <span style={{ color: `${G}0.5)` }}>{f.label}</span>
                  <span className="font-semibold" style={{ color: f.color || '#f0e6c8' }}>{f.value}</span>
                </div>
              ))}
              <div className="flex justify-between items-center">
                <span style={{ color: `${G}0.5)` }}>Priority</span>
                <PriorityBadge priority={complaint.priority} />
              </div>
              <div className="flex justify-between items-center">
                <span style={{ color: `${G}0.5)` }}>Status</span>
                <StatusBadge status={complaint.status} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

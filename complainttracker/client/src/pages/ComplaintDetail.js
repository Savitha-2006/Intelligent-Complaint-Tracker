import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Paperclip, MessageSquare, Send, User, Clock } from 'lucide-react';
import api from '../api/axios';
import { getSocket } from '../api/socket';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import { format } from 'date-fns';

const G = 'rgba(212,160,23,';

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComplaint = async () => {
    try {
      const { data } = await api.get(`/complaints/${id}`);
      setComplaint(data.complaint);
    } catch {
      toast.error('Failed to load complaint');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaint(); }, [id]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on('complaint_updated', (updated) => {
      if (updated.complaint_id === id) setComplaint(updated);
    });
    return () => socket.off('complaint_updated');
  }, [id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/complaints/${id}/comments`, { comment });
      setComment('');
      toast.success('Comment added');
      fetchComplaint();
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <LoadingSpinner size="lg" text="Loading complaint..." />
    </div>
  );
  if (!complaint) return null;

  const divider = { borderTop: `1px solid ${G}0.12)` };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 fade-in">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 transition-all text-sm font-medium group"
        style={{ color: `${G}0.5)` }}>
        <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" />
        <span className="group-hover:text-yellow-400 transition-colors">Back</span>
      </button>

      {/* Header */}
      <div className="card mb-5">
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
                  ⚡ Auto-prioritized
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold" style={{ color: '#f0e6c8' }}>{complaint.title}</h1>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4" style={divider}>
          {[
            { label: 'Category',     value: complaint.category },
            { label: 'Submitted by', value: complaint.user_name },
            { label: 'Created',      value: format(new Date(complaint.created_at), 'MMM d, yyyy') },
            { label: 'Assigned to',  value: complaint.assigned_name || 'Unassigned' },
          ].map(f => (
            <div key={f.label}>
              <p className="section-label mb-1">{f.label}</p>
              <p className="text-sm font-semibold" style={{ color: '#f0e6c8' }}>{f.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="card mb-5">
        <h2 className="section-label mb-3">Description</h2>
        <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: `${G}0.75)` }}>
          {complaint.description}
        </p>
      </div>

      {/* Attachments */}
      {complaint.attachments?.length > 0 && (
        <div className="card mb-5">
          <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
            <Paperclip size={14} style={{ color: '#d4a017' }} />
            Attachments ({complaint.attachments.length})
          </h2>
          <div className="space-y-2">
            {complaint.attachments.map(att => (
              <a key={att.id}
                href={`http://localhost:5000/uploads/${att.filename}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-lg transition-all group"
                style={{ background: `${G}0.06)`, border: `1px solid ${G}0.15)` }}>
                <Paperclip size={13} style={{ color: `${G}0.5)` }} />
                <span className="text-sm group-hover:text-yellow-400 transition-colors" style={{ color: `${G}0.7)` }}>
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
      <div className="card mb-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
          <Clock size={14} style={{ color: '#d4a017' }} /> Activity Log
        </h2>
        <div className="space-y-3">
          {complaint.logs?.length > 0 ? complaint.logs.map(log => (
            <div key={log.id} className="flex gap-3 pb-3" style={{ borderBottom: `1px solid ${G}0.08)` }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: `${G}0.15)`, border: `1px solid ${G}0.25)` }}>
                <User size={13} style={{ color: '#d4a017' }} />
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
                  <p className="text-sm mt-1 p-2 rounded-lg" style={{ background: `${G}0.06)`, color: `${G}0.75)`, border: `1px solid ${G}0.12)` }}>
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

      {/* Add Comment */}
      <div className="card">
        <h2 className="font-semibold mb-3 flex items-center gap-2 text-sm" style={{ color: '#f0e6c8' }}>
          <MessageSquare size={14} style={{ color: '#d4a017' }} /> Add Comment
        </h2>
        <form onSubmit={handleComment} className="space-y-3">
          <textarea className="input-field resize-none" rows={3}
            placeholder="Add a comment or update..."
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
  );
}

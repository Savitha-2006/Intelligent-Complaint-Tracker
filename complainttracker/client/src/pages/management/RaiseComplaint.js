import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, AlertTriangle, Send, Zap, Shield } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['Technical', 'Service', 'Billing', 'Other'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const URGENT_KEYWORDS = ['urgent', 'not working', 'failure', 'broken', 'error', 'crash', 'failed', 'down', 'critical', 'emergency'];

function detectKeywords(text) {
  return URGENT_KEYWORDS.filter(kw => text.toLowerCase().includes(kw));
}

export default function RaiseComplaint() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'Medium' });
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detectedKeywords, setDetectedKeywords] = useState([]);
  const [dragOver, setDragOver] = useState(false);

  const checkKeywords = useCallback((title, desc) => {
    setDetectedKeywords(detectKeywords(`${title} ${desc}`));
  }, []);

  const handleChange = (field, value) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (field === 'title' || field === 'description') checkKeywords(updated.title, updated.description);
  };

  const handleFiles = (newFiles) => {
    const valid = Array.from(newFiles).filter(f => f.size <= 5 * 1024 * 1024);
    if (valid.length < newFiles.length) toast.error('Some files exceed 5MB limit');
    setFiles(prev => [...prev, ...valid].slice(0, 5));
  };

  const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { toast.error('Please select a category'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('category', form.category);
      fd.append('priority', form.priority);
      fd.append('raised_by_admin', 'true');
      files.forEach(f => fd.append('attachments', f));
      const { data } = await api.post('/complaints', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const msg = data.auto_prioritized
        ? `Complaint raised! Auto-prioritized as ${data.complaint.priority} (keyword: "${data.matched_keyword}")`
        : 'Complaint raised successfully!';
      toast.success(msg, { duration: 5000 });
      navigate(`/complaints/${data.complaint.complaint_id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to raise complaint');
    } finally {
      setLoading(false);
    }
  };

  const priorityStyle = {
    Low:      { active: 'rgba(148,163,184,0.2)', color: '#a8a29e', border: 'rgba(148,163,184,0.4)' },
    Medium:   { active: 'rgba(212,160,23,0.2)',  color: '#d4a017', border: 'rgba(212,160,23,0.45)' },
    High:     { active: 'rgba(251,146,60,0.2)',  color: '#fb923c', border: 'rgba(251,146,60,0.45)' },
    Critical: { active: 'rgba(244,63,94,0.2)',   color: '#f43f5e', border: 'rgba(244,63,94,0.45)' },
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 fade-in">
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-3"
          style={{ background: 'rgba(212,160,23,0.15)', color: '#d4a017', border: '1px solid rgba(212,160,23,0.35)' }}>
          <Shield size={11} />
          {user?.role === 'admin' ? 'Admin' : 'Staff'} — Internal Complaint
        </div>
        <h1 className="text-2xl font-bold gold-text-static">Raise a Complaint</h1>
        <p className="text-sm mt-1" style={{ color: 'rgba(212,160,23,0.5)' }}>Raise a complaint on behalf of the organisation. Staff will be able to view and manage it.</p>
      </div>

      {detectedKeywords.length > 0 && (
        <div className="mb-4 p-3 rounded-lg flex items-start gap-2"
          style={{ background: 'rgba(251,146,60,0.1)', border: '1px solid rgba(251,146,60,0.3)' }}>
          <Zap size={15} className="text-orange-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-orange-300">Auto-prioritization detected</p>
            <p className="text-xs text-orange-300/70 mt-0.5">Keywords: <strong>{detectedKeywords.join(', ')}</strong>. Priority may be set to High or Critical.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div>
          <label className="section-label block mb-1.5">Complaint Title <span className="text-rose-400">*</span></label>
          <input type="text" className="input-field" placeholder="Brief summary of the issue"
            value={form.title} onChange={e => handleChange('title', e.target.value)} required maxLength={200} />
          <p className="text-xs mt-1" style={{ color: 'rgba(212,160,23,0.3)' }}>{form.title.length}/200</p>
        </div>

        <div>
          <label className="section-label block mb-1.5">Description <span className="text-rose-400">*</span></label>
          <textarea className="input-field resize-none" rows={5} placeholder="Provide detailed information about the complaint..."
            value={form.description} onChange={e => handleChange('description', e.target.value)} required maxLength={2000} />
          <p className="text-xs mt-1" style={{ color: 'rgba(212,160,23,0.3)' }}>{form.description.length}/2000</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="section-label block mb-1.5">Category <span className="text-rose-400">*</span></label>
            <select className="input-field" value={form.category} onChange={e => handleChange('category', e.target.value)} required>
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="section-label block mb-1.5">
              Priority {detectedKeywords.length > 0 && <span className="text-orange-400 normal-case">(may override)</span>}
            </label>
            <select className="input-field" value={form.priority} onChange={e => handleChange('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {PRIORITIES.map(p => {
            const s = priorityStyle[p];
            const active = form.priority === p;
            return (
              <button key={p} type="button" onClick={() => handleChange('priority', p)}
                className="px-3 py-1 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: active ? s.active : 'rgba(212,160,23,0.05)',
                  color: active ? s.color : 'rgba(212,160,23,0.45)',
                  border: `1px solid ${active ? s.border : 'rgba(212,160,23,0.15)'}`,
                  boxShadow: active ? `0 0 12px ${s.active}` : 'none',
                }}
              >{p}</button>
            );
          })}
        </div>

        <div>
          <label className="section-label block mb-1.5">
            Attachments <span className="font-normal normal-case" style={{ color: 'rgba(212,160,23,0.4)' }}>(optional, max 5 files, 5MB each)</span>
          </label>
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className="rounded-xl p-6 text-center transition-all cursor-pointer"
            style={{
              border: `2px dashed ${dragOver ? 'rgba(212,160,23,0.6)' : 'rgba(212,160,23,0.2)'}`,
              background: dragOver ? 'rgba(212,160,23,0.07)' : 'rgba(212,160,23,0.03)',
            }}
          >
            <Upload size={22} className="mx-auto mb-2" style={{ color: 'rgba(212,160,23,0.35)' }} />
            <p className="text-sm" style={{ color: 'rgba(212,160,23,0.5)' }}>Drag & drop files here, or</p>
            <label className="mt-1 inline-block cursor-pointer text-sm font-semibold transition-colors hover:text-yellow-400" style={{ color: '#d4a017' }}>
              browse files
              <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.txt" className="hidden" onChange={e => handleFiles(e.target.files)} />
            </label>
          </div>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {files.map((f, i) => (
                <li key={i} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ background: 'rgba(212,160,23,0.06)', border: '1px solid rgba(212,160,23,0.15)' }}>
                  <span className="text-sm truncate" style={{ color: 'rgba(212,160,23,0.7)' }}>{f.name}</span>
                  <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                    <span className="text-xs" style={{ color: 'rgba(212,160,23,0.4)' }}>{(f.size / 1024).toFixed(0)} KB</span>
                    <button type="button" onClick={() => removeFile(i)} className="transition-colors hover:text-rose-400" style={{ color: 'rgba(212,160,23,0.4)' }}><X size={13} /></button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {(form.priority === 'High' || form.priority === 'Critical') && (
          <div className="flex items-start gap-2 p-3 rounded-lg" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)' }}>
            <AlertTriangle size={15} className="text-rose-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-rose-300"><strong>{form.priority} priority</strong> — this complaint will be escalated immediately.</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate('/')} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {loading ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Send size={15} />}
            {loading ? 'Raising...' : 'Raise Complaint'}
          </button>
        </div>
      </form>
    </div>
  );
}

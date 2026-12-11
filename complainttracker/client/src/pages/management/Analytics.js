import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { TrendingUp, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const PRIORITY_COLORS = { Low: '#a8a29e', Medium: '#d4a017', High: '#fb923c', Critical: '#f87171' };
const CATEGORY_COLORS = ['#d4a017', '#f5d97a', '#a07810', '#78580c', '#c49010'];

const tooltipStyle = {
  contentStyle: { background: '#111', border: '1px solid rgba(212,160,23,0.25)', borderRadius: '8px', color: '#f0e6c8' },
  labelStyle: { color: '#d4a017' },
  cursor: { fill: 'rgba(212,160,23,0.06)' },
};

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/summary')
      .then(res => setData(res.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner size="lg" text="Loading analytics..." /></div>;
  if (!data) return null;

  const { summary, byCategory, byPriority, avgResolutionHours, last7Days, topAssignees } = data;

  const kpis = [
    { label: 'Total', value: summary.total, color: '#d4a017', icon: <TrendingUp size={19} /> },
    { label: 'Resolved', value: summary.resolved, color: '#34d399', icon: <CheckCircle size={19} /> },
    { label: 'Urgent', value: summary.urgent, color: '#f87171', icon: <AlertTriangle size={19} /> },
    {
      label: 'Avg Resolution',
      value: avgResolutionHours
        ? avgResolutionHours < 24 ? `${avgResolutionHours}h` : `${(avgResolutionHours / 24).toFixed(1)}d`
        : 'N/A',
      color: '#f5d97a',
      icon: <Clock size={19} />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold gold-text">Analytics</h1>
        <p className="text-sm mt-1" style={{ color: 'rgba(212,160,23,0.5)' }}>Complaint trends and performance metrics</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {kpis.map(k => (
          <div key={k.label} className="card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${k.color}18`, color: k.color, border: `1px solid ${k.color}30` }}>
                {k.icon}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider" style={{ color: 'rgba(212,160,23,0.5)' }}>{k.label}</p>
                <p className="text-2xl font-bold mt-0.5" style={{ color: k.color }}>{k.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Last 7 days */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>Complaints — Last 7 Days</h2>
          {last7Days.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={last7Days}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,160,23,0.08)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a8a29e' }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} allowDecimals={false} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="#d4a017" strokeWidth={2} dot={{ r: 4, fill: '#d4a017' }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'rgba(212,160,23,0.35)' }}>No data for last 7 days</div>
          )}
        </div>

        {/* By Category */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>By Category</h2>
          {byCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,160,23,0.08)" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#a8a29e' }} />
                <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} allowDecimals={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {byCategory.map((_, i) => <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'rgba(212,160,23,0.35)' }}>No data</div>
          )}
        </div>

        {/* By Priority Pie */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>By Priority</h2>
          {byPriority.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={byPriority} dataKey="count" nameKey="priority" cx="50%" cy="50%" outerRadius={80}
                  label={({ priority, percent }) => `${priority} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: 'rgba(212,160,23,0.3)' }}>
                  {byPriority.map((entry, i) => (
                    <Cell key={i} fill={PRIORITY_COLORS[entry.priority] || '#a8a29e'} />
                  ))}
                </Pie>
                <Tooltip {...tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'rgba(212,160,23,0.35)' }}>No data</div>
          )}
        </div>

        {/* Status breakdown */}
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[
              { name: 'Pending', count: summary.pending },
              { name: 'In Progress', count: summary.inProgress },
              { name: 'Resolved', count: summary.resolved },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,160,23,0.08)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#a8a29e' }} />
              <YAxis tick={{ fontSize: 11, fill: '#a8a29e' }} allowDecimals={false} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {[{ fill: '#d4a017' }, { fill: '#f5d97a' }, { fill: '#34d399' }].map((e, i) => (
                  <Cell key={i} fill={e.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top assignees */}
      {topAssignees.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-4" style={{ color: '#f0e6c8' }}>Top Assignees</h2>
          <div className="space-y-3">
            {topAssignees.map(({ name, count }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-black font-bold text-sm flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#d4a017,#f5d97a)' }}>
                  {name.charAt(0)}
                </div>
                <span className="text-sm font-medium flex-1" style={{ color: '#f0e6c8' }}>{name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 rounded-full h-1.5" style={{ background: 'rgba(212,160,23,0.1)' }}>
                    <div className="h-1.5 rounded-full" style={{ width: `${(count / topAssignees[0].count) * 100}%`, background: 'linear-gradient(90deg,#d4a017,#f5d97a)' }} />
                  </div>
                  <span className="text-sm font-semibold w-6 text-right" style={{ color: '#d4a017' }}>{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

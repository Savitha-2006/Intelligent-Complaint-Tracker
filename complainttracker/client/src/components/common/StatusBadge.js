import React from 'react';
import { Clock, Loader, CheckCircle, ShieldCheck } from 'lucide-react';

const config = {
  'Pending':     { cls: 'badge-pending',    icon: <Clock size={10} /> },
  'Verified':    { cls: 'badge-verified',   icon: <ShieldCheck size={10} /> },
  'In Progress': { cls: 'badge-inprogress', icon: <Loader size={10} className="animate-spin" /> },
  'Resolved':    { cls: 'badge-resolved',   icon: <CheckCircle size={10} /> },
};

export default function StatusBadge({ status }) {
  const { cls, icon } = config[status] || config['Pending'];
  return (
    <span className={cls}>
      <span className="mr-1">{icon}</span>
      {status}
    </span>
  );
}

import React from 'react';
import { AlertTriangle, AlertCircle, Minus, ChevronUp } from 'lucide-react';

const config = {
  Low:      { cls: 'badge-low',      icon: <Minus size={10} /> },
  Medium:   { cls: 'badge-medium',   icon: <ChevronUp size={10} /> },
  High:     { cls: 'badge-high',     icon: <AlertTriangle size={10} /> },
  Critical: { cls: 'badge-critical', icon: <AlertCircle size={10} /> },
};

export default function PriorityBadge({ priority }) {
  const { cls, icon } = config[priority] || config.Medium;
  return (
    <span className={cls}>
      <span className="mr-1">{icon}</span>
      {priority}
    </span>
  );
}

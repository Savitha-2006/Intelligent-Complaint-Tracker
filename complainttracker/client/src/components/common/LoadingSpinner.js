import React from 'react';

export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-9 w-9', lg: 'h-14 w-14' };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizes[size]} animate-spin rounded-full`}
        style={{ border: '3px solid rgba(212,160,23,0.15)', borderTopColor: '#d4a017' }} />
      {text && <p className="text-sm" style={{ color: 'rgba(212,160,23,0.6)' }}>{text}</p>}
    </div>
  );
}

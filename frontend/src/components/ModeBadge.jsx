import React from 'react';

const ModeBadge = ({ mode }) => {
  let bg = 'rgba(255,255,255,0.1)';
  let color = 'var(--text-secondary)';
  
  if (mode === 'LIVE') {
    bg = 'rgba(52, 211, 153, 0.1)'; // green
    color = '#34d399';
  } else if (mode === 'SIMULATED') {
    bg = 'rgba(139, 92, 246, 0.1)'; // purple
    color = '#8b5cf6';
  } else if (mode === 'SYNTHETIC') {
    bg = 'rgba(59, 130, 246, 0.1)'; // blue
    color = '#3b82f6';
  }

  return (
    <span 
      className="badge" 
      style={{ backgroundColor: bg, color: color, border: `1px solid ${color}40` }}
    >
      {mode}
    </span>
  );
};

export default ModeBadge;

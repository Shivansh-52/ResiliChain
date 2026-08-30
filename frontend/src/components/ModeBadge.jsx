import React from 'react';

const ModeBadge = ({ mode }) => {
  let bg = '#f1f5f9';
  let color = '#475569';
  let border = '#e2e8f0';
  
  if (mode === 'LIVE') {
    bg = '#d1fae5'; // green
    color = '#059669';
    border = '#a7f3d0';
  } else if (mode === 'SIMULATED') {
    bg = '#f3e8ff'; // purple
    color = '#7e22ce';
    border = '#e9d5ff';
  } else if (mode === 'SYNTHETIC') {
    bg = '#dbeafe'; // blue
    color = '#2563eb';
    border = '#bfdbfe';
  }

  return (
    <span 
      className="badge" 
      style={{ backgroundColor: bg, color: color, border: `1px solid ${border}` }}
    >
      {mode}
    </span>
  );
};

export default ModeBadge;

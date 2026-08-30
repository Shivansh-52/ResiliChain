import React from 'react';

const SeverityBadge = ({ severity }) => {
  let bg = '#d1fae5'; // light green
  let color = '#059669'; // dark green
  let border = '#a7f3d0';

  if (severity === 'MEDIUM') {
    bg = '#fef3c7'; // light yellow
    color = '#d97706'; // amber
    border = '#fde68a';
  }
  if (severity === 'HIGH') {
    bg = '#ffedd5'; // light orange
    color = '#ea580c'; // orange
    border = '#fed7aa';
  }
  if (severity === 'CRITICAL') {
    bg = '#fee2e2'; // light red
    color = '#dc2626'; // red
    border = '#fecaca';
  }

  return (
    <span 
      className="badge" 
      style={{ 
        backgroundColor: bg, 
        color: color,
        border: `1px solid ${border}`
      }}
    >
      {severity}
    </span>
  );
};

export default SeverityBadge;

import React from 'react';

const SeverityBadge = ({ severity }) => {
  let colorVar = 'var(--severity-low)';
  if (severity === 'MEDIUM') colorVar = 'var(--severity-medium)';
  if (severity === 'HIGH') colorVar = 'var(--severity-high)';
  if (severity === 'CRITICAL') colorVar = 'var(--severity-critical)';

  return (
    <span 
      className="badge" 
      style={{ 
        backgroundColor: `${colorVar}20`, 
        color: colorVar,
        border: `1px solid ${colorVar}40`
      }}
    >
      {severity}
    </span>
  );
};

export default SeverityBadge;

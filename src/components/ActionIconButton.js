import React from 'react';
import './ActionIconButton.css';

function ActionIconButton({
  icon: Icon,
  label,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      className={`action-icon-button ${className}`.trim()}
      aria-label={label}
      title={label}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}

export default ActionIconButton;

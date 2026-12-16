import React from 'react';

interface LiveIndicatorProps {
  animate?: boolean;
}

export const LiveIndicator: React.FC<LiveIndicatorProps> = ({ animate = true }) => {
  return (
    <div className='giorgia-live-indicator'>
      <div className={`giorgia-live-badge ${animate ? 'giorgia-animate' : ''}`}></div>
    </div>
  );
};

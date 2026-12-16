import React from 'react';

interface TickerProps {
  hashtag?: string;
  url?: string;
}

export const Ticker: React.FC<TickerProps> = ({ hashtag = '', url = '' }) => {
  return (
    <div className='giorgia-ticker'>
      <div className='giorgia-ticker-content'>
        <span className='giorgia-ticker-hashtag'>{hashtag}</span>
        <span className='giorgia-ticker-url'>{url}</span>
      </div>
    </div>
  );
};

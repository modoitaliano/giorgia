import React from 'react';

export interface EaroneProps {
  /** The partner's logo, supplied by the host (the library ships no artwork). */
  logoUrl?: string;
  rank?: string | number | null;
  spins?: string | number | null;
  label?: string;
}

function formatMetric(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value.toLocaleString('en-US');
  }

  const normalized = String(value).trim();
  if (!normalized) {
    return '';
  }

  if (/^\d+$/.test(normalized)) {
    return Number(normalized).toLocaleString('en-US');
  }

  return normalized;
}

export const Earone: React.FC<EaroneProps> = ({
  rank = '',
  spins = '',
  label = 'EARONE',
  logoUrl
}) => {
  const rankText = formatMetric(rank);
  const spinsText = formatMetric(spins);
  const [displayRank, setDisplayRank] = React.useState(rankText);
  const [displaySpins, setDisplaySpins] = React.useState(spinsText);
  const [isTransitioning, setIsTransitioning] = React.useState(false);

  React.useEffect(() => {
    if (rankText === displayRank && spinsText === displaySpins) {
      return;
    }

    setIsTransitioning(true);
    const timer = window.setTimeout(() => {
      setDisplayRank(rankText);
      setDisplaySpins(spinsText);
      setIsTransitioning(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [rankText, spinsText, displayRank, displaySpins]);

  if (!rankText && !spinsText && !displayRank && !displaySpins) {
    return null;
  }

  return (
    <div className='giorgia-earone-box'>
      <div className='giorgia-earone-brand'>
        {logoUrl ? <img src={logoUrl} alt={label} className='giorgia-earone-brand-image' /> : null}
      </div>
      <div className='giorgia-earone-live-badge'>EN TIEMPO REAL</div>
      <div className={`giorgia-earone-metric${isTransitioning ? ' giorgia-earone-metric--transitioning' : ''}`}>
        <span className='giorgia-earone-metric-label'>RANKING</span>
        <span className='giorgia-earone-metric-value'>{displayRank ? `#${displayRank}` : '--'}</span>
      </div>
      <div className='giorgia-earone-divider' aria-hidden='true' />
      <div className={`giorgia-earone-metric${isTransitioning ? ' giorgia-earone-metric--transitioning' : ''}`}>
        <span className='giorgia-earone-metric-label'>REPRODUCCIONES EN RADIO HOY</span>
        <span className='giorgia-earone-metric-value'>{displaySpins || '--'}</span>
      </div>
    </div>
  );
};

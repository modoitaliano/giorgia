import { GIORGIA, GiorgiaMark } from '../tv/giorgiaBroadcast.js';
import { useEffect } from 'react';

interface MarqueeCurtainProps {
  onComplete: () => void;
}

export function MarqueeCurtain({ onComplete }: MarqueeCurtainProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 5000);

    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50px',
        backgroundColor: GIORGIA.navy,
        borderTop: `4px solid ${GIORGIA.signal}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        zIndex: 100,
        animation: 'fadeIn 0.3s ease-in-out'
      }}
    >
      <GiorgiaMark width={64} keySafe />
      <span
        style={{
          color: '#ffffff',
          fontSize: '1.5rem',
          fontWeight: '600',
          fontFamily: GIORGIA.text
        }}
      >
        Questo è Modo<span style={{ fontWeight: '700' }}>Italiano</span>.
      </span>
      <GiorgiaMark width={64} keySafe />
    </div>
  );
}

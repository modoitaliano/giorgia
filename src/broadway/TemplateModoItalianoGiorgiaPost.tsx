import * as React from 'react';
import { broadwayAssets } from './urls.js';
import { ModoItalianoGiorgiaSocials } from './ModoItalianoGiorgiaSocials.js';

export interface ModoItalianoGiorgiaPostProps {
  bottomText: string;
  backgroundImageUrl: string;
}

const WIDTH = 1080;
const HEIGHT = 1350;
const GIORGIA_MAGENTA = '#ed0076';

export const TemplateModoItalianoGiorgiaPost: (props: ModoItalianoGiorgiaPostProps) => React.ReactElement = ({ bottomText, backgroundImageUrl }) => {
  return (
    <div
      style={{
        width: `${WIDTH}px`,
        height: `${HEIGHT}px`,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#000000',
        color: '#ffffff'
      }}
    >
      <img
        src={backgroundImageUrl}
        alt='Background'
        crossOrigin='anonymous'
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.9
        }}
      />

      {/* Giorgia's radio atmosphere, kept deliberately quiet. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(10,18,52,0.36) 0%, rgba(10,18,52,0.02) 38%, rgba(10,18,52,0.2) 55%, rgba(10,18,52,0.98) 100%)'
        }}
      />

      {/* The centered mark is the only brand furniture. */}
      <img
        src={broadwayAssets.miMark}
        alt='ModoItaliano'
        style={{
          position: 'absolute',
          top: '74px',
          left: '50%',
          width: '230px',
          height: 'auto',
          transform: 'translateX(-50%)',
          filter: 'brightness(0) invert(1) drop-shadow(0 10px 34px rgba(0,0,0,0.72))'
        }}
      />

      {/* One editorial field: signal line and headline. */}
      <main
        style={{
          position: 'absolute',
          left: '86px',
          right: '86px',
          bottom: '84px',
          paddingLeft: '38px',
          borderLeft: `8px solid ${GIORGIA_MAGENTA}`
        }}
      >
        <p
          style={{
            margin: 0,
            maxWidth: '850px',
            fontFamily: "'Barlow Condensed', system-ui, sans-serif",
            fontSize: '84px',
            lineHeight: 1,
            fontWeight: 600,
            letterSpacing: '-0.012em',
            color: '#ffffff',
            whiteSpace: 'pre-wrap',
            textWrap: 'balance',
            display: '-webkit-box',
            WebkitLineClamp: 5,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {bottomText}
        </p>

        {/* Giorgia's compact footer language, adapted to the current ModoItaliano handles. */}
        <ModoItalianoGiorgiaSocials />
      </main>
    </div>
  );
};

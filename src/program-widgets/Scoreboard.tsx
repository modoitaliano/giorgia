import React from 'react';

export interface ScoreboardProps {
  title?: string;
  homeTeam?: string;
  awayTeam?: string;
  homeScore?: string | number;
  awayScore?: string | number;
  period?: string;
  showPeriod?: boolean;
  clock?: string;
  showClock?: boolean;
  status?: string;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  title = 'MATCH',
  homeTeam = 'HOME',
  awayTeam = 'AWAY',
  homeScore = 0,
  awayScore = 0,
  period = '1ST',
  showPeriod = true,
  clock = '00:00',
  showClock = true,
  status = 'LIVE'
}) => {
  return (
    <div className='giorgia-scoreboard-shell'>
      <div className='giorgia-scoreboard-title'>{title}</div>
      <div className='giorgia-scoreboard-main'>
        <div className='giorgia-scoreboard-team'>
          <span className='giorgia-scoreboard-team-label'>{homeTeam}</span>
          <span className='giorgia-scoreboard-team-score'>{homeScore}</span>
        </div>

        <div className='giorgia-scoreboard-center'>
          {showPeriod ? <span className='giorgia-scoreboard-period'>{period}</span> : null}
          {showClock ? <span className='giorgia-scoreboard-clock'>{clock}</span> : null}
          <span className='giorgia-scoreboard-status'>{status}</span>
        </div>

        <div className='giorgia-scoreboard-team'>
          <span className='giorgia-scoreboard-team-label'>{awayTeam}</span>
          <span className='giorgia-scoreboard-team-score'>{awayScore}</span>
        </div>
      </div>
    </div>
  );
};

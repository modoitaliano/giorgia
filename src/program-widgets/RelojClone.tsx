import { useEffect, useRef } from 'react';

export interface RelojCloneProps {
  timezone?: string;
  /** The station's logo under the clock, from the scene; none is drawn when it is not given. */
  logoUrl?: string;
  /**
   * Replaces the wall time with the host's broadcast time when it returns a value. The host decides
   * when an override is in force; a null return keeps the timezone's time. Pass a stable reference
   * (for example from useCallback): a new function restarts the clock.
   */
  resolveTimeParts?: (now: Date) => { hours: number; minutes: number; seconds: number } | null;
}

export function RelojClone({
  timezone = 'America/Argentina/Buenos_Aires',
  logoUrl,
  resolveTimeParts,
}: RelojCloneProps) {
  const hourHandRef = useRef<HTMLDivElement | null>(null);
  const minuteHandRef = useRef<HTMLDivElement | null>(null);
  const secondHandRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const getClockTimeParts = (date: Date, timeZone: string) => {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          hour12: false,
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          timeZone,
        }).formatToParts(date);

        const values = Object.fromEntries(
          parts.map((part) => [part.type, part.value]),
        );

        // A part the formatter leaves out reads as the local clock's part.
        return {
          hours: Number(values.hour ?? date.getHours()),
          minutes: Number(values.minute ?? date.getMinutes()),
          seconds: Number(values.second ?? date.getSeconds()),
        };
      } catch {
        return {
          hours: date.getHours(),
          minutes: date.getMinutes(),
          seconds: date.getSeconds(),
        };
      }
    };

    const setDate = () => {
      const now = new Date();
      const overrideParts = resolveTimeParts ? resolveTimeParts(now) : null;
      const { hours, minutes, seconds } =
        overrideParts ?? getClockTimeParts(now, timezone);

      // The hands are mounted for as long as this effect runs; its interval is cleared on unmount.
      const secondsDegrees = (seconds / 60) * 360 + 90;
      secondHandRef.current!.style.transform = `rotate(${secondsDegrees}deg)`;

      const minutesDegrees = (minutes / 60) * 360 + (seconds / 60) * 6 + 90;
      minuteHandRef.current!.style.transform = `rotate(${minutesDegrees}deg)`;

      const hoursDegrees = (hours / 12) * 360 + (minutes / 60) * 30 + 90;
      hourHandRef.current!.style.transform = `rotate(${hoursDegrees}deg)`;
    };

    const intervalId = window.setInterval(setDate, 1000);
    setDate();

    return () => {
      window.clearInterval(intervalId);
    };
  }, [timezone, resolveTimeParts]);

  return (
    <div className='giorgia-reloj-clone-root'>
      <div className='giorgia-clockwrapper'>
        <div className='giorgia-clock'>
          <div className='giorgia-clock-face'>
            <div className='giorgia-number giorgia-number3'>3</div>
            <div className='giorgia-number giorgia-number6'>6</div>
            <div className='giorgia-number giorgia-number9'>9</div>
            <div className='giorgia-number giorgia-number12'>12</div>
            <div ref={hourHandRef} className='giorgia-hand giorgia-hour-hand'></div>
            <div ref={minuteHandRef} className='giorgia-hand giorgia-minute-hand'></div>
            <div ref={secondHandRef} className='giorgia-hand giorgia-second-hand'></div>
          </div>
        </div>
        {logoUrl ? <img style={{ width: '640px' }} src={logoUrl} alt='' /> : null}
      </div>
    </div>
  );
}

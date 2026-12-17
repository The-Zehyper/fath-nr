'use client';

import { useEffect, useState } from 'react';

export function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let completed = 0;
    let finished = false;
    const markDone = () => {
      if (finished) return;
      completed += 1;
      setProgress(Math.min(100, Math.round((completed / 3) * 100)));
      if (completed === 3) {
        finished = true;
        const finishTimer = window.setTimeout(() => {
          setLeaving(true);
          window.setTimeout(onComplete, 620);
        }, 220);
        timers.push(finishTimer);
      }
    };

    const timers: number[] = [];
    const portrait = new window.Image();
    portrait.onload = markDone;
    portrait.onerror = markDone;
    portrait.src = '/me.png';

    document.fonts.ready.then(markDone, markDone);

    if (document.readyState === 'complete') {
      markDone();
    } else {
      window.addEventListener('load', markDone, { once: true });
    }

    return () => {
      window.removeEventListener('load', markDone);
      timers.forEach(window.clearTimeout);
    };
  }, [onComplete]);

  return (
    <div className={`loading-screen ${leaving ? 'is-leaving' : ''}`} aria-label="Memuat portfolio" role="status">
      <div className="loader-topline">
        <span>AN / DIGITAL PORTFOLIO</span>
        <span>EST. 2026</span>
      </div>
      <div className="loader-center">
        <div className="loader-object" aria-hidden="true">
          <span className="loader-orbit loader-orbit-a" />
          <span className="loader-orbit loader-orbit-b" />
          <span className="loader-core" />
        </div>
        <p className="loader-kicker">A little world is taking shape</p>
        <div className="loader-number"><span>{String(progress).padStart(3, '0')}</span><small>%</small></div>
        <div className="loader-track"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
      </div>
      <div className="loader-bottomline">
        <span>ALFATH NURRAHMAN</span>
        <span>DESIGN / CODE / MOTION</span>
      </div>
    </div>
  );
}

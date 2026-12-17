'use client';

import { useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('No ponga excusas · ready to play');

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setStatus('Audio could not be started');
      }
    } else {
      audio.pause();
    }
  };

  return (
    <div className="audio-player" data-reveal>
      <audio
        ref={audioRef}
        src="/audio/musik.mp3"
        preload="metadata"
        onPlay={() => { setPlaying(true); setStatus('Now playing'); }}
        onPause={() => { setPlaying(false); setStatus('Paused'); }}
        onEnded={() => { setPlaying(false); setStatus('Finished listening'); }}
        onError={() => setStatus('Replace public/audio/musik.mp3 to add a track')}
      />
      <button className="audio-play" type="button" onClick={toggle} aria-label={playing ? 'Pause music' : 'Play music'}>
        {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
      </button>
      <div className="audio-copy">
        <span className="audio-title">Lagu favorit saya</span>
        <span className="audio-state" aria-live="polite">{status}</span>
      </div>
      <div className={`audio-wave ${playing ? 'is-playing' : ''}`} aria-hidden="true">
        {Array.from({ length: 17 }, (_, index) => <i key={index} style={{ height: `${6 + ((index * 7) % 17)}px` }} />)}
      </div>
      <Volume2 className="audio-volume" size={16} strokeWidth={1.5} aria-hidden="true" />
    </div>
  );
}

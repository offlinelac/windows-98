import React, { useState } from 'react';
import { WIN98_SOUNDS } from '../data/win98Assets';
import { SHELL_ICONS, playManagedSound, stopManagedSound } from '../data/win98Shell';

interface SoundPlayerAppProps {
  initialSoundUrl?: string;
  initialSoundTitle?: string;
  volume: number;
  muted: boolean;
  onVolumeChange: (vol: number) => void;
}

export const SoundPlayerApp: React.FC<SoundPlayerAppProps> = ({
  initialSoundUrl,
  initialSoundTitle,
  volume,
  muted,
  onVolumeChange,
}) => {
  const initialIdx = initialSoundUrl
    ? Math.max(0, WIN98_SOUNDS.findIndex((s) => s.url === initialSoundUrl))
    : 0;
  const [trackIdx, setTrackIdx] = useState(initialIdx);
  const [isPlaying, setIsPlaying] = useState(false);

  const track = WIN98_SOUNDS[trackIdx] || WIN98_SOUNDS[0];
  const displayTitle =
    initialSoundTitle && initialSoundUrl === track.url ? initialSoundTitle : track.title;

  const playIndex = (idx: number) => {
    const safeIdx = (idx + WIN98_SOUNDS.length) % WIN98_SOUNDS.length;
    setTrackIdx(safeIdx);
    setIsPlaying(true);
    playManagedSound(WIN98_SOUNDS[safeIdx].url, volume, muted, () => {
      setIsPlaying(false);
    });
  };

  const handleStop = () => {
    stopManagedSound();
    setIsPlaying(false);
  };

  return (
    <div className="flex-1 flex flex-col p-2.5 gap-2.5">
      {/* LCD Display */}
      <div className="bg-black text-[#00ff00] win98-inset p-2.5 win98-mono flex flex-col gap-1">
        <div className="flex items-center justify-between text-[11px]">
          <span>{isPlaying ? 'PLAYING' : 'STOPPED'}</span>
          <span className="tabular-nums">
            Track {trackIdx + 1} / {WIN98_SOUNDS.length}
          </span>
        </div>
        <div className="text-[12px] font-bold truncate">{displayTitle}</div>
        <div className="text-[10px] text-[#00c000] tabular-nums">
          Duration: {track.duration.toFixed(2)} sec
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => playIndex(trackIdx - 1)}
            className="win98-btn px-2.5 py-1 text-[11px]"
          >
            &lt;&lt; Prev
          </button>
          <button
            type="button"
            onClick={() => playIndex(trackIdx)}
            className="win98-btn px-3 py-1 text-[11px] font-bold"
          >
            Play
          </button>
          <button
            type="button"
            onClick={handleStop}
            className="win98-btn px-2.5 py-1 text-[11px]"
          >
            Stop
          </button>
          <button
            type="button"
            onClick={() => playIndex(trackIdx + 1)}
            className="win98-btn px-2.5 py-1 text-[11px]"
          >
            Next &gt;&gt;
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <img
            src={muted ? SHELL_ICONS.loudspeakerMuted : SHELL_ICONS.loudspeaker}
            alt="Volume"
            className="w-4 h-4 win98-pixel"
          />
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-20"
          />
        </div>
      </div>

      {/* Quick Track Selector */}
      <div className="flex items-center gap-2">
        <label htmlFor="player-select" className="text-[11px] shrink-0">
          Select Sound:
        </label>
        <select
          id="player-select"
          value={trackIdx}
          onChange={(e) => playIndex(Number(e.target.value))}
          className="win98-inset bg-white flex-1 px-1.5 py-1 text-[11px] outline-none"
        >
          {WIN98_SOUNDS.map((s, idx) => (
            <option key={s.id} value={idx}>
              {idx + 1}. {s.title} ({s.duration.toFixed(2)}s)
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

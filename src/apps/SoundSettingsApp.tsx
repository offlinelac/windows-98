import React, { useMemo, useState } from 'react';
import { WIN98_SOUNDS, Win98SoundEntry } from '../data/win98Assets';
import {
  DEFAULT_SOUND_SCHEME,
  SHELL_ICONS,
  playManagedSound,
  stopManagedSound,
} from '../data/win98Shell';
import { SoundEventKey, SoundSchemeMap } from '../types/win98';

interface SoundSettingsAppProps {
  scheme: SoundSchemeMap;
  volume: number;
  muted: boolean;
  onUpdateScheme: (next: SoundSchemeMap) => void;
  onClose: () => void;
}

const EVENT_LABELS: Array<{ key: SoundEventKey; label: string }> = [
  { key: 'startup', label: 'Start Windows' },
  { key: 'shutdown', label: 'Exit Windows' },
  { key: 'open', label: 'Open Program' },
  { key: 'close', label: 'Close Program' },
  { key: 'minimize', label: 'Minimize Window' },
  { key: 'maximize', label: 'Maximize Window' },
  { key: 'exclamation', label: 'Exclamation' },
  { key: 'error', label: 'Critical Stop' },
];

export const SoundSettingsApp: React.FC<SoundSettingsAppProps> = ({
  scheme,
  volume,
  muted,
  onUpdateScheme,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedSound, setSelectedSound] = useState<Win98SoundEntry>(WIN98_SOUNDS[0]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [targetEvent, setTargetEvent] = useState<SoundEventKey>('open');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WIN98_SOUNDS;
    return WIN98_SOUNDS.filter(
      (s) => s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
    );
  }, [query]);

  const handlePlay = (sound: Win98SoundEntry) => {
    setSelectedSound(sound);
    if (playingId === sound.id) {
      stopManagedSound();
      setPlayingId(null);
      return;
    }
    setPlayingId(sound.id);
    playManagedSound(sound.url, volume, muted, () => {
      setPlayingId((cur) => (cur === sound.id ? null : cur));
    });
  };

  const handleAssign = () => {
    onUpdateScheme({
      ...scheme,
      [targetEvent]: selectedSound.url,
    });
  };

  return (
    <div className="flex-1 flex flex-col p-2 gap-2 min-h-0">
      {/* Search Bar */}
      <div className="flex items-center gap-2 shrink-0">
        <img src={SHELL_ICONS.loudspeaker} alt="" className="w-5 h-5 win98-pixel shrink-0" />
        <label htmlFor="sound-search" className="text-[11px] shrink-0">
          Search ({WIN98_SOUNDS.length} sounds):
        </label>
        <input
          id="sound-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="baseball asterisk, windows 98..."
          className="win98-inset flex-1 px-1.5 py-0.5 text-[11px] bg-white outline-none"
        />
        <button
          type="button"
          onClick={() => {
            stopManagedSound();
            setPlayingId(null);
          }}
          className="win98-btn px-2.5 py-0.5 text-[11px]"
        >
          Stop
        </button>
      </div>

      {/* Sound List (All 315) */}
      <fieldset className="win98-fieldset flex-1 min-h-0 flex flex-col">
        <legend>
          Windows 98 Sound Archive ({filtered.length} / {WIN98_SOUNDS.length})
        </legend>
        <div className="flex-1 bg-white win98-inset overflow-auto win98-scroll">
          {filtered.map((s, idx) => {
            const isPlaying = playingId === s.id;
            const isSel = selectedSound.id === s.id;
            return (
              <div
                key={s.id}
                onClick={() => setSelectedSound(s)}
                onDoubleClick={() => handlePlay(s)}
                className={`px-2 py-1 flex items-center justify-between gap-2 text-[11px] border-b border-[#efefef] ${
                  isPlaying || isSel
                    ? 'bg-[#000080] text-white'
                    : 'text-black hover:bg-[#efefef]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlay(s);
                    }}
                    className="win98-btn px-1.5 py-0 text-[10px] text-black shrink-0"
                  >
                    {isPlaying ? 'Stop' : 'Play'}
                  </button>
                  <span className="truncate">
                    {idx + 1}. {s.title}
                  </span>
                </div>
                <span className="tabular-nums shrink-0 opacity-85">
                  {s.duration.toFixed(2)}s
                </span>
              </div>
            );
          })}
        </div>
      </fieldset>

      {/* Event Assignment */}
      <fieldset className="win98-fieldset shrink-0 flex flex-col gap-1.5">
        <legend>Assign Selected Sound to OS Event</legend>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={targetEvent}
            onChange={(e) => setTargetEvent(e.target.value as SoundEventKey)}
            className="win98-inset bg-white px-1.5 py-1 text-[11px] outline-none"
          >
            {EVENT_LABELS.map((ev) => (
              <option key={ev.key} value={ev.key}>
                {ev.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] truncate flex-1">
            Selected: <strong>{selectedSound.title}</strong>
          </span>
          <button
            type="button"
            onClick={handleAssign}
            className="win98-btn px-2.5 py-1 text-[11px]"
          >
            Assign
          </button>
          <button
            type="button"
            onClick={() => onUpdateScheme(DEFAULT_SOUND_SCHEME)}
            className="win98-btn px-2.5 py-1 text-[11px]"
          >
            Reset Defaults
          </button>
        </div>
      </fieldset>

      <div className="flex justify-end gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            stopManagedSound();
            onClose();
          }}
          className="win98-btn px-4 py-1 text-[11px] font-bold"
        >
          OK
        </button>
      </div>
    </div>
  );
};

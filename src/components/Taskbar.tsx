import React, { useEffect, useState } from 'react';
import { SHELL_ICONS } from '../data/win98Shell';
import { AppId, Win98WindowState, WindowParams } from '../types/win98';

interface TaskbarProps {
  windows: Win98WindowState[];
  activeWindowId: string | null;
  startOpen: boolean;
  muted: boolean;
  onToggleStart: () => void;
  onOpenApp: (appId: AppId, params?: WindowParams) => void;
  onTaskClick: (winId: string) => void;
  onToggleMute: () => void;
  onShowDesktop: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  startOpen,
  muted,
  onToggleStart,
  onOpenApp,
  onTaskClick,
  onToggleMute,
  onShowDesktop,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 10000);
    return () => window.clearInterval(interval);
  }, []);

  const timeText = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dateTooltip = now.toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="h-[28px] w-full win98-outset px-[3px] py-[2px] flex items-center gap-[4px] shrink-0 relative z-[9999]"
    >
      {/* Start Button */}
      <button
        type="button"
        onClick={onToggleStart}
        className={`win98-btn h-[22px] px-[6px] flex items-center gap-[4px] shrink-0 ${
          startOpen ? 'is-pressed' : ''
        }`}
      >
        <img
          src={SHELL_ICONS.windowsFlag}
          alt="Windows"
          className="w-[16px] h-[16px] win98-pixel"
        />
        <span className="font-bold text-[11px] leading-none">Start</span>
      </button>

      {/* Separator + Quick Launch (File Explorer & Browser Explorer) */}
      <div className="h-[20px] w-[2px] border-l border-[#808080] border-r border-r-white mx-[1px] shrink-0" />

      <div className="flex items-center gap-[2px] shrink-0">
        <button
          type="button"
          onClick={onShowDesktop}
          title="Show Desktop"
          className="w-[22px] h-[22px] flex items-center justify-center hover:win98-outset-thin active:win98-inset-panel"
        >
          <img
            src={SHELL_ICONS.displayProperties}
            alt="Show Desktop"
            className="w-[16px] h-[16px] win98-pixel"
          />
        </button>
        <button
          type="button"
          onClick={() => onOpenApp('file-explorer', { folderId: 'root' })}
          title="File Explorer"
          className="w-[22px] h-[22px] flex items-center justify-center hover:win98-outset-thin active:win98-inset-panel"
        >
          <img
            src={SHELL_ICONS.fileExplorer}
            alt="File Explorer"
            className="w-[16px] h-[16px] win98-pixel"
          />
        </button>
        <button
          type="button"
          onClick={() => onOpenApp('internet-explorer')}
          title="Internet Explorer"
          className="w-[22px] h-[22px] flex items-center justify-center hover:win98-outset-thin active:win98-inset-panel"
        >
          <img
            src={SHELL_ICONS.internetExplorer}
            alt="Internet Explorer"
            className="w-[16px] h-[16px] win98-pixel"
          />
        </button>
      </div>

      <div className="h-[20px] w-[2px] border-l border-[#808080] border-r border-r-white mx-[1px] shrink-0" />

      {/* Open Tasks */}
      <div className="flex-1 min-w-0 flex items-center gap-[3px] overflow-hidden">
        {windows.map((w) => {
          const pressed = w.id === activeWindowId && !w.minimized;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => onTaskClick(w.id)}
              title={w.title}
              className={`win98-btn h-[22px] max-w-[150px] min-w-[44px] flex-1 px-[5px] flex items-center gap-[4px] text-left overflow-hidden ${
                pressed ? 'is-pressed font-bold bg-[#dfdfdf]' : ''
              }`}
            >
              <img
                src={w.iconUrl}
                alt=""
                className="w-[14px] h-[14px] win98-pixel shrink-0"
              />
              <span className="truncate text-[11px] leading-none">{w.title}</span>
            </button>
          );
        })}
      </div>

      {/* System Tray */}
      <div className="win98-inset-panel h-[22px] px-[6px] flex items-center gap-[6px] shrink-0">
        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute Sound' : 'Mute Sound'}
          className="flex items-center justify-center w-[16px] h-[16px]"
        >
          <img
            src={muted ? SHELL_ICONS.loudspeakerMuted : SHELL_ICONS.loudspeaker}
            alt={muted ? 'Muted' : 'Sound On'}
            className="w-[14px] h-[14px] win98-pixel"
          />
        </button>
        <span
          title={dateTooltip}
          className="text-[11px] text-black tabular-nums whitespace-nowrap"
        >
          {timeText}
        </span>
      </div>
    </div>
  );
};

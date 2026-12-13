import React, { useEffect, useRef, useState } from 'react';
import { SHELL_ICONS, WIN98_STARTUP_VIDEO_URL } from '../data/win98Shell';

interface PowerOffScreenProps {
  onPowerOn: () => void;
}

export const PowerOffScreen: React.FC<PowerOffScreenProps> = ({ onPowerOn }) => {
  return (
    <div className="w-full h-full bg-[#090b0d] flex flex-col items-center justify-center p-6 text-center select-none">
      <div className="win98-outset p-4 w-[310px] max-w-full text-left">
        <div className="win98-titlebar-active px-2 py-1 flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <img
              src={SHELL_ICONS.windowsFlag}
              alt="Windows 98"
              className="w-4 h-4 win98-pixel"
            />
            <span className="font-bold text-[11px] tracking-tight">
              Microsoft Windows 98
            </span>
          </div>
        </div>
        <div className="flex items-start gap-3 mb-4 px-1">
          <img
            src={SHELL_ICONS.acPlug}
            alt="Power"
            className="w-8 h-8 win98-pixel shrink-0"
          />
          <div className="text-[11px] leading-snug text-black">
            <p className="font-bold mb-1">System Powered Off</p>
            <p className="text-[#333333]">
              Press Power On to boot Windows 98 (1998 Edition) with startup video and audio.
            </p>
          </div>
        </div>
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onPowerOn}
            className="win98-btn px-5 py-1.5 text-[11px] font-bold flex items-center gap-2"
          >
            <img
              src={SHELL_ICONS.windowsSlanted}
              alt=""
              className="w-4 h-4 win98-pixel"
            />
            <span>Power On</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface BootVideoScreenProps {
  muted: boolean;
  volume: number;
  onComplete: () => void;
}

export const BootVideoScreen: React.FC<BootVideoScreenProps> = ({
  muted,
  volume,
  onComplete,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = Math.max(0, Math.min(1, volume));
    vid.muted = muted;
    vid.play().catch(() => {
      // Fallback if unmuted autoplay is blocked: try muted playback
      vid.muted = true;
      vid.play().catch(() => {
        setFailed(true);
      });
    });
  }, [muted, volume]);

  useEffect(() => {
    if (!failed) return;
    const timer = window.setTimeout(onComplete, 1200);
    return () => window.clearTimeout(timer);
  }, [failed, onComplete]);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        src={WIN98_STARTUP_VIDEO_URL}
        playsInline
        preload="auto"
        onEnded={onComplete}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain bg-black"
      />
      {failed && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black text-white text-xs gap-2">
          <img
            src={SHELL_ICONS.windowsFlag}
            alt="Windows 98"
            className="w-10 h-10 win98-pixel"
          />
          <span>Starting Microsoft Windows 98...</span>
        </div>
      )}
    </div>
  );
};

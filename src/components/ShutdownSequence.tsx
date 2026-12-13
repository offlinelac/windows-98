import React, { useEffect, useRef, useState } from 'react';
import {
  SHELL_ICONS,
  WIN98_SHUTDOWN_VIDEO_URL,
} from '../data/win98Shell';

interface ShutdownSequenceProps {
  muted: boolean;
  volume: number;
  done: boolean;
  onVideoEnd: () => void;
  onRestart: () => void;
}

export const ShutdownSequence: React.FC<ShutdownSequenceProps> = ({
  muted,
  volume,
  done,
  onVideoEnd,
  onRestart,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (done) return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = Math.max(0, Math.min(1, volume));
    vid.muted = muted;
    vid.play().catch(() => {
      vid.muted = true;
      vid.play().catch(() => setVideoFailed(true));
    });
  }, [done, muted, volume]);

  useEffect(() => {
    if (done || !videoFailed) return;
    const timer = window.setTimeout(onVideoEnd, 1800);
    return () => window.clearTimeout(timer);
  }, [done, videoFailed, onVideoEnd]);

  if (done) {
    return (
      <div className="w-full h-full bg-[#090b0d] flex flex-col items-center justify-center p-6 text-center">
        <div className="win98-outset p-4 w-[330px] max-w-full">
          <div className="win98-titlebar-active px-2 py-1 flex items-center gap-1.5 mb-3">
            <img
              src={SHELL_ICONS.shutDownComputer}
              alt=""
              className="w-4 h-4 win98-pixel"
            />
            <span className="font-bold text-[11px]">Windows 98</span>
          </div>
          <div className="flex items-center gap-3 px-2 py-2 mb-3 text-left">
            <img
              src={SHELL_ICONS.shutDown}
              alt="Shutdown"
              className="w-8 h-8 win98-pixel shrink-0"
            />
            <div>
              <p className="text-[12px] font-bold text-[#804000] mb-1">
                Windows 98 Will Be Shutdown
              </p>
              <p className="text-[11px] text-black">
                It is now safe to turn off your computer.
              </p>
            </div>
          </div>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={onRestart}
              className="win98-btn px-4 py-1 text-[11px] font-bold"
            >
              Power On / Restart
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        src={WIN98_SHUTDOWN_VIDEO_URL}
        playsInline
        preload="auto"
        onEnded={onVideoEnd}
        onError={() => setVideoFailed(true)}
        className="w-full h-full object-contain bg-black"
      />
      <div className="absolute top-4 left-1/2 -translate-x-1/2 win98-outset px-4 py-2 flex items-center gap-2.5">
        <img
          src={SHELL_ICONS.shutDownComputer}
          alt=""
          className="w-5 h-5 win98-pixel"
        />
        <span className="text-[12px] font-bold text-black whitespace-nowrap">
          Windows 98 Will Be Shutdown
        </span>
      </div>
    </div>
  );
};

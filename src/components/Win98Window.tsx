import React, { useRef } from 'react';
import { Win98WindowState } from '../types/win98';

interface Win98WindowProps {
  win: Win98WindowState;
  isActive: boolean;
  desktopRef: React.RefObject<HTMLDivElement | null>;
  onFocus: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onUpdateRect: (rect: Partial<Pick<Win98WindowState, 'x' | 'y' | 'width' | 'height'>>) => void;
  children: React.ReactNode;
}

export const Win98Window: React.FC<Win98WindowProps> = ({
  win,
  isActive,
  desktopRef,
  onFocus,
  onMinimize,
  onToggleMaximize,
  onClose,
  onUpdateRect,
  children,
}) => {
  const dragStateRef = useRef<{
    type: 'move' | 'e' | 's' | 'se' | 'w' | 'sw';
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  if (win.minimized) return null;

  const beginDrag = (
    e: React.PointerEvent,
    type: 'move' | 'e' | 's' | 'se' | 'w' | 'sw'
  ) => {
    if (win.maximized) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus();

    dragStateRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      origW: win.width,
      origH: win.height,
    };

    const handleMove = (ev: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds) return;
      const dx = ev.clientX - ds.startX;
      const dy = ev.clientY - ds.startY;
      const bounds = desktopRef.current?.getBoundingClientRect();
      const maxW = bounds ? bounds.width : 800;
      const maxH = bounds ? bounds.height : 570;

      if (ds.type === 'move') {
        const nextX = Math.max(-ds.origW + 80, Math.min(maxW - 80, ds.origX + dx));
        const nextY = Math.max(0, Math.min(maxH - 28, ds.origY + dy));
        onUpdateRect({ x: nextX, y: nextY });
        return;
      }

      let nextX = ds.origX;
      let nextW = ds.origW;
      let nextH = ds.origH;

      if (ds.type === 'e' || ds.type === 'se') {
        nextW = Math.max(win.minWidth, Math.min(maxW - ds.origX, ds.origW + dx));
      }
      if (ds.type === 'w' || ds.type === 'sw') {
        const proposedW = ds.origW - dx;
        if (proposedW >= win.minWidth && ds.origX + dx >= 0) {
          nextW = proposedW;
          nextX = ds.origX + dx;
        }
      }
      if (ds.type === 's' || ds.type === 'se' || ds.type === 'sw') {
        nextH = Math.max(win.minHeight, Math.min(maxH - ds.origY, ds.origH + dy));
      }

      onUpdateRect({ x: nextX, width: nextW, height: nextH });
    };

    const handleUp = () => {
      dragStateRef.current = null;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const style: React.CSSProperties = win.maximized
    ? {
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        zIndex: win.zIndex,
      }
    : {
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: win.zIndex,
      };

  return (
    <div
      style={style}
      onPointerDown={() => onFocus()}
      className="absolute win98-outset p-[3px] flex flex-col select-none"
    >
      {/* Title Bar */}
      <div
        onPointerDown={(e) => beginDrag(e, 'move')}
        onDoubleClick={() => {
          if (win.resizable) onToggleMaximize();
        }}
        className={`h-[19px] px-[3px] flex items-center justify-between gap-2 shrink-0 ${
          isActive ? 'win98-titlebar-active' : 'win98-titlebar-inactive'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <img
            src={win.iconUrl}
            alt=""
            className="w-[14px] h-[14px] win98-pixel shrink-0"
          />
          <span className="font-bold text-[11px] truncate leading-none">
            {win.title}
          </span>
        </div>

        <div className="flex items-center gap-[2px] shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label="Minimize"
            className="win98-btn w-[16px] h-[14px] flex items-center justify-center"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
              <rect x="1" y="6" width="6" height="1" fill="#000" />
            </svg>
          </button>

          {win.resizable && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMaximize();
              }}
              aria-label={win.maximized ? 'Restore' : 'Maximize'}
              className="win98-btn w-[16px] h-[14px] flex items-center justify-center"
            >
              {win.maximized ? (
                <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges">
                  <path
                    fill="#000"
                    d="M2 0h6v6H7V2H2V0zm-2 3h6v6H0V3zm1 2v3h4V5H1z"
                  />
                </svg>
              ) : (
                <svg width="9" height="9" viewBox="0 0 9 9" shapeRendering="crispEdges">
                  <path fill="#000" d="M0 0h9v9H0V0zm1 2v6h7V2H1z" />
                </svg>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Close"
            className="win98-btn w-[16px] h-[14px] flex items-center justify-center ml-[1px]"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" shapeRendering="crispEdges">
              <path
                fill="#000"
                d="M1 0h1v1h1v1h2V1h1V0h1v1H6v1H5v1H4v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H1V7h1V6h1V5h1V3H3V2H2V1H1V0z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 min-h-0 flex flex-col mt-[2px] overflow-hidden">
        {children}
      </div>

      {/* Resize Handles */}
      {win.resizable && !win.maximized && (
        <>
          <div
            onPointerDown={(e) => beginDrag(e, 'e')}
            className="absolute top-2 right-0 bottom-2 w-[4px] cursor-win98-ew"
          />
          <div
            onPointerDown={(e) => beginDrag(e, 'w')}
            className="absolute top-2 left-0 bottom-2 w-[4px] cursor-win98-ew"
          />
          <div
            onPointerDown={(e) => beginDrag(e, 's')}
            className="absolute left-2 right-2 bottom-0 h-[4px] cursor-win98-ns"
          />
          <div
            onPointerDown={(e) => beginDrag(e, 'se')}
            className="absolute right-0 bottom-0 w-[10px] h-[10px] cursor-win98-nwse"
          />
          <div
            onPointerDown={(e) => beginDrag(e, 'sw')}
            className="absolute left-0 bottom-0 w-[10px] h-[10px] cursor-win98-nesw"
          />
        </>
      )}
    </div>
  );
};

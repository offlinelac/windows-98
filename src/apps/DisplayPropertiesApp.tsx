import React, { useState } from 'react';
import { WIN98_ICONS, WIN98_SOUNDS, WIN98_WALLPAPERS } from '../data/win98Assets';
import { SoundSchemeMap, WallpaperMode } from '../types/win98';
import { IconExplorerApp } from './IconExplorerApp';
import { SoundSettingsApp } from './SoundSettingsApp';

interface DisplayPropertiesAppProps {
  currentWallpaperId: string | null;
  currentMode: WallpaperMode;
  scheme: SoundSchemeMap;
  volume: number;
  muted: boolean;
  onApply: (wallpaperId: string | null, mode: WallpaperMode) => void;
  onUpdateScheme: (next: SoundSchemeMap) => void;
  onClose: () => void;
}

type DisplayTab = 'background' | 'icons' | 'sounds';

export const DisplayPropertiesApp: React.FC<DisplayPropertiesAppProps> = ({
  currentWallpaperId,
  currentMode,
  scheme,
  volume,
  muted,
  onApply,
  onUpdateScheme,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<DisplayTab>('background');
  const [selectedId, setSelectedId] = useState<string | null>(currentWallpaperId);
  const [mode, setMode] = useState<WallpaperMode>(currentMode);

  const selectedWp = WIN98_WALLPAPERS.find((w) => w.id === selectedId) || null;
  const isPatternTile = selectedWp ? selectedWp.width <= 256 && selectedWp.height <= 256 : false;

  const handleSelectWallpaper = (id: string | null) => {
    setSelectedId(id);
    if (!id) return;
    const wp = WIN98_WALLPAPERS.find((w) => w.id === id);
    if (wp) {
      if (wp.width <= 256 && wp.height <= 256) {
        setMode('tile');
      } else {
        setMode('stretch');
      }
    }
  };

  // Exact non-zooming preview: 'stretch' uses 100% 100% inside a strict 4:3 mini-monitor,
  // 'center' uses contain (never crops/zooms), 'tile' repeats at crisp small pattern scale.
  const previewStyle: React.CSSProperties = selectedWp
    ? {
        backgroundImage: `url("${selectedWp.url}")`,
        backgroundSize:
          mode === 'stretch'
            ? '100% 100%'
            : mode === 'tile'
            ? isPatternTile
              ? `${Math.max(12, Math.round(selectedWp.width * 0.25))}px ${Math.max(12, Math.round(selectedWp.height * 0.25))}px`
              : '48px 36px'
            : 'contain',
        backgroundRepeat: mode === 'tile' ? 'repeat' : 'no-repeat',
        backgroundPosition: 'center',
      }
    : {};

  return (
    <div className="flex-1 flex flex-col p-2 gap-2 min-h-0">
      {/* Classic Windows 98 Property Tabs */}
      <div className="flex items-end gap-[2px] px-0.5 shrink-0">
        {(
          [
            { id: 'background', label: `Background (${WIN98_WALLPAPERS.length})` },
            { id: 'icons', label: `Icons (${WIN98_ICONS.length})` },
            { id: 'sounds', label: `Sounds (${WIN98_SOUNDS.length})` },
          ] as Array<{ id: DisplayTab; label: string }>
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`win98-outset px-3 py-1 text-[11px] relative ${
                isActive
                  ? 'font-bold pb-[5px] -mb-[2px] z-10 bg-[#c0c0c0]'
                  : 'bg-[#b8b8b8] text-[#222222]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 min-h-0 win98-outset p-2 flex flex-col gap-2">
        {activeTab === 'background' && (
          <>
            {/* Strict 4:3 Mini Monitor Preview (Never zooms/crops) */}
            <div className="flex flex-col items-center justify-center shrink-0">
              <div className="win98-outset p-1.5 w-[176px]">
                <div
                  style={previewStyle}
                  className="w-full aspect-[4/3] bg-[#008080] win98-inset relative overflow-hidden"
                >
                  <div className="absolute bottom-0 left-0 right-0 h-[9px] bg-[#c0c0c0] border-t border-white flex items-center px-1">
                    <div className="w-5 h-[6px] bg-[#c0c0c0] border border-[#808080]" />
                  </div>
                </div>
              </div>
              <div className="w-10 h-1.5 bg-[#808080]" />
              <div className="w-20 h-1.5 win98-outset" />
            </div>

            {/* Wallpaper List & Mode */}
            <fieldset className="win98-fieldset flex-1 min-h-0 flex flex-col gap-1.5">
              <legend>Wallpaper ({WIN98_WALLPAPERS.length} Windows 98 Wallpapers)</legend>
              <div className="flex-1 min-h-0 flex gap-2">
                <div className="flex-1 bg-white win98-inset overflow-auto win98-scroll p-1">
                  <button
                    type="button"
                    onClick={() => handleSelectWallpaper(null)}
                    className={`w-full px-2 py-1 text-left text-[11px] ${
                      selectedId === null
                        ? 'bg-[#000080] text-white'
                        : 'text-black hover:bg-[#efefef]'
                    }`}
                  >
                    (None - Classic Teal #008080)
                  </button>
                  {WIN98_WALLPAPERS.map((wp, idx) => {
                    const active = wp.id === selectedId;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => handleSelectWallpaper(wp.id)}
                        className={`w-full px-2 py-1 flex items-center gap-2 text-left text-[11px] ${
                          active
                            ? 'bg-[#000080] text-white'
                            : 'text-black hover:bg-[#efefef]'
                        }`}
                      >
                        <img
                          src={wp.thumbUrl}
                          alt=""
                          loading="lazy"
                          className="w-6 h-5 object-contain bg-[#008080] border border-[#808080] shrink-0"
                        />
                        <span className="truncate">
                          {idx + 1}. {wp.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="w-[106px] shrink-0 flex flex-col gap-1.5">
                  <label htmlFor="wp-mode" className="text-[11px]">
                    Display:
                  </label>
                  <select
                    id="wp-mode"
                    value={mode}
                    onChange={(e) => setMode(e.target.value as WallpaperMode)}
                    className="win98-inset bg-white px-1 py-1 text-[11px] outline-none"
                  >
                    <option value="stretch">Stretch (Fit)</option>
                    <option value="center">Center (Fit)</option>
                    <option value="tile">Tile</option>
                  </select>
                  {selectedWp && (
                    <div className="text-[10px] text-[#404040] space-y-0.5 mt-1">
                      <div>
                        {selectedWp.width}x{selectedWp.height}
                      </div>
                      <div className="break-all">{selectedWp.id}</div>
                    </div>
                  )}
                </div>
              </div>
            </fieldset>

            <div className="flex justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onApply(selectedId, mode);
                  onClose();
                }}
                className="win98-btn px-4 py-1 text-[11px] font-bold"
              >
                OK
              </button>
              <button
                type="button"
                onClick={onClose}
                className="win98-btn px-4 py-1 text-[11px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onApply(selectedId, mode)}
                className="win98-btn px-4 py-1 text-[11px]"
              >
                Apply
              </button>
            </div>
          </>
        )}

        {activeTab === 'icons' && <IconExplorerApp />}

        {activeTab === 'sounds' && (
          <SoundSettingsApp
            scheme={scheme}
            volume={volume}
            muted={muted}
            onUpdateScheme={onUpdateScheme}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
};

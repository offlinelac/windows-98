/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalculatorApp } from './apps/CalculatorApp';
import { DisplayPropertiesApp } from './apps/DisplayPropertiesApp';
import { FileExplorerApp } from './apps/FileExplorerApp';
import { IconExplorerApp } from './apps/IconExplorerApp';
import { InternetExplorerApp } from './apps/InternetExplorerApp';
import { NotepadApp } from './apps/NotepadApp';
import { PaintApp } from './apps/PaintApp';
import { SoundPlayerApp } from './apps/SoundPlayerApp';
import { SoundSettingsApp } from './apps/SoundSettingsApp';
import { BootVideoScreen, PowerOffScreen } from './components/BootSequence';
import { GuestLoginDialog } from './components/GuestLoginDialog';
import { ShutdownSequence } from './components/ShutdownSequence';
import { StartMenu } from './components/StartMenu';
import {
  ControlPanelApp,
  FindDialogApp,
  HelpDialogApp,
  RecycleBinApp,
  RunDialogApp,
  ShutDownDialogApp,
} from './components/SystemDialogs';
import { Taskbar } from './components/Taskbar';
import { Win98Window } from './components/Win98Window';
import { DESKTOP_SHORTCUTS, INITIAL_VFS } from './data/initialVfs';
import { WIN98_WALLPAPERS } from './data/win98Assets';
import {
  DEFAULT_SOUND_SCHEME,
  SHELL_ICONS,
  WIN98_SHUTDOWN_SOUND_URL,
  WIN98_STARTUP_SOUND_URL,
  playAudioUrl,
  playSchemeEvent,
  stopManagedSound,
} from './data/win98Shell';
import {
  AppId,
  OSPhase,
  SoundSchemeMap,
  VfsNode,
  WallpaperMode,
  Win98WindowState,
  WindowParams,
} from './types/win98';

const STORAGE_WP_KEY = 'win98_wallpaper_id';
const STORAGE_WP_MODE_KEY = 'win98_wallpaper_mode';
const STORAGE_SCHEME_KEY = 'win98_sound_scheme';

const APP_DEFAULTS: Record<
  AppId,
  { title: string; icon: string; width: number; height: number; minWidth: number; minHeight: number; resizable: boolean }
> = {
  'file-explorer': {
    title: 'Exploring - My Computer',
    icon: SHELL_ICONS.fileExplorer,
    width: 560,
    height: 390,
    minWidth: 340,
    minHeight: 240,
    resizable: true,
  },
  'internet-explorer': {
    title: 'Microsoft Internet Explorer',
    icon: SHELL_ICONS.internetExplorer,
    width: 610,
    height: 430,
    minWidth: 360,
    minHeight: 260,
    resizable: true,
  },
  'icon-explorer': {
    title: 'Icon Explorer - 737 Windows 98 Icons',
    icon: SHELL_ICONS.iconExplorer,
    width: 620,
    height: 430,
    minWidth: 400,
    minHeight: 280,
    resizable: true,
  },
  'display-properties': {
    title: 'Display Properties',
    icon: SHELL_ICONS.displayProperties,
    width: 480,
    height: 420,
    minWidth: 380,
    minHeight: 350,
    resizable: true,
  },
  'sound-settings': {
    title: 'Sounds Properties (315 Sounds)',
    icon: SHELL_ICONS.soundSettings,
    width: 490,
    height: 430,
    minWidth: 380,
    minHeight: 330,
    resizable: true,
  },
  'sound-player': {
    title: 'Windows 98 Sound Player',
    icon: SHELL_ICONS.soundPlayer,
    width: 390,
    height: 225,
    minWidth: 330,
    minHeight: 210,
    resizable: false,
  },
  paint: {
    title: 'untitled - Paint',
    icon: SHELL_ICONS.paint,
    width: 560,
    height: 420,
    minWidth: 380,
    minHeight: 300,
    resizable: true,
  },
  notepad: {
    title: 'Untitled - Notepad',
    icon: SHELL_ICONS.notepad,
    width: 460,
    height: 340,
    minWidth: 280,
    minHeight: 200,
    resizable: true,
  },
  calculator: {
    title: 'Calculator',
    icon: SHELL_ICONS.calculator,
    width: 256,
    height: 254,
    minWidth: 240,
    minHeight: 240,
    resizable: false,
  },
  'control-panel': {
    title: 'Control Panel',
    icon: SHELL_ICONS.controlPanel,
    width: 450,
    height: 310,
    minWidth: 320,
    minHeight: 240,
    resizable: true,
  },
  'recycle-bin': {
    title: 'Recycle Bin',
    icon: SHELL_ICONS.recycleBinEmpty,
    width: 430,
    height: 320,
    minWidth: 300,
    minHeight: 220,
    resizable: true,
  },
  'run-dialog': {
    title: 'Run',
    icon: SHELL_ICONS.runApp,
    width: 360,
    height: 175,
    minWidth: 320,
    minHeight: 165,
    resizable: false,
  },
  'help-dialog': {
    title: 'Windows 98 Help',
    icon: SHELL_ICONS.helpBook,
    width: 390,
    height: 300,
    minWidth: 320,
    minHeight: 240,
    resizable: true,
  },
  'find-dialog': {
    title: 'Find: All Files',
    icon: SHELL_ICONS.findFiles,
    width: 440,
    height: 330,
    minWidth: 320,
    minHeight: 240,
    resizable: true,
  },
  'shutdown-dialog': {
    title: 'Shut Down Windows',
    icon: SHELL_ICONS.shutDown,
    width: 340,
    height: 185,
    minWidth: 320,
    minHeight: 175,
    resizable: false,
  },
};

export default function App() {
  const bezelRef = useRef<HTMLDivElement | null>(null);
  const desktopRef = useRef<HTMLDivElement | null>(null);
  const zCounterRef = useRef(10);

  const [phase, setPhase] = useState<OSPhase>('POWER_OFF');
  const [username, setUsername] = useState('Guest');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [wallpaperId, setWallpaperId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_WP_KEY);
    } catch {
      return null;
    }
  });
  const [wallpaperMode, setWallpaperMode] = useState<WallpaperMode>(() => {
    try {
      const m = localStorage.getItem(STORAGE_WP_MODE_KEY);
      return m === 'tile' || m === 'center' || m === 'stretch' ? m : 'stretch';
    } catch {
      return 'stretch';
    }
  });

  const [soundScheme, setSoundScheme] = useState<SoundSchemeMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SCHEME_KEY);
      if (raw) return { ...DEFAULT_SOUND_SCHEME, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_SOUND_SCHEME;
  });

  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);

  const [vfsNodes, setVfsNodes] = useState<VfsNode[]>(INITIAL_VFS);
  const [windows, setWindows] = useState<Win98WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [selectedDesktopId, setSelectedDesktopId] = useState<string | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      bezelRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const applyWallpaper = (id: string | null, mode: WallpaperMode) => {
    setWallpaperId(id);
    setWallpaperMode(mode);
    try {
      if (id) localStorage.setItem(STORAGE_WP_KEY, id);
      else localStorage.removeItem(STORAGE_WP_KEY);
      localStorage.setItem(STORAGE_WP_MODE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const updateSoundScheme = (next: SoundSchemeMap) => {
    setSoundScheme(next);
    try {
      localStorage.setItem(STORAGE_SCHEME_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const focusWindow = useCallback((winId: string) => {
    const nextZ = ++zCounterRef.current;
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, zIndex: nextZ, minimized: false } : w))
    );
    setActiveWindowId(winId);
  }, []);

  const openApp = useCallback(
    (appId: AppId, params?: WindowParams) => {
      setStartOpen(false);
      setContextMenu(null);

      // Focus existing single-instance dialogs if already open
      const singletons: AppId[] = [
        'display-properties',
        'sound-settings',
        'icon-explorer',
        'control-panel',
        'recycle-bin',
        'run-dialog',
        'help-dialog',
        'find-dialog',
        'shutdown-dialog',
      ];
      if (singletons.includes(appId)) {
        const existing = windows.find((w) => w.appId === appId);
        if (existing) {
          focusWindow(existing.id);
          return;
        }
      }

      const spec = APP_DEFAULTS[appId];
      const desktopBounds = desktopRef.current?.getBoundingClientRect();
      const deskW = desktopBounds?.width || 760;
      const deskH = desktopBounds?.height || 540;

      const offset = (windows.length % 7) * 22;
      const width = Math.min(spec.width, Math.max(240, deskW - 24));
      const height = Math.min(spec.height, Math.max(170, deskH - 24));
      const x = Math.max(8, Math.min(deskW - width - 8, 36 + offset));
      const y = Math.max(8, Math.min(deskH - height - 8, 22 + offset));

      const id = `${appId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const nextZ = ++zCounterRef.current;

      let title = spec.title;
      if (appId === 'notepad' && params?.fileId) {
        const f = vfsNodes.find((n) => n.id === params.fileId);
        if (f) title = `${f.name} - Notepad`;
      } else if (appId === 'file-explorer' && params?.folderId) {
        const f = vfsNodes.find((n) => n.id === params.folderId);
        if (f) title = `Exploring - ${f.name}`;
      }

      const newWin: Win98WindowState = {
        id,
        appId,
        title,
        iconUrl: spec.icon,
        x,
        y,
        width,
        height,
        minWidth: spec.minWidth,
        minHeight: spec.minHeight,
        zIndex: nextZ,
        minimized: false,
        maximized: false,
        resizable: spec.resizable,
        params,
      };

      setWindows((prev) => [...prev, newWin]);
      setActiveWindowId(id);
      playSchemeEvent('open', soundScheme, volume, muted);
    },
    [focusWindow, muted, soundScheme, vfsNodes, volume, windows]
  );

  const closeWindow = (winId: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== winId));
    if (activeWindowId === winId) setActiveWindowId(null);
    playSchemeEvent('close', soundScheme, volume, muted);
  };

  const minimizeWindow = (winId: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, minimized: true } : w))
    );
    if (activeWindowId === winId) setActiveWindowId(null);
    playSchemeEvent('minimize', soundScheme, volume, muted);
  };

  const toggleMaximizeWindow = (winId: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === winId ? { ...w, maximized: !w.maximized } : w))
    );
    playSchemeEvent('maximize', soundScheme, volume, muted);
  };

  const updateWindowRect = (
    winId: string,
    rect: Partial<Pick<Win98WindowState, 'x' | 'y' | 'width' | 'height'>>
  ) => {
    setWindows((prev) => prev.map((w) => (w.id === winId ? { ...w, ...rect } : w)));
  };

  const handleTaskClick = (winId: string) => {
    const win = windows.find((w) => w.id === winId);
    if (!win) return;
    if (win.minimized || activeWindowId !== winId) {
      focusWindow(winId);
    } else {
      minimizeWindow(winId);
    }
  };

  const handleOpenVfsNode = (node: VfsNode) => {
    if (node.type === 'drive' || node.type === 'folder' || node.type === 'root') {
      openApp('file-explorer', { folderId: node.id });
    } else if (node.mime === 'text/plain') {
      openApp('notepad', { fileId: node.id });
    } else if (node.mime === 'image/png') {
      openApp('paint', { imageDataUrl: node.content });
    } else if (node.mime === 'audio/wav') {
      openApp('sound-player', { soundUrl: node.targetUrl, soundTitle: node.name });
    } else if (node.mime === 'application/shortcut' && node.targetAppId) {
      openApp(node.targetAppId, node.targetUrl ? { url: node.targetUrl } : undefined);
    }
  };

  const handleCreateFolder = (parentId: string, name: string) => {
    const folder: VfsNode = {
      id: `folder-${Date.now()}`,
      name,
      type: 'folder',
      parentId,
      iconUrl: SHELL_ICONS.folderClosed,
      size: '',
      modified: new Date().toLocaleDateString(),
    };
    setVfsNodes((prev) => [...prev, folder]);
  };

  const handleSaveTextFile = (filename: string, content: string, existingId?: string) => {
    if (existingId) {
      setVfsNodes((prev) =>
        prev.map((n) =>
          n.id === existingId
            ? {
                ...n,
                name: filename,
                content,
                size: `${Math.max(1, Math.ceil(content.length / 1024))} KB`,
                modified: new Date().toLocaleDateString(),
              }
            : n
        )
      );
      return existingId;
    }
    const newId = `txt-${Date.now()}`;
    const node: VfsNode = {
      id: newId,
      name: filename,
      type: 'file',
      parentId: 'my-documents',
      iconUrl: SHELL_ICONS.notepad,
      mime: 'text/plain',
      content,
      size: `${Math.max(1, Math.ceil(content.length / 1024))} KB`,
      modified: new Date().toLocaleDateString(),
    };
    setVfsNodes((prev) => [...prev, node]);
    return newId;
  };

  const handleSavePaintImage = (filename: string, dataUrl: string) => {
    const node: VfsNode = {
      id: `img-${Date.now()}`,
      name: filename,
      type: 'file',
      parentId: 'my-documents',
      iconUrl: SHELL_ICONS.imageFile,
      mime: 'image/png',
      content: dataUrl,
      size: '24 KB',
      modified: new Date().toLocaleDateString(),
    };
    setVfsNodes((prev) => [...prev, node]);
  };

  const handleTrashNode = (id: string) => {
    setVfsNodes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, trashed: true, originalParentId: n.parentId } : n
      )
    );
  };

  const handleRestoreNode = (id: string) => {
    setVfsNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, trashed: false, parentId: n.originalParentId || 'my-documents' }
          : n
      )
    );
  };

  const handleEmptyRecycleBin = () => {
    setVfsNodes((prev) => prev.filter((n) => !n.trashed));
  };

  const handleGuestLogin = (name: string) => {
    setUsername(name);
    setPhase('DESKTOP');
    playAudioUrl(soundScheme.startup || WIN98_STARTUP_SOUND_URL, volume, muted);
  };

  const triggerShutdown = () => {
    stopManagedSound();
    setWindows([]);
    setStartOpen(false);
    setContextMenu(null);
    playAudioUrl(soundScheme.shutdown || WIN98_SHUTDOWN_SOUND_URL, volume, muted);
    setPhase('SHUTDOWN_SEQUENCE');
  };

  const triggerRestart = () => {
    stopManagedSound();
    setWindows([]);
    setStartOpen(false);
    setContextMenu(null);
    playAudioUrl(soundScheme.shutdown || WIN98_SHUTDOWN_SOUND_URL, volume, muted);
    setPhase('BOOT_VIDEO');
  };

  const trashedNodes = useMemo(() => vfsNodes.filter((n) => n.trashed), [vfsNodes]);
  const myDocumentsFiles = useMemo(
    () => vfsNodes.filter((n) => !n.trashed && n.parentId === 'my-documents' && n.type === 'file'),
    [vfsNodes]
  );

  const activeWallpaper = useMemo(
    () => WIN98_WALLPAPERS.find((w) => w.id === wallpaperId) || null,
    [wallpaperId]
  );

  const desktopBgStyle: React.CSSProperties = activeWallpaper
    ? {
        backgroundColor: '#008080',
        backgroundImage: `url("${activeWallpaper.url}")`,
        backgroundSize:
          wallpaperMode === 'stretch'
            ? '100% 100%'
            : wallpaperMode === 'tile'
            ? 'auto'
            : 'contain',
        backgroundRepeat: wallpaperMode === 'tile' ? 'repeat' : 'no-repeat',
        backgroundPosition: 'center',
      }
    : {
        backgroundColor: '#008080',
      };

  return (
    <div
      ref={bezelRef}
      className="w-screen h-screen bg-[#121316] flex flex-col items-center justify-center p-2 gap-1.5 overflow-hidden"
    >
      {/* Top Bezel Bar */}
      <div className="w-[min(96vw,calc((100vh-44px)*4/3))] flex items-center justify-between text-[#a6abb5] text-[11px] px-1 shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-bold text-[#e2e5ea]">Microsoft Windows 98</span>
          <span>4:3 Standard Display</span>
        </div>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="px-2.5 py-0.5 bg-[#23262d] hover:bg-[#313540] text-[#e2e5ea] border border-[#3a3f4b] text-[11px] cursor-pointer"
        >
          {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        </button>
      </div>

      {/* Strict 4:3 Viewport Frame (No CRT Scanlines) */}
      <div
        className="win98-root relative w-[min(96vw,calc((100vh-44px)*4/3))] h-[min(calc(100vh-44px),calc(96vw*3/4))] bg-black border-2 border-[#30343d] shadow-2xl overflow-hidden flex flex-col"
      >
        {phase === 'POWER_OFF' && (
          <PowerOffScreen onPowerOn={() => setPhase('BOOT_VIDEO')} />
        )}

        {phase === 'BOOT_VIDEO' && (
          <BootVideoScreen
            muted={muted}
            volume={volume}
            onComplete={() => setPhase('GUEST_LOGIN')}
          />
        )}

        {phase === 'GUEST_LOGIN' && (
          <GuestLoginDialog
            onLogin={handleGuestLogin}
            onCancel={() => setPhase('POWER_OFF')}
          />
        )}

        {(phase === 'SHUTDOWN_SEQUENCE' || phase === 'SHUTDOWN_DONE') && (
          <ShutdownSequence
            muted={muted}
            volume={volume}
            done={phase === 'SHUTDOWN_DONE'}
            onVideoEnd={() => setPhase('SHUTDOWN_DONE')}
            onRestart={() => setPhase('BOOT_VIDEO')}
          />
        )}

        {phase === 'DESKTOP' && (
          <>
            {/* Desktop Area */}
            <div
              ref={desktopRef}
              style={desktopBgStyle}
              onPointerDown={() => {
                setStartOpen(false);
                setContextMenu(null);
                setSelectedDesktopId(null);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                const rect = desktopRef.current?.getBoundingClientRect();
                if (!rect) return;
                setContextMenu({
                  x: Math.min(rect.width - 170, Math.max(4, e.clientX - rect.left)),
                  y: Math.min(rect.height - 150, Math.max(4, e.clientY - rect.top)),
                });
              }}
              className="flex-1 min-h-0 relative overflow-hidden"
            >
              {/* Desktop Icons Grid */}
              <div className="p-2 h-full flex flex-col flex-wrap content-start gap-2 w-fit">
                {DESKTOP_SHORTCUTS.map((sc) => {
                  const isSel = selectedDesktopId === sc.id;
                  const iconUrl =
                    sc.appId === 'recycle-bin'
                      ? trashedNodes.length > 0
                        ? SHELL_ICONS.recycleBinFull
                        : SHELL_ICONS.recycleBinEmpty
                      : sc.iconUrl;

                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setStartOpen(false);
                        setContextMenu(null);
                        setSelectedDesktopId(sc.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        openApp(sc.appId, sc.params);
                      }}
                      className="w-[74px] py-1 px-1 flex flex-col items-center gap-1 text-center focus:outline-none"
                    >
                      <img
                        src={iconUrl}
                        alt={sc.label}
                        className={`w-[32px] h-[32px] win98-pixel ${
                          isSel ? 'brightness-75 contrast-125' : ''
                        }`}
                      />
                      <span
                        className={`px-1 py-[1px] text-[11px] leading-tight break-words ${
                          isSel
                            ? 'bg-[#000080] text-white outline-1 outline-dotted outline-white'
                            : 'text-white drop-shadow-[1px_1px_0_rgba(0,0,0,0.95)]'
                        }`}
                      >
                        {sc.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Open Windows */}
              {windows.map((win) => (
                <Win98Window
                  key={win.id}
                  win={win}
                  isActive={win.id === activeWindowId}
                  desktopRef={desktopRef}
                  onFocus={() => focusWindow(win.id)}
                  onMinimize={() => minimizeWindow(win.id)}
                  onToggleMaximize={() => toggleMaximizeWindow(win.id)}
                  onClose={() => closeWindow(win.id)}
                  onUpdateRect={(rect) => updateWindowRect(win.id, rect)}
                >
                  {win.appId === 'file-explorer' && (
                    <FileExplorerApp
                      nodes={vfsNodes}
                      initialFolderId={win.params?.folderId || 'root'}
                      onOpenNode={handleOpenVfsNode}
                      onCreateFolder={handleCreateFolder}
                      onTrashNode={handleTrashNode}
                    />
                  )}
                  {win.appId === 'internet-explorer' && (
                    <InternetExplorerApp
                      initialUrl={win.params?.url}
                      onOpenApp={openApp}
                    />
                  )}
                  {win.appId === 'icon-explorer' && <IconExplorerApp />}
                  {win.appId === 'display-properties' && (
                    <DisplayPropertiesApp
                      currentWallpaperId={wallpaperId}
                      currentMode={wallpaperMode}
                      scheme={soundScheme}
                      volume={volume}
                      muted={muted}
                      onApply={applyWallpaper}
                      onUpdateScheme={updateSoundScheme}
                      onClose={() => closeWindow(win.id)}
                    />
                  )}
                  {win.appId === 'sound-settings' && (
                    <SoundSettingsApp
                      scheme={soundScheme}
                      volume={volume}
                      muted={muted}
                      onUpdateScheme={updateSoundScheme}
                      onClose={() => closeWindow(win.id)}
                    />
                  )}
                  {win.appId === 'sound-player' && (
                    <SoundPlayerApp
                      initialSoundUrl={win.params?.soundUrl}
                      initialSoundTitle={win.params?.soundTitle}
                      volume={volume}
                      muted={muted}
                      onVolumeChange={setVolume}
                    />
                  )}
                  {win.appId === 'paint' && (
                    <PaintApp
                      initialImageUrl={win.params?.imageDataUrl}
                      onSaveImage={handleSavePaintImage}
                    />
                  )}
                  {win.appId === 'notepad' && (
                    <NotepadApp
                      fileNode={
                        win.params?.fileId
                          ? vfsNodes.find((n) => n.id === win.params?.fileId)
                          : undefined
                      }
                      onSaveFile={handleSaveTextFile}
                    />
                  )}
                  {win.appId === 'calculator' && <CalculatorApp />}
                  {win.appId === 'control-panel' && (
                    <ControlPanelApp onOpenApp={openApp} />
                  )}
                  {win.appId === 'recycle-bin' && (
                    <RecycleBinApp
                      trashedNodes={trashedNodes}
                      onRestore={handleRestoreNode}
                      onEmpty={handleEmptyRecycleBin}
                    />
                  )}
                  {win.appId === 'run-dialog' && (
                    <RunDialogApp
                      onOpenApp={openApp}
                      onClose={() => closeWindow(win.id)}
                    />
                  )}
                  {win.appId === 'help-dialog' && (
                    <HelpDialogApp onClose={() => closeWindow(win.id)} />
                  )}
                  {win.appId === 'find-dialog' && (
                    <FindDialogApp
                      nodes={vfsNodes}
                      onOpenNode={handleOpenVfsNode}
                    />
                  )}
                  {win.appId === 'shutdown-dialog' && (
                    <ShutDownDialogApp
                      username={username}
                      onConfirmShutdown={triggerShutdown}
                      onConfirmRestart={triggerRestart}
                      onConfirmLogoff={() => {
                        setWindows([]);
                        setPhase('GUEST_LOGIN');
                      }}
                      onCancel={() => closeWindow(win.id)}
                    />
                  )}
                </Win98Window>
              ))}

              {/* Desktop Right-Click Context Menu */}
              {contextMenu && (
                <div
                  style={{ left: contextMenu.x, top: contextMenu.y }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute z-[9998] win98-outset p-[2px] w-[166px] text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      openApp('file-explorer', { folderId: 'root' });
                      setContextMenu(null);
                    }}
                    className="w-full px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                  >
                    Open File Explorer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      openApp('internet-explorer');
                      setContextMenu(null);
                    }}
                    className="w-full px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                  >
                    Open Internet Explorer
                  </button>
                  <div className="my-[2px] border-t border-[#808080] border-b border-b-white" />
                  <button
                    type="button"
                    onClick={() => {
                      openApp('notepad');
                      setContextMenu(null);
                    }}
                    className="w-full px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                  >
                    New Text Document
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      openApp('control-panel');
                      setContextMenu(null);
                    }}
                    className="w-full px-2.5 py-1 text-left hover:bg-[#000080] hover:text-white"
                  >
                    Control Panel
                  </button>
                  <div className="my-[2px] border-t border-[#808080] border-b border-b-white" />
                  <button
                    type="button"
                    onClick={() => {
                      openApp('display-properties');
                      setContextMenu(null);
                    }}
                    className="w-full px-2.5 py-1 text-left font-bold hover:bg-[#000080] hover:text-white"
                  >
                    Properties
                  </button>
                </div>
              )}

              {/* Start Menu */}
              {startOpen && (
                <StartMenu
                  username={username}
                  documents={myDocumentsFiles}
                  onOpenApp={openApp}
                  onOpenDoc={handleOpenVfsNode}
                  onLogOff={() => {
                    setWindows([]);
                    setPhase('GUEST_LOGIN');
                  }}
                  onClose={() => setStartOpen(false)}
                />
              )}
            </div>

            {/* Bottom Taskbar */}
            <Taskbar
              windows={windows}
              activeWindowId={activeWindowId}
              startOpen={startOpen}
              muted={muted}
              onToggleStart={() => {
                setContextMenu(null);
                setStartOpen((prev) => !prev);
              }}
              onOpenApp={openApp}
              onTaskClick={handleTaskClick}
              onToggleMute={() => setMuted((m) => !m)}
              onShowDesktop={() => {
                setWindows((prev) => prev.map((w) => ({ ...w, minimized: true })));
                setActiveWindowId(null);
                setStartOpen(false);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

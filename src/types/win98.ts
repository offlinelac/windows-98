export type OSPhase =
  | 'POWER_OFF'
  | 'BOOT_VIDEO'
  | 'GUEST_LOGIN'
  | 'DESKTOP'
  | 'SHUTDOWN_SEQUENCE'
  | 'SHUTDOWN_DONE';

export type AppId =
  | 'file-explorer'
  | 'internet-explorer'
  | 'icon-explorer'
  | 'display-properties'
  | 'sound-settings'
  | 'sound-player'
  | 'paint'
  | 'notepad'
  | 'calculator'
  | 'control-panel'
  | 'recycle-bin'
  | 'run-dialog'
  | 'help-dialog'
  | 'find-dialog'
  | 'shutdown-dialog';

export type WallpaperMode = 'stretch' | 'tile' | 'center';

export type SoundEventKey =
  | 'startup'
  | 'shutdown'
  | 'open'
  | 'close'
  | 'minimize'
  | 'maximize'
  | 'exclamation'
  | 'error';

export type SoundSchemeMap = Record<SoundEventKey, string>;

export interface WindowParams {
  folderId?: string;
  fileId?: string;
  url?: string;
  soundUrl?: string;
  soundTitle?: string;
  imageDataUrl?: string;
}

export interface Win98WindowState {
  id: string;
  appId: AppId;
  title: string;
  iconUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  resizable: boolean;
  params?: WindowParams;
}

export interface VfsNode {
  id: string;
  name: string;
  type: 'root' | 'drive' | 'folder' | 'file';
  parentId: string | null;
  iconUrl: string;
  content?: string;
  mime?: 'text/plain' | 'image/png' | 'audio/wav' | 'application/shortcut';
  targetAppId?: AppId;
  targetUrl?: string;
  size: string;
  modified: string;
  trashed?: boolean;
  originalParentId?: string | null;
}

export interface DesktopShortcut {
  id: string;
  label: string;
  iconUrl: string;
  appId: AppId;
  params?: WindowParams;
}

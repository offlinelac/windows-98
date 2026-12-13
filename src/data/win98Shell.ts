import { SoundEventKey, SoundSchemeMap } from '../types/win98';
import { WIN98_BASE_URL, WIN98_SOUNDS, getWin98IconUrl } from './win98Assets';

export const WIN98_STARTUP_VIDEO_URL = 'https://files.catbox.moe/wr9641.mp4';
export const WIN98_SHUTDOWN_VIDEO_URL = 'https://files.catbox.moe/wr9641.mp4';
export const WIN98_STARTUP_SOUND_URL =
  'https://www.myinstants.com/media/sounds/microsoft-windows-98-startup-soundmp3_160k.mp3';
export const WIN98_SHUTDOWN_SOUND_URL =
  'https://www.myinstants.com/media/sounds/windows-98-shutdown-sound.mp3';

export function shellIcon(filename: string): string {
  return `${WIN98_BASE_URL}icons/win98/png/${filename}.png`;
}

// Authentic icons sourced directly from win98icons.alexmeub.com / windowsicons.alexmeub.com
export const SHELL_ICONS = {
  myComputer: getWin98IconUrl('computer_explorer-3'),
  myDocuments: getWin98IconUrl('directory_open_file_mydocs-3'),
  networkNeighborhood: shellIcon('network_cool_two_pcs-0'),
  recycleBinEmpty: getWin98IconUrl('recycle_bin_empty-3'),
  recycleBinFull: getWin98IconUrl('recycle_bin_full-3'),
  internetExplorer: getWin98IconUrl('msie1-3'),
  fileExplorer: getWin98IconUrl('directory_closed-3'),
  folderClosed: getWin98IconUrl('directory_closed-3'),
  folderOpen: getWin98IconUrl('directory_open_file_mydocs-3'),
  notepad: getWin98IconUrl('notepad-3'),
  paint: getWin98IconUrl('mspaint_2-3'),
  calculator: shellIcon('calculator-0'),
  soundPlayer: getWin98IconUrl('media_player-0'),
  soundSettings: getWin98IconUrl('sndvol32_output'),
  loudspeaker: shellIcon('loudspeaker_rays-0'),
  loudspeakerMuted: shellIcon('loudspeaker_muted-0'),
  displayProperties: getWin98IconUrl('desktop-3'),
  iconExplorer: getWin98IconUrl('catalog-0'),
  controlPanel: getWin98IconUrl('settings_gear-3'),
  windowsFlag: getWin98IconUrl('windows-0'),
  windowsSlanted: getWin98IconUrl('windows_slanted-0'),
  shutDown: shellIcon('shut_down_normal-3'),
  shutDownComputer: shellIcon('shut_down_with_computer-0'),
  keyLogin: getWin98IconUrl('key_win-3'),
  helpBook: getWin98IconUrl('key_padlock_help'),
  findFiles: getWin98IconUrl('search_file_2-3'),
  runApp: getWin98IconUrl('appwiz_file-0'),
  hardDrive: getWin98IconUrl('hard_disk_drive_cool-3'),
  floppyDrive: getWin98IconUrl('hhctrl_icondisk350-0'),
  cdDrive: getWin98IconUrl('cd_drive-3'),
  textFile: getWin98IconUrl('message_file-0'),
  imageFile: getWin98IconUrl('paint_file-3'),
  audioFile: getWin98IconUrl('media_player_file-1'),
  briefcase: getWin98IconUrl('briefcase-3'),
  error: getWin98IconUrl('msg_error-1'),
  question: getWin98IconUrl('msg_question-1'),
  themes: getWin98IconUrl('themes-3'),
  fonts: getWin98IconUrl('directory_fonts-3'),
  webFile: getWin98IconUrl('web_file_set-3'),
  globe: getWin98IconUrl('connected_world-0'),
  acPlug: getWin98IconUrl('ac_plug-0'),
  xmlGear: getWin98IconUrl('xml_gear-1'),
};

function findSoundUrl(match: string, fallbackIdx: number): string {
  const found = WIN98_SOUNDS.find((s) =>
    s.title.toLowerCase().includes(match.toLowerCase())
  );
  return found?.url || WIN98_SOUNDS[fallbackIdx]?.url || '';
}

export const DEFAULT_SOUND_SCHEME: SoundSchemeMap = {
  startup: WIN98_STARTUP_SOUND_URL,
  shutdown: WIN98_SHUTDOWN_SOUND_URL,
  open: findSoundUrl('windows 98 open', 300),
  close: findSoundUrl('windows 98 close', 290),
  minimize: findSoundUrl('windows 98 minimize', 304),
  maximize: findSoundUrl('windows 98 maximize', 302),
  exclamation: findSoundUrl('windows 98 exclamation', 298),
  error: findSoundUrl('windows 98 critical stop', 295),
};

let activeAudio: HTMLAudioElement | null = null;

export function playAudioUrl(
  url: string,
  volume = 0.85,
  muted = false
): HTMLAudioElement | null {
  if (muted || !url) return null;
  try {
    const audio = new Audio(url);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.play().catch(() => {
      // Ignore autoplay blocks gracefully
    });
    return audio;
  } catch {
    return null;
  }
}

export function playSchemeEvent(
  event: SoundEventKey,
  scheme: SoundSchemeMap,
  volume: number,
  muted: boolean
) {
  const url = scheme[event];
  if (url) {
    playAudioUrl(url, volume, muted);
  }
}

export function playManagedSound(
  url: string,
  volume: number,
  muted: boolean,
  onEnded?: () => void
): HTMLAudioElement | null {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  if (muted || !url) return null;
  try {
    const audio = new Audio(url);
    audio.volume = Math.max(0, Math.min(1, volume));
    if (onEnded) {
      audio.addEventListener('ended', onEnded);
      audio.addEventListener('error', onEnded);
    }
    audio.play().catch(() => {
      if (onEnded) onEnded();
    });
    activeAudio = audio;
    return audio;
  } catch {
    if (onEnded) onEnded();
    return null;
  }
}

export function stopManagedSound() {
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
}

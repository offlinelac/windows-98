import React, { useState } from 'react';
import { WIN98_ICONS, WIN98_SOUNDS, WIN98_WALLPAPERS } from '../data/win98Assets';
import { SHELL_ICONS } from '../data/win98Shell';
import { AppId, VfsNode, WindowParams } from '../types/win98';

export const ControlPanelApp: React.FC<{
  onOpenApp: (appId: AppId, params?: WindowParams) => void;
}> = ({ onOpenApp }) => {
  const items: Array<{ label: string; desc: string; icon: string; appId: AppId }> = [
    {
      label: 'Display',
      desc: `Wallpapers (${WIN98_WALLPAPERS.length})`,
      icon: SHELL_ICONS.displayProperties,
      appId: 'display-properties',
    },
    {
      label: 'Sounds',
      desc: `Sound Gallery (${WIN98_SOUNDS.length})`,
      icon: SHELL_ICONS.soundSettings,
      appId: 'sound-settings',
    },
    {
      label: 'Icons',
      desc: `Icon Explorer (${WIN98_ICONS.length})`,
      icon: SHELL_ICONS.iconExplorer,
      appId: 'icon-explorer',
    },
    {
      label: 'Internet Options',
      desc: 'Internet Explorer',
      icon: SHELL_ICONS.internetExplorer,
      appId: 'internet-explorer',
    },
    {
      label: 'System Info',
      desc: 'Windows 98 Help',
      icon: SHELL_ICONS.myComputer,
      appId: 'help-dialog',
    },
  ];

  return (
    <div className="flex-1 flex flex-col bg-white win98-inset m-[2px] p-3 overflow-auto win98-scroll">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            onDoubleClick={() => onOpenApp(item.appId)}
            onClick={() => onOpenApp(item.appId)}
            className="flex flex-col items-center p-2 gap-1 text-center hover:bg-[#000080] hover:text-white group"
          >
            <img src={item.icon} alt="" className="w-8 h-8 win98-pixel" />
            <span className="text-[11px] font-bold leading-tight">{item.label}</span>
            <span className="text-[10px] text-[#555555] group-hover:text-[#dfdfdf]">
              {item.desc}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export const RecycleBinApp: React.FC<{
  trashedNodes: VfsNode[];
  onRestore: (id: string) => void;
  onEmpty: () => void;
}> = ({ trashedNodes, onRestore, onEmpty }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-2 py-1 flex items-center gap-2 border-b border-[#808080]">
        <button
          type="button"
          disabled={trashedNodes.length === 0}
          onClick={onEmpty}
          className="win98-btn px-2.5 py-0.5 text-[11px]"
        >
          Empty Recycle Bin
        </button>
        <button
          type="button"
          disabled={!selectedId}
          onClick={() => {
            if (selectedId) {
              onRestore(selectedId);
              setSelectedId(null);
            }
          }}
          className="win98-btn px-2.5 py-0.5 text-[11px]"
        >
          Restore Selected
        </button>
      </div>
      <div className="flex-1 bg-white win98-inset m-[2px] p-2 overflow-auto win98-scroll">
        {trashedNodes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#808080] gap-2">
            <img src={SHELL_ICONS.recycleBinEmpty} alt="" className="w-8 h-8 win98-pixel" />
            <span>Recycle Bin is empty.</span>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {trashedNodes.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                onDoubleClick={() => onRestore(n.id)}
                className={`flex flex-col items-center p-1.5 gap-1 text-center ${
                  selectedId === n.id ? 'bg-[#000080] text-white' : 'text-black'
                }`}
              >
                <img src={n.iconUrl} alt="" className="w-8 h-8 win98-pixel" />
                <span className="text-[11px] break-all">{n.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="win98-inset-panel px-2 py-0.5 text-[11px]">
        {trashedNodes.length} object(s)
      </div>
    </div>
  );
};

export const RunDialogApp: React.FC<{
  onOpenApp: (appId: AppId, params?: WindowParams) => void;
  onClose: () => void;
}> = ({ onOpenApp, onClose }) => {
  const [cmd, setCmd] = useState('explorer');
  const [error, setError] = useState('');

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    const q = cmd.trim().toLowerCase();
    const map: Record<string, AppId> = {
      explorer: 'file-explorer',
      'file explorer': 'file-explorer',
      iexplore: 'internet-explorer',
      ie: 'internet-explorer',
      notepad: 'notepad',
      mspaint: 'paint',
      paint: 'paint',
      calc: 'calculator',
      calculator: 'calculator',
      icons: 'icon-explorer',
      display: 'display-properties',
      desk: 'display-properties',
      sounds: 'sound-settings',
      sndvol32: 'sound-player',
      mplayer: 'sound-player',
      control: 'control-panel',
    };

    if (map[q]) {
      onOpenApp(map[q]);
      onClose();
    } else if (q.startsWith('http://') || q.startsWith('https://')) {
      onOpenApp('internet-explorer', { url: cmd.trim() });
      onClose();
    } else {
      setError(`Cannot find '${cmd}'. Try: explorer, iexplore, notepad, mspaint, calc, control, display.`);
    }
  };

  return (
    <form onSubmit={handleRun} className="p-3 flex flex-col gap-3 flex-1">
      <div className="flex items-start gap-3">
        <img src={SHELL_ICONS.runApp} alt="" className="w-8 h-8 win98-pixel shrink-0" />
        <p className="text-[11px] leading-snug">
          Type the name of a program, folder, document, or Internet resource, and Windows will open it for you.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor="win98-run-input" className="text-[11px] shrink-0">
          <u>O</u>pen:
        </label>
        <input
          id="win98-run-input"
          type="text"
          value={cmd}
          onChange={(e) => {
            setCmd(e.target.value);
            setError('');
          }}
          autoFocus
          className="win98-inset flex-1 px-1.5 py-1 text-[11px] bg-white outline-none"
        />
      </div>
      {error && <p className="text-[11px] text-[#800000]">{error}</p>}
      <div className="mt-auto flex justify-end gap-2">
        <button type="submit" className="win98-btn px-4 py-1 text-[11px] font-bold">
          OK
        </button>
        <button type="button" onClick={onClose} className="win98-btn px-4 py-1 text-[11px]">
          Cancel
        </button>
      </div>
    </form>
  );
};

export const FindDialogApp: React.FC<{
  nodes: VfsNode[];
  onOpenNode: (node: VfsNode) => void;
}> = ({ nodes, onOpenNode }) => {
  const [query, setQuery] = useState('');
  const results = nodes.filter(
    (n) => !n.trashed && n.type !== 'root' && n.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col p-2 gap-2 min-h-0">
      <div className="flex items-center gap-2">
        <img src={SHELL_ICONS.findFiles} alt="" className="w-5 h-5 win98-pixel shrink-0" />
        <label htmlFor="win98-find-input" className="text-[11px] shrink-0">
          <u>N</u>amed:
        </label>
        <input
          id="win98-find-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search files or folders..."
          className="win98-inset flex-1 px-1.5 py-1 text-[11px] bg-white outline-none"
        />
      </div>
      <div className="flex-1 bg-white win98-inset overflow-auto win98-scroll">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-[#c0c0c0] border-b border-[#808080]">
              <th className="px-2 py-1 font-normal border-r border-[#808080]">Name</th>
              <th className="px-2 py-1 font-normal border-r border-[#808080]">Type</th>
              <th className="px-2 py-1 font-normal">Size</th>
            </tr>
          </thead>
          <tbody>
            {results.map((node) => (
              <tr
                key={node.id}
                onDoubleClick={() => onOpenNode(node)}
                onClick={() => onOpenNode(node)}
                className="hover:bg-[#000080] hover:text-white cursor-pointer"
              >
                <td className="px-2 py-1 flex items-center gap-1.5">
                  <img src={node.iconUrl} alt="" className="w-4 h-4 win98-pixel" />
                  <span>{node.name}</span>
                </td>
                <td className="px-2 py-1 capitalize">{node.type}</td>
                <td className="px-2 py-1 tabular-nums">{node.size || '--'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="win98-inset-panel px-2 py-0.5 text-[11px]">
        {results.length} file(s) found
      </div>
    </div>
  );
};

export const HelpDialogApp: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="flex-1 flex flex-col p-3 gap-3">
    <div className="flex items-start gap-3">
      <img src={SHELL_ICONS.windowsFlag} alt="" className="w-10 h-10 win98-pixel shrink-0" />
      <div className="text-[11px] space-y-1.5">
        <p className="font-bold text-[12px]">Microsoft Windows 98 (1998)</p>
        <p>Licensed to: Guest</p>
        <p>System Assets Loaded:</p>
        <ul className="list-disc pl-4 space-y-0.5">
          <li>{WIN98_ICONS.length} Windows 98 Icons (ac_plug to xml_gear)</li>
          <li>{WIN98_WALLPAPERS.length} Classic Wallpapers</li>
          <li>{WIN98_SOUNDS.length} System Sounds</li>
        </ul>
      </div>
    </div>
    <div className="win98-inset p-2 bg-white text-[11px] flex-1 overflow-auto win98-scroll space-y-1">
      <p className="font-bold">Quick Tips:</p>
      <p>- Double-click desktop icons or click Quick Launch on the taskbar.</p>
      <p>- Open Display Properties to switch any of the 35 classic wallpapers.</p>
      <p>- Open Icon Explorer to inspect all 737 authentic Windows 98 icons.</p>
      <p>- Open Sound Settings to audition and assign all 315 Windows 98 sounds.</p>
    </div>
    <div className="flex justify-end">
      <button type="button" onClick={onClose} className="win98-btn px-5 py-1 text-[11px] font-bold">
        OK
      </button>
    </div>
  </div>
);

export const ShutDownDialogApp: React.FC<{
  username: string;
  onConfirmShutdown: () => void;
  onConfirmRestart: () => void;
  onConfirmLogoff: () => void;
  onCancel: () => void;
}> = ({ username, onConfirmShutdown, onConfirmRestart, onConfirmLogoff, onCancel }) => {
  const [mode, setMode] = useState<'shutdown' | 'restart' | 'logoff'>('shutdown');

  const handleOk = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'shutdown') onConfirmShutdown();
    else if (mode === 'restart') onConfirmRestart();
    else onConfirmLogoff();
  };

  return (
    <form onSubmit={handleOk} className="p-3 flex flex-col gap-3 flex-1">
      <div className="flex items-start gap-3">
        <img
          src={SHELL_ICONS.shutDownComputer}
          alt=""
          className="w-8 h-8 win98-pixel shrink-0"
        />
        <div className="flex-1">
          <p className="text-[11px] mb-2 font-bold">
            What do you want the computer to do?
          </p>
          <div className="flex flex-col gap-1.5 text-[11px]">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="shutdown-mode"
                checked={mode === 'shutdown'}
                onChange={() => setMode('shutdown')}
              />
              <span><u>S</u>hut down</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="shutdown-mode"
                checked={mode === 'restart'}
                onChange={() => setMode('restart')}
              />
              <span><u>R</u>estart</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="shutdown-mode"
                checked={mode === 'logoff'}
                onChange={() => setMode('logoff')}
              />
              <span>Log off {username}</span>
            </label>
          </div>
        </div>
      </div>
      <div className="mt-auto flex justify-end gap-2">
        <button type="submit" className="win98-btn px-4 py-1 text-[11px] font-bold">
          OK
        </button>
        <button type="button" onClick={onCancel} className="win98-btn px-4 py-1 text-[11px]">
          Cancel
        </button>
      </div>
    </form>
  );
};

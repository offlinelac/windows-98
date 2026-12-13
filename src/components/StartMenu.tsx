import React, { useState } from 'react';
import { SHELL_ICONS } from '../data/win98Shell';
import { AppId, VfsNode, WindowParams } from '../types/win98';

interface StartMenuProps {
  username: string;
  documents: VfsNode[];
  onOpenApp: (appId: AppId, params?: WindowParams) => void;
  onOpenDoc: (node: VfsNode) => void;
  onLogOff: () => void;
  onClose: () => void;
}

type SubmenuId = 'programs' | 'accessories' | 'documents' | 'settings' | null;

export const StartMenu: React.FC<StartMenuProps> = ({
  username,
  documents,
  onOpenApp,
  onOpenDoc,
  onLogOff,
  onClose,
}) => {
  const [hovered, setHovered] = useState<SubmenuId>(null);
  const [progNested, setProgNested] = useState<'accessories' | null>(null);

  const launch = (appId: AppId, params?: WindowParams) => {
    onOpenApp(appId, params);
    onClose();
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute bottom-[28px] left-[2px] z-[10000] win98-outset p-[2px] flex select-none"
    >
      {/* Left Vertical Windows 98 Banner */}
      <div className="w-[22px] bg-gradient-to-t from-[#000080] via-[#0000a8] to-[#1084d0] flex items-end justify-center pb-2 shrink-0">
        <span
          className="text-white font-bold text-[14px] tracking-tight whitespace-nowrap"
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
          }}
        >
          Windows<span className="font-normal">98</span>
        </span>
      </div>

      {/* Main Menu Items */}
      <div className="w-[172px] py-[2px] flex flex-col">
        {/* Programs */}
        <div
          onMouseEnter={() => {
            setHovered('programs');
            setProgNested(null);
          }}
          className="relative"
        >
          <button
            type="button"
            onClick={() => setHovered(hovered === 'programs' ? null : 'programs')}
            className={`w-full px-2 py-[5px] flex items-center justify-between text-left text-[11px] ${
              hovered === 'programs' ? 'bg-[#000080] text-white' : 'text-black'
            }`}
          >
            <span className="flex items-center gap-2">
              <img src={SHELL_ICONS.fileExplorer} alt="" className="w-5 h-5 win98-pixel" />
              <span><u>P</u>rograms</span>
            </span>
            <span className="text-[9px]">&#9654;</span>
          </button>

          {hovered === 'programs' && (
            <div className="absolute left-full top-0 ml-[1px] win98-outset p-[2px] w-[178px] z-[10001]">
              {/* Accessories submenu */}
              <div
                onMouseEnter={() => setProgNested('accessories')}
                className="relative"
              >
                <button
                  type="button"
                  onClick={() => setProgNested(progNested === 'accessories' ? null : 'accessories')}
                  className={`w-full px-2 py-[4px] flex items-center justify-between text-left text-[11px] ${
                    progNested === 'accessories' ? 'bg-[#000080] text-white' : 'text-black'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <img src={SHELL_ICONS.folderClosed} alt="" className="w-4 h-4 win98-pixel" />
                    <span>Accessories</span>
                  </span>
                  <span className="text-[9px]">&#9654;</span>
                </button>
                {progNested === 'accessories' && (
                  <div className="absolute left-full top-0 ml-[1px] win98-outset p-[2px] w-[162px] z-[10002]">
                    <MenuButton
                      icon={SHELL_ICONS.paint}
                      label="Paint"
                      onClick={() => launch('paint')}
                    />
                    <MenuButton
                      icon={SHELL_ICONS.notepad}
                      label="Notepad"
                      onClick={() => launch('notepad')}
                    />
                    <MenuButton
                      icon={SHELL_ICONS.calculator}
                      label="Calculator"
                      onClick={() => launch('calculator')}
                    />
                    <MenuButton
                      icon={SHELL_ICONS.soundPlayer}
                      label="Sound Player"
                      onClick={() => launch('sound-player')}
                    />
                  </div>
                )}
              </div>

              <div className="my-[2px] border-t border-[#808080] border-b border-b-white" />

              <MenuButton
                icon={SHELL_ICONS.fileExplorer}
                label="Windows Explorer"
                onClick={() => launch('file-explorer', { folderId: 'root' })}
              />
              <MenuButton
                icon={SHELL_ICONS.internetExplorer}
                label="Internet Explorer"
                onClick={() => launch('internet-explorer')}
              />
            </div>
          )}
        </div>

        {/* Documents */}
        <div
          onMouseEnter={() => setHovered('documents')}
          className="relative"
        >
          <button
            type="button"
            onClick={() => setHovered(hovered === 'documents' ? null : 'documents')}
            className={`w-full px-2 py-[5px] flex items-center justify-between text-left text-[11px] ${
              hovered === 'documents' ? 'bg-[#000080] text-white' : 'text-black'
            }`}
          >
            <span className="flex items-center gap-2">
              <img src={SHELL_ICONS.myDocuments} alt="" className="w-5 h-5 win98-pixel" />
              <span><u>D</u>ocuments</span>
            </span>
            <span className="text-[9px]">&#9654;</span>
          </button>

          {hovered === 'documents' && (
            <div className="absolute left-full top-0 ml-[1px] win98-outset p-[2px] w-[170px] z-[10001]">
              {documents.length === 0 ? (
                <div className="px-2 py-1 text-[11px] text-[#808080]">(Empty)</div>
              ) : (
                documents.map((doc) => (
                  <MenuButton
                    key={doc.id}
                    icon={doc.iconUrl}
                    label={doc.name}
                    onClick={() => {
                      onOpenDoc(doc);
                      onClose();
                    }}
                  />
                ))
              )}
            </div>
          )}
        </div>

        {/* Settings */}
        <div
          onMouseEnter={() => setHovered('settings')}
          className="relative"
        >
          <button
            type="button"
            onClick={() => setHovered(hovered === 'settings' ? null : 'settings')}
            className={`w-full px-2 py-[5px] flex items-center justify-between text-left text-[11px] ${
              hovered === 'settings' ? 'bg-[#000080] text-white' : 'text-black'
            }`}
          >
            <span className="flex items-center gap-2">
              <img src={SHELL_ICONS.controlPanel} alt="" className="w-5 h-5 win98-pixel" />
              <span><u>S</u>ettings</span>
            </span>
            <span className="text-[9px]">&#9654;</span>
          </button>

          {hovered === 'settings' && (
            <div className="absolute left-full top-0 ml-[1px] win98-outset p-[2px] w-[178px] z-[10001]">
              <MenuButton
                icon={SHELL_ICONS.controlPanel}
                label="Control Panel"
                onClick={() => launch('control-panel')}
              />
              <MenuButton
                icon={SHELL_ICONS.displayProperties}
                label="Display Properties"
                onClick={() => launch('display-properties')}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onMouseEnter={() => setHovered(null)}
          onClick={() => launch('find-dialog')}
          className="w-full px-2 py-[5px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
        >
          <img src={SHELL_ICONS.findFiles} alt="" className="w-5 h-5 win98-pixel" />
          <span><u>F</u>ind</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => setHovered(null)}
          onClick={() => launch('help-dialog')}
          className="w-full px-2 py-[5px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
        >
          <img src={SHELL_ICONS.helpBook} alt="" className="w-5 h-5 win98-pixel" />
          <span><u>H</u>elp</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => setHovered(null)}
          onClick={() => launch('run-dialog')}
          className="w-full px-2 py-[5px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
        >
          <img src={SHELL_ICONS.runApp} alt="" className="w-5 h-5 win98-pixel" />
          <span><u>R</u>un...</span>
        </button>

        <div className="my-[2px] border-t border-[#808080] border-b border-b-white" />

        <button
          type="button"
          onMouseEnter={() => setHovered(null)}
          onClick={() => {
            onLogOff();
            onClose();
          }}
          className="w-full px-2 py-[5px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
        >
          <img src={SHELL_ICONS.keyLogin} alt="" className="w-5 h-5 win98-pixel" />
          <span>Log Off {username}...</span>
        </button>

        <button
          type="button"
          onMouseEnter={() => setHovered(null)}
          onClick={() => launch('shutdown-dialog')}
          className="w-full px-2 py-[5px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
        >
          <img src={SHELL_ICONS.shutDown} alt="" className="w-5 h-5 win98-pixel" />
          <span>Sh<u>u</u>t Down...</span>
        </button>
      </div>
    </div>
  );
};

interface MenuButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
}

const MenuButton: React.FC<MenuButtonProps> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full px-2 py-[4px] flex items-center gap-2 text-left text-[11px] text-black hover:bg-[#000080] hover:text-white"
  >
    <img src={icon} alt="" className="w-4 h-4 win98-pixel shrink-0" />
    <span className="truncate">{label}</span>
  </button>
);

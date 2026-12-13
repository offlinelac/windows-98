import React, { useState } from 'react';
import { SHELL_ICONS } from '../data/win98Shell';

interface GuestLoginDialogProps {
  onLogin: (username: string) => void;
  onCancel: () => void;
}

export const GuestLoginDialog: React.FC<GuestLoginDialogProps> = ({
  onLogin,
  onCancel,
}) => {
  const [username, setUsername] = useState('Guest');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = username.trim() || 'Guest';
    onLogin(cleanName);
  };

  return (
    <div className="w-full h-full bg-[#008080] flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="win98-outset w-[400px] max-w-full p-[3px]"
      >
        <div className="win98-titlebar-active px-2 py-1 flex items-center justify-between mb-3">
          <span className="font-bold text-[11px]">Welcome to Windows</span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="win98-btn w-[16px] h-[14px] flex items-center justify-center text-[10px] font-bold leading-none"
          >
            x
          </button>
        </div>

        <div className="px-3 pb-3 flex items-start gap-4">
          <img
            src={SHELL_ICONS.keyLogin}
            alt="Windows Logon"
            className="w-10 h-10 win98-pixel shrink-0 mt-1"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] mb-3 text-black">
              Type a user name and password to log on to Windows 98.
            </p>
            <div className="grid grid-cols-[76px_1fr] items-center gap-y-2 gap-x-2 mb-3">
              <label htmlFor="win98-user" className="text-[11px] text-black">
                <u>U</u>ser name:
              </label>
              <input
                id="win98-user"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
                className="win98-inset px-1.5 py-1 text-[11px] text-black bg-white outline-none w-full"
              />
              <label htmlFor="win98-pass" className="text-[11px] text-black">
                <u>P</u>assword:
              </label>
              <input
                id="win98-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=""
                className="win98-inset px-1.5 py-1 text-[11px] text-black bg-white outline-none w-full"
              />
            </div>
            <p className="text-[10px] text-[#404040]">
              Log on as <strong>Guest</strong> (no password required).
            </p>
          </div>
          <div className="flex flex-col gap-1.5 shrink-0 w-[74px]">
            <button
              type="submit"
              className="win98-btn py-1 px-2 text-[11px] font-bold"
            >
              OK
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="win98-btn py-1 px-2 text-[11px]"
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

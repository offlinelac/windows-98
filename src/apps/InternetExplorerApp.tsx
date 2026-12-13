import React, { useState } from 'react';
import { WIN98_ICONS, WIN98_SOUNDS, WIN98_WALLPAPERS } from '../data/win98Assets';
import { SHELL_ICONS } from '../data/win98Shell';
import { AppId, WindowParams } from '../types/win98';

interface InternetExplorerAppProps {
  initialUrl?: string;
  onOpenApp: (appId: AppId, params?: WindowParams) => void;
}

const BOOKMARKS = [
  { title: 'Windows 98 Home', url: 'http://home.microsoft.com/1998' },
  { title: 'Win98 Icons Archive', url: 'http://win98icons.alexmeub.com/' },
  { title: '98 Web Directory', url: 'http://directory.yahoo.com/1998' },
  { title: 'Wikipedia (Live)', url: 'https://en.wikipedia.org/wiki/Windows_98' },
];

export const InternetExplorerApp: React.FC<InternetExplorerAppProps> = ({
  initialUrl = 'http://home.microsoft.com/1998',
  onOpenApp,
}) => {
  const [history, setHistory] = useState<string[]>([initialUrl]);
  const [histIdx, setHistIdx] = useState(0);
  const [addressInput, setAddressInput] = useState(initialUrl);
  const [iframeFailed, setIframeFailed] = useState(false);

  const currentUrl = history[histIdx] || 'http://home.microsoft.com/1998';

  const navigate = (rawUrl: string) => {
    let url = rawUrl.trim();
    if (!url) return;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }
    const next = history.slice(0, histIdx + 1);
    next.push(url);
    setHistory(next);
    setHistIdx(next.length - 1);
    setAddressInput(url);
    setIframeFailed(false);
  };

  const goBack = () => {
    if (histIdx > 0) {
      const nextIdx = histIdx - 1;
      setHistIdx(nextIdx);
      setAddressInput(history[nextIdx]);
      setIframeFailed(false);
    }
  };

  const goForward = () => {
    if (histIdx < history.length - 1) {
      const nextIdx = histIdx + 1;
      setHistIdx(nextIdx);
      setAddressInput(history[nextIdx]);
      setIframeFailed(false);
    }
  };

  const isBuiltinHome = currentUrl === 'http://home.microsoft.com/1998';
  const isWin98Icons =
    currentUrl.includes('win98icons.alexmeub.com') ||
    currentUrl.includes('windowsicons.alexmeub.com');
  const isDirectory = currentUrl === 'http://directory.yahoo.com/1998';

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Menu Bar */}
      <div className="px-1.5 py-[2px] flex items-center justify-between border-b border-[#808080] text-[11px]">
        <div className="flex items-center gap-3">
          <span><u>F</u>ile</span>
          <span><u>E</u>dit</span>
          <span><u>V</u>iew</span>
          <span><u>G</u>o</span>
          <span>F<u>a</u>vorites</span>
          <span><u>H</u>elp</span>
        </div>
        <img
          src={SHELL_ICONS.windowsFlag}
          alt=""
          className="w-[14px] h-[14px] win98-pixel"
        />
      </div>

      {/* Navigation Toolbar */}
      <div className="px-1.5 py-1 flex items-center gap-1 border-b border-[#808080] flex-wrap">
        <button
          type="button"
          onClick={goBack}
          disabled={histIdx <= 0}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={goForward}
          disabled={histIdx >= history.length - 1}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Forward
        </button>
        <button
          type="button"
          onClick={() => navigate(currentUrl)}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={() => navigate('http://home.microsoft.com/1998')}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Home
        </button>
        <div className="h-4 w-[1px] bg-[#808080] mx-1" />
        {BOOKMARKS.map((bm) => (
          <button
            key={bm.url}
            type="button"
            onClick={() => navigate(bm.url)}
            className="win98-btn px-2 py-0.5 text-[10px]"
          >
            {bm.title}
          </button>
        ))}
      </div>

      {/* Address Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigate(addressInput);
        }}
        className="px-1.5 py-1 flex items-center gap-2 border-b border-[#808080]"
      >
        <span className="text-[11px] text-[#404040] shrink-0">Address</span>
        <div className="win98-inset flex-1 bg-white flex items-center px-1.5 py-[2px] gap-1.5">
          <img
            src={SHELL_ICONS.internetExplorer}
            alt=""
            className="w-[14px] h-[14px] win98-pixel shrink-0"
          />
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            className="w-full text-[11px] bg-white outline-none text-black"
          />
        </div>
        <button type="submit" className="win98-btn px-3 py-0.5 text-[11px] font-bold">
          Go
        </button>
      </form>

      {/* Viewport */}
      <div className="flex-1 min-h-0 bg-white win98-inset m-[2px] overflow-auto win98-scroll">
        {isBuiltinHome ? (
          <div className="p-4 text-black space-y-4 max-w-[660px] mx-auto">
            <div className="bg-[#000080] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={SHELL_ICONS.internetExplorer} alt="" className="w-8 h-8 win98-pixel" />
                <div>
                  <h1 className="text-[15px] font-bold">Microsoft Internet Explorer 4.0</h1>
                  <p className="text-[11px] text-[#dfdfdf]">Windows 98 Welcome Portal (1998)</p>
                </div>
              </div>
              <img src={SHELL_ICONS.globe} alt="" className="w-8 h-8 win98-pixel" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-[#808080] p-3 bg-[#f5f5f5]">
                <h2 className="font-bold text-[12px] text-[#000080] mb-2">
                  Explore System Archives
                </h2>
                <ul className="space-y-1.5 text-[11px]">
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenApp('display-properties')}
                      className="text-[#0000ee] underline text-left"
                    >
                      Open Display Properties ({WIN98_WALLPAPERS.length} Wallpapers, {WIN98_ICONS.length} Icons, {WIN98_SOUNDS.length} Sounds)
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onOpenApp('control-panel')}
                      className="text-[#0000ee] underline text-left"
                    >
                      Open Control Panel (Display, Sounds &amp; Icons)
                    </button>
                  </li>
                </ul>
              </div>

              <div className="border border-[#808080] p-3 bg-[#f5f5f5]">
                <h2 className="font-bold text-[12px] text-[#000080] mb-2">
                  Featured 1998 Bookmarks
                </h2>
                <ul className="space-y-1.5 text-[11px]">
                  {BOOKMARKS.map((bm) => (
                    <li key={bm.url}>
                      <button
                        type="button"
                        onClick={() => navigate(bm.url)}
                        className="text-[#0000ee] underline text-left"
                      >
                        {bm.title} ({bm.url})
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border border-[#808080] p-3 bg-[#ffffe1] text-[11px]">
              <strong>Tip:</strong> Enter any URL in the Address bar above to browse inside Internet Explorer, or open the Win98 Icons Archive bookmark to preview icons, wallpapers, and sounds directly.
            </div>
          </div>
        ) : isWin98Icons ? (
          <div className="p-4 text-black space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#000080] pb-2">
              <div className="flex items-center gap-2">
                <img src={SHELL_ICONS.iconExplorer} alt="" className="w-7 h-7 win98-pixel" />
                <div>
                  <h1 className="text-[14px] font-bold text-[#000080]">
                    Windows 98 Icons Archive (win98icons.alexmeub.com)
                  </h1>
                  <p className="text-[11px] text-[#404040]">
                    {WIN98_ICONS.length} Icons · {WIN98_WALLPAPERS.length} Wallpapers · {WIN98_SOUNDS.length} Sounds
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenApp('control-panel')}
                className="win98-btn px-3 py-1 text-[11px] font-bold"
              >
                Open in Control Panel
              </button>
            </div>

            <p className="text-[11px]">
              Previewing sample icons from the complete {WIN98_ICONS.length}-icon set:
            </p>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 border border-[#c0c0c0] p-2 bg-[#f8f8f8]">
              {WIN98_ICONS.slice(0, 32).map((ic) => (
                <div key={ic.id} className="flex flex-col items-center p-1 text-center">
                  <img src={ic.url} alt={ic.title} className="w-8 h-8 win98-pixel" />
                  <span className="text-[9px] truncate w-full mt-1">{ic.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : isDirectory ? (
          <div className="p-4 text-black space-y-3 max-w-[620px] mx-auto">
            <h1 className="text-[16px] font-bold text-[#800000] border-b border-[#808080] pb-1">
              1998 Web Directory
            </h1>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div>
                <p className="font-bold text-[#000080]">Computers &amp; Internet</p>
                <p>Windows 98, Internet Explorer, Classic Shareware</p>
              </div>
              <div>
                <p className="font-bold text-[#000080]">Accessories &amp; Tools</p>
                <p>Paint, Notepad, Calculator, Sound Player</p>
              </div>
              <div>
                <p className="font-bold text-[#000080]">Reference</p>
                <button
                  type="button"
                  onClick={() => navigate('https://en.wikipedia.org/wiki/Windows_98')}
                  className="text-[#0000ee] underline"
                >
                  Wikipedia: Windows 98
                </button>
              </div>
              <div>
                <p className="font-bold text-[#000080]">System Assets</p>
                <button
                  type="button"
                  onClick={() => navigate('http://win98icons.alexmeub.com/')}
                  className="text-[#0000ee] underline"
                >
                  win98icons.alexmeub.com
                </button>
              </div>
            </div>
          </div>
        ) : iframeFailed ? (
          <div className="p-6 text-center space-y-2 text-[11px]">
            <img src={SHELL_ICONS.error} alt="" className="w-8 h-8 win98-pixel mx-auto" />
            <p className="font-bold">The page cannot be displayed inside the frame.</p>
            <p className="text-[#404040]">
              This website prevents embedding via frame security headers.
            </p>
            <button
              type="button"
              onClick={() => navigate('http://home.microsoft.com/1998')}
              className="win98-btn px-3 py-1"
            >
              Return Home
            </button>
          </div>
        ) : (
          <iframe
            title="Internet Explorer Frame"
            src={currentUrl}
            onError={() => setIframeFailed(true)}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        )}
      </div>

      {/* Status Bar */}
      <div className="win98-inset-panel px-2 py-0.5 flex items-center justify-between text-[11px] shrink-0">
        <span className="truncate">{currentUrl}</span>
        <span className="flex items-center gap-1 shrink-0">
          <img src={SHELL_ICONS.globe} alt="" className="w-3.5 h-3.5 win98-pixel" />
          <span>Internet</span>
        </span>
      </div>
    </div>
  );
};

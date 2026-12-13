import React, { useMemo, useState } from 'react';
import { WIN98_ICONS, Win98IconEntry } from '../data/win98Assets';

const PAGE_SIZE = 100;

export const IconExplorerApp: React.FC = () => {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<Win98IconEntry>(WIN98_ICONS[0]);
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/[_-]+/g, ' ');
    if (!q) return WIN98_ICONS;
    return WIN98_ICONS.filter(
      (ic) =>
        ic.title.toLowerCase().includes(q) ||
        ic.id.toLowerCase().includes(q) ||
        ic.name.toLowerCase().replace(/_/g, ' ').includes(q)
    );
  }, [query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleIcons = showAll
    ? filtered
    : filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(selected.url).catch(() => {});
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Search & Pagination Toolbar */}
      <div className="px-2 py-1.5 flex items-center gap-2 border-b border-[#808080] flex-wrap">
        <label htmlFor="icon-search" className="text-[11px] shrink-0">
          Search ({WIN98_ICONS.length} icons):
        </label>
        <input
          id="icon-search"
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          placeholder="ac plug, xml gear, folder..."
          className="win98-inset px-1.5 py-0.5 text-[11px] bg-white outline-none flex-1 min-w-[130px]"
        />
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className={`win98-btn px-2 py-0.5 text-[11px] ${showAll ? 'is-pressed font-bold' : ''}`}
        >
          {showAll ? 'Paginate (100)' : `Show All (${filtered.length})`}
        </button>
        {!showAll && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 0}
              onClick={() => setPage(safePage - 1)}
              className="win98-btn px-2 py-0.5 text-[11px]"
            >
              Prev
            </button>
            <span className="text-[11px] tabular-nums px-1">
              {safePage + 1}/{totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage(safePage + 1)}
              className="win98-btn px-2 py-0.5 text-[11px]"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Main Split */}
      <div className="flex-1 min-h-0 flex gap-[2px] p-[2px]">
        {/* Grid */}
        <div className="flex-1 bg-white win98-inset overflow-auto win98-scroll p-2">
          {visibleIcons.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[#808080] text-[11px]">
              No matching icons found.
            </div>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
              {visibleIcons.map((icon) => {
                const isSel = selected.id === icon.id;
                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => setSelected(icon)}
                    title={`${icon.title} (${icon.id})`}
                    className={`flex flex-col items-center p-1.5 gap-1 text-center ${
                      isSel
                        ? 'bg-[#000080] text-white'
                        : 'text-black hover:bg-[#efefef]'
                    }`}
                  >
                    <img
                      src={icon.url}
                      alt={icon.title}
                      loading="lazy"
                      className="w-[32px] h-[32px] win98-pixel"
                    />
                    <span className="text-[10px] leading-tight truncate w-full">
                      {icon.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Inspector */}
        <div className="w-[175px] shrink-0 win98-outset-thin p-2 flex flex-col gap-2">
          <div className="text-[11px] font-bold border-b border-[#808080] pb-1">
            Icon Properties
          </div>
          <div className="win98-inset bg-white p-3 flex items-center justify-center">
            <img
              src={selected.url}
              alt={selected.title}
              className="w-[48px] h-[48px] win98-pixel"
            />
          </div>
          <div className="text-[11px] space-y-1 break-words">
            <div>
              <span className="text-[#404040]">Name:</span>{' '}
              <strong>{selected.title}</strong>
            </div>
            <div>
              <span className="text-[#404040]">ID:</span> {selected.id}
            </div>
            <div>
              <span className="text-[#404040]">Size:</span> {selected.width}x{selected.height}
            </div>
            <div>
              <span className="text-[#404040]">Index:</span>{' '}
              {WIN98_ICONS.findIndex((i) => i.id === selected.id) + 1} / {WIN98_ICONS.length}
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="win98-btn py-1 px-2 text-[11px] mt-auto"
          >
            {copied ? 'URL Copied!' : 'Copy Icon URL'}
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="win98-inset-panel px-2 py-0.5 flex items-center justify-between text-[11px] shrink-0">
        <span>
          Showing {visibleIcons.length} of {filtered.length} matching ({WIN98_ICONS.length} total: ac_plug to xml_gear)
        </span>
        <span>{selected.id}.png</span>
      </div>
    </div>
  );
};

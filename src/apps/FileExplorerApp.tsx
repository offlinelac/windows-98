import React, { useMemo, useState } from 'react';
import { SHELL_ICONS } from '../data/win98Shell';
import { VfsNode } from '../types/win98';

interface FileExplorerAppProps {
  nodes: VfsNode[];
  initialFolderId?: string;
  onOpenNode: (node: VfsNode) => void;
  onCreateFolder: (parentId: string, name: string) => void;
  onTrashNode: (id: string) => void;
}

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({
  nodes,
  initialFolderId = 'root',
  onOpenNode,
  onCreateFolder,
  onTrashNode,
}) => {
  const [history, setHistory] = useState<string[]>([initialFolderId]);
  const [histIdx, setHistIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'icons' | 'details'>('icons');
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('New Folder');

  const currentFolderId = history[histIdx] || 'root';
  const activeNodes = useMemo(() => nodes.filter((n) => !n.trashed), [nodes]);
  const currentFolder = activeNodes.find((n) => n.id === currentFolderId) || activeNodes[0];

  const children = useMemo(
    () => activeNodes.filter((n) => n.parentId === currentFolderId),
    [activeNodes, currentFolderId]
  );

  const treeFolders = useMemo(
    () => activeNodes.filter((n) => n.type === 'root' || n.type === 'drive' || n.type === 'folder'),
    [activeNodes]
  );

  const pathString = useMemo(() => {
    const parts: string[] = [];
    let cur: VfsNode | undefined = currentFolder;
    let guard = 0;
    while (cur && guard < 12) {
      parts.unshift(cur.name);
      cur = cur.parentId ? activeNodes.find((n) => n.id === cur?.parentId) : undefined;
      guard++;
    }
    return parts.join(' \\ ');
  }, [activeNodes, currentFolder]);

  const navigate = (folderId: string) => {
    if (folderId === currentFolderId) return;
    const nextHist = history.slice(0, histIdx + 1);
    nextHist.push(folderId);
    setHistory(nextHist);
    setHistIdx(nextHist.length - 1);
    setSelectedId(null);
  };

  const goBack = () => {
    if (histIdx > 0) {
      setHistIdx(histIdx - 1);
      setSelectedId(null);
    }
  };

  const goForward = () => {
    if (histIdx < history.length - 1) {
      setHistIdx(histIdx + 1);
      setSelectedId(null);
    }
  };

  const goUp = () => {
    if (currentFolder?.parentId) {
      navigate(currentFolder.parentId);
    }
  };

  const handleOpenItem = (node: VfsNode) => {
    if (node.type === 'drive' || node.type === 'folder' || node.type === 'root') {
      navigate(node.id);
    } else {
      onOpenNode(node);
    }
  };

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim() || 'New Folder';
    onCreateFolder(currentFolderId, trimmed);
    setCreatingFolder(false);
    setNewFolderName('New Folder');
  };

  const selectedNode = children.find((c) => c.id === selectedId);
  const canModify = currentFolder?.type !== 'root';

  const renderTree = (parentId: string | null, depth: number) => {
    const branch = treeFolders.filter((f) => f.parentId === parentId);
    return branch.map((folder) => {
      const isSelected = folder.id === currentFolderId;
      return (
        <div key={folder.id}>
          <button
            type="button"
            onClick={() => navigate(folder.id)}
            style={{ paddingLeft: `${depth * 12 + 4}px` }}
            className={`w-full py-[2px] pr-2 flex items-center gap-1.5 text-left text-[11px] whitespace-nowrap ${
              isSelected ? 'bg-[#000080] text-white' : 'text-black hover:bg-[#dfdfdf]'
            }`}
          >
            <img src={folder.iconUrl} alt="" className="w-[14px] h-[14px] win98-pixel shrink-0" />
            <span className="truncate">{folder.name}</span>
          </button>
          {renderTree(folder.id, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Menu Bar */}
      <div className="px-1.5 py-[2px] flex items-center gap-3 border-b border-[#808080] text-[11px]">
        <span><u>F</u>ile</span>
        <span><u>E</u>dit</span>
        <span><u>V</u>iew</span>
        <span><u>G</u>o</span>
        <span>F<u>a</u>vorites</span>
        <span><u>H</u>elp</span>
      </div>

      {/* Toolbar */}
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
          onClick={goUp}
          disabled={!currentFolder?.parentId}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Up
        </button>
        <div className="h-4 w-[1px] bg-[#808080] mx-1" />
        <button
          type="button"
          disabled={!canModify}
          onClick={() => setCreatingFolder(true)}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          New Folder
        </button>
        <button
          type="button"
          disabled={!selectedNode || selectedNode.type === 'drive'}
          onClick={() => {
            if (selectedNode && selectedNode.type !== 'drive') {
              onTrashNode(selectedNode.id);
              setSelectedId(null);
            }
          }}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Delete
        </button>
        <div className="h-4 w-[1px] bg-[#808080] mx-1" />
        <button
          type="button"
          onClick={() => setViewMode(viewMode === 'icons' ? 'details' : 'icons')}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          View: {viewMode === 'icons' ? 'Icons' : 'Details'}
        </button>
      </div>

      {/* Address Bar */}
      <div className="px-1.5 py-1 flex items-center gap-2 border-b border-[#808080]">
        <span className="text-[11px] text-[#404040] shrink-0">Address</span>
        <div className="win98-inset flex-1 px-1.5 py-[2px] bg-white flex items-center gap-1.5 min-w-0">
          <img
            src={currentFolder?.iconUrl || SHELL_ICONS.folderClosed}
            alt=""
            className="w-[14px] h-[14px] win98-pixel shrink-0"
          />
          <span className="text-[11px] truncate">{pathString}</span>
        </div>
      </div>

      {creatingFolder && (
        <form
          onSubmit={handleCreateFolderSubmit}
          className="px-2 py-1 bg-[#dfdfdf] border-b border-[#808080] flex items-center gap-2"
        >
          <span className="text-[11px]">Folder name:</span>
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            autoFocus
            className="win98-inset px-1.5 py-0.5 text-[11px] bg-white outline-none w-44"
          />
          <button type="submit" className="win98-btn px-2 py-0.5 text-[11px] font-bold">
            Create
          </button>
          <button
            type="button"
            onClick={() => setCreatingFolder(false)}
            className="win98-btn px-2 py-0.5 text-[11px]"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Split Pane */}
      <div className="flex-1 min-h-0 flex gap-[2px] p-[2px]">
        {/* Left Tree */}
        <div className="w-[165px] shrink-0 bg-white win98-inset overflow-auto win98-scroll p-1 hidden sm:block">
          <div className="text-[10px] font-bold text-[#404040] px-1 pb-1">All Folders</div>
          {renderTree(null, 0)}
        </div>

        {/* Right File List */}
        <div
          onClick={() => setSelectedId(null)}
          className="flex-1 bg-white win98-inset overflow-auto win98-scroll p-2"
        >
          {children.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[#808080] text-[11px]">
              This folder is empty.
            </div>
          ) : viewMode === 'icons' ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {children.map((node) => {
                const isSel = node.id === selectedId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(node.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      handleOpenItem(node);
                    }}
                    className={`flex flex-col items-center p-1.5 gap-1 text-center ${
                      isSel ? 'bg-[#000080] text-white' : 'text-black hover:bg-[#efefef]'
                    }`}
                  >
                    <img
                      src={node.iconUrl}
                      alt={node.name}
                      className="w-8 h-8 win98-pixel"
                    />
                    <span className="text-[11px] leading-tight break-words w-full">
                      {node.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-[#c0c0c0] border-b border-[#808080]">
                  <th className="px-2 py-1 font-normal border-r border-[#808080]">Name</th>
                  <th className="px-2 py-1 font-normal border-r border-[#808080]">Size</th>
                  <th className="px-2 py-1 font-normal border-r border-[#808080]">Type</th>
                  <th className="px-2 py-1 font-normal">Modified</th>
                </tr>
              </thead>
              <tbody>
                {children.map((node) => {
                  const isSel = node.id === selectedId;
                  return (
                    <tr
                      key={node.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(node.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleOpenItem(node);
                      }}
                      className={isSel ? 'bg-[#000080] text-white' : 'hover:bg-[#efefef]'}
                    >
                      <td className="px-2 py-1 flex items-center gap-1.5">
                        <img src={node.iconUrl} alt="" className="w-4 h-4 win98-pixel" />
                        <span>{node.name}</span>
                      </td>
                      <td className="px-2 py-1 tabular-nums">{node.size || '--'}</td>
                      <td className="px-2 py-1 capitalize">{node.type}</td>
                      <td className="px-2 py-1 tabular-nums">{node.modified}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="win98-inset-panel px-2 py-0.5 flex items-center justify-between text-[11px] shrink-0">
        <span>{children.length} object(s)</span>
        <span>{selectedNode ? `${selectedNode.name} ${selectedNode.size ? `(${selectedNode.size})` : ''}` : 'My Computer'}</span>
      </div>
    </div>
  );
};

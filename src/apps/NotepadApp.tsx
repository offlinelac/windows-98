import React, { useState } from 'react';
import { VfsNode } from '../types/win98';

interface NotepadAppProps {
  fileNode?: VfsNode;
  onSaveFile: (filename: string, content: string, existingId?: string) => string;
}

export const NotepadApp: React.FC<NotepadAppProps> = ({ fileNode, onSaveFile }) => {
  const [text, setText] = useState(fileNode?.content || '');
  const [filename, setFilename] = useState(fileNode?.name || 'Untitled.txt');
  const [fileId, setFileId] = useState<string | undefined>(fileNode?.id);
  const [wordWrap, setWordWrap] = useState(true);
  const [savePrompt, setSavePrompt] = useState(false);
  const [saveInput, setSaveInput] = useState(fileNode?.name || 'Note.txt');
  const [statusMsg, setStatusMsg] = useState('Ready');

  const handleSave = (targetName: string) => {
    const clean = targetName.trim() || 'Note.txt';
    const finalName = clean.endsWith('.txt') ? clean : `${clean}.txt`;
    const newId = onSaveFile(finalName, text, fileId);
    setFileId(newId);
    setFilename(finalName);
    setSavePrompt(false);
    setStatusMsg(`Saved ${finalName} to My Documents`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-1.5 py-[2px] flex items-center gap-2 border-b border-[#808080] text-[11px] flex-wrap">
        <button
          type="button"
          onClick={() => {
            setText('');
            setFileId(undefined);
            setFilename('Untitled.txt');
            setStatusMsg('New document');
          }}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          New
        </button>
        <button
          type="button"
          onClick={() => {
            if (fileId) {
              handleSave(filename);
            } else {
              setSaveInput(filename);
              setSavePrompt(true);
            }
          }}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => {
            setSaveInput(filename);
            setSavePrompt(true);
          }}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Save As...
        </button>
        <button
          type="button"
          onClick={() => setWordWrap(!wordWrap)}
          className={`win98-btn px-2 py-0.5 text-[11px] ${wordWrap ? 'is-pressed' : ''}`}
        >
          Word Wrap
        </button>
        <button
          type="button"
          onClick={() => setText((prev) => `${prev}${prev ? '\n' : ''}${new Date().toLocaleString()}`)}
          className="win98-btn px-2 py-0.5 text-[11px]"
        >
          Time/Date
        </button>
      </div>

      {savePrompt && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSave(saveInput);
          }}
          className="px-2 py-1 bg-[#dfdfdf] border-b border-[#808080] flex items-center gap-2"
        >
          <span className="text-[11px]">File name (My Documents):</span>
          <input
            type="text"
            value={saveInput}
            onChange={(e) => setSaveInput(e.target.value)}
            autoFocus
            className="win98-inset px-1.5 py-0.5 text-[11px] bg-white outline-none w-40"
          />
          <button type="submit" className="win98-btn px-2 py-0.5 text-[11px] font-bold">
            Save
          </button>
          <button
            type="button"
            onClick={() => setSavePrompt(false)}
            className="win98-btn px-2 py-0.5 text-[11px]"
          >
            Cancel
          </button>
        </form>
      )}

      <div className="flex-1 min-h-0 p-[2px]">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          wrap={wordWrap ? 'soft' : 'off'}
          className="win98-inset w-full h-full resize-none bg-white text-black p-2 win98-mono text-[12px] leading-relaxed outline-none win98-scroll overflow-auto"
        />
      </div>

      <div className="win98-inset-panel px-2 py-0.5 flex items-center justify-between text-[11px] shrink-0">
        <span>{filename} - {statusMsg}</span>
        <span className="tabular-nums">
          {text.split('\n').length} lines, {text.length} chars
        </span>
      </div>
    </div>
  );
};

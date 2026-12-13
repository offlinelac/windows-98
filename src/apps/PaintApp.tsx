import React, { useEffect, useRef, useState } from 'react';

type PaintTool = 'pencil' | 'brush' | 'eraser' | 'fill' | 'line' | 'rect' | 'ellipse';

const WIN98_PALETTE = [
  '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
  '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff',
  '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040',
];

interface PaintAppProps {
  initialImageUrl?: string;
  onSaveImage: (filename: string, dataUrl: string) => void;
}

export const PaintApp: React.FC<PaintAppProps> = ({ initialImageUrl, onSaveImage }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);
  const drawingRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });
  const lastPosRef = useRef({ x: 0, y: 0 });

  const [tool, setTool] = useState<PaintTool>('pencil');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [lineWidth, setLineWidth] = useState(2);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [statusMsg, setStatusMsg] = useState('Ready');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (initialImageUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = initialImageUrl;
    }
  }, [initialImageUrl]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.floor((e.clientX - rect.left) * scaleX),
      y: Math.floor((e.clientY - rect.top) * scaleY),
    };
  };

  const floodFill = (ctx: CanvasRenderingContext2D, sx: number, sy: number, fillHex: string) => {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const idx0 = (sy * w + sx) * 4;
    const sr = data[idx0];
    const sg = data[idx0 + 1];
    const sb = data[idx0 + 2];
    const sa = data[idx0 + 3];

    const fr = parseInt(fillHex.slice(1, 3), 16);
    const fg = parseInt(fillHex.slice(3, 5), 16);
    const fb = parseInt(fillHex.slice(5, 7), 16);
    if (sr === fr && sg === fg && sb === fb && sa === 255) return;

    const stack = [[sx, sy]];
    const visited = new Uint8Array(w * h);
    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const p = y * w + x;
      if (visited[p]) continue;
      const i = p * 4;
      if (
        Math.abs(data[i] - sr) > 12 ||
        Math.abs(data[i + 1] - sg) > 12 ||
        Math.abs(data[i + 2] - sb) > 12
      ) {
        continue;
      }
      visited[p] = 1;
      data[i] = fr;
      data[i + 1] = fg;
      data[i + 2] = fb;
      data[i + 3] = 255;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    ctx.putImageData(imgData, 0, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    setCoords(pos);

    if (tool === 'fill') {
      floodFill(ctx, pos.x, pos.y, fgColor);
      return;
    }

    drawingRef.current = true;
    startPosRef.current = pos;
    lastPosRef.current = pos;
    snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.fillStyle = tool === 'eraser' ? bgColor : fgColor;
      const size = tool === 'pencil' ? Math.max(1, lineWidth - 1) : tool === 'eraser' ? lineWidth * 3 : lineWidth * 2;
      ctx.fillRect(pos.x - size / 2, pos.y - size / 2, size, size);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = getPos(e);
    setCoords(pos);
    if (!drawingRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? bgColor : fgColor;
      ctx.lineWidth = tool === 'pencil' ? lineWidth : tool === 'eraser' ? lineWidth * 3 : lineWidth * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      lastPosRef.current = pos;
    } else if (snapshotRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0);
      ctx.strokeStyle = fgColor;
      ctx.lineWidth = lineWidth;
      const sx = startPosRef.current.x;
      const sy = startPosRef.current.y;
      if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      } else if (tool === 'rect') {
        ctx.strokeRect(sx, sy, pos.x - sx, pos.y - sy);
      } else if (tool === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(
          (sx + pos.x) / 2,
          (sy + pos.y) / 2,
          Math.abs(pos.x - sx) / 2,
          Math.abs(pos.y - sy) / 2,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    snapshotRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setStatusMsg('Canvas cleared');
  };

  const saveToVfs = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const name = `Painting_${Date.now().toString().slice(-4)}.png`;
    onSaveImage(name, canvas.toDataURL('image/png'));
    setStatusMsg(`Saved ${name} to My Documents`);
  };

  const tools: Array<{ id: PaintTool; label: string }> = [
    { id: 'pencil', label: 'Pencil' },
    { id: 'brush', label: 'Brush' },
    { id: 'eraser', label: 'Eraser' },
    { id: 'fill', label: 'Fill' },
    { id: 'line', label: 'Line' },
    { id: 'rect', label: 'Rect' },
    { id: 'ellipse', label: 'Oval' },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="px-1.5 py-[2px] flex items-center gap-2 border-b border-[#808080] text-[11px]">
        <button type="button" onClick={clearCanvas} className="win98-btn px-2 py-0.5">
          New / Clear
        </button>
        <button type="button" onClick={saveToVfs} className="win98-btn px-2 py-0.5">
          Save to My Documents
        </button>
        <span className="ml-2 text-[#404040]">Size:</span>
        {[1, 2, 4, 8].map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setLineWidth(w)}
            className={`win98-btn px-1.5 py-0.5 ${lineWidth === w ? 'is-pressed font-bold' : ''}`}
          >
            {w}px
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 flex p-1 gap-1.5">
        {/* Left Toolbox */}
        <div className="w-[62px] shrink-0 flex flex-col gap-1">
          <div className="grid grid-cols-1 gap-1">
            {tools.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`win98-btn py-1 px-1 text-[10px] ${
                  tool === t.id ? 'is-pressed font-bold bg-[#dfdfdf]' : ''
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Canvas Container */}
        <div className="flex-1 win98-inset bg-[#808080] overflow-auto win98-scroll p-2 flex items-start justify-start">
          <canvas
            ref={canvasRef}
            width={440}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="bg-white shadow cursor-win98-crosshair shrink-0 touch-none"
          />
        </div>
      </div>

      {/* Bottom Palette */}
      <div className="px-2 py-1 border-t border-[#808080] flex items-center gap-2 shrink-0">
        <div className="win98-inset w-7 h-7 relative shrink-0 bg-[#c0c0c0]">
          <div
            style={{ backgroundColor: bgColor }}
            className="w-4 h-4 border border-[#808080] absolute bottom-0.5 right-0.5"
          />
          <div
            style={{ backgroundColor: fgColor }}
            className="w-4 h-4 border border-black absolute top-0.5 left-0.5"
          />
        </div>
        <div className="grid grid-cols-14 gap-[1px]">
          {WIN98_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFgColor(c)}
              onContextMenu={(e) => {
                e.preventDefault();
                setBgColor(c);
              }}
              style={{ backgroundColor: c }}
              title={`${c} (Right-click for background)`}
              className="w-[14px] h-[14px] win98-inset-panel"
            />
          ))}
        </div>
      </div>

      <div className="win98-inset-panel px-2 py-0.5 flex items-center justify-between text-[11px] shrink-0">
        <span>{statusMsg}</span>
        <span className="tabular-nums">{coords.x}, {coords.y}px</span>
      </div>
    </div>
  );
};

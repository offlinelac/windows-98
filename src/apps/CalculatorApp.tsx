import React, { useState } from 'react';

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [waitingNext, setWaitingNext] = useState(false);
  const [memory, setMemory] = useState<number>(0);

  const inputDigit = (d: string) => {
    if (waitingNext) {
      setDisplay(d === '.' ? '0.' : d);
      setWaitingNext(false);
      return;
    }
    if (d === '.') {
      if (!display.includes('.')) setDisplay(display + '.');
      return;
    }
    setDisplay(display === '0' ? d : display + d);
  };

  const compute = (a: number, b: number, operator: string): number => {
    if (operator === '+') return a + b;
    if (operator === '-') return a - b;
    if (operator === '*') return a * b;
    if (operator === '/') return b === 0 ? NaN : a / b;
    return b;
  };

  const handleOp = (nextOp: string) => {
    const val = parseFloat(display);
    if (acc === null) {
      setAcc(val);
    } else if (op && !waitingNext) {
      const res = compute(acc, val, op);
      setAcc(res);
      setDisplay(Number.isNaN(res) ? 'Cannot divide by zero' : String(res));
    }
    setOp(nextOp);
    setWaitingNext(true);
  };

  const handleEquals = () => {
    if (acc === null || !op) return;
    const val = parseFloat(display);
    const res = compute(acc, val, op);
    setDisplay(Number.isNaN(res) ? 'Cannot divide by zero' : String(res));
    setAcc(null);
    setOp(null);
    setWaitingNext(true);
  };

  const handleUnary = (kind: 'sqrt' | 'inv' | 'pct' | 'neg') => {
    const val = parseFloat(display);
    if (Number.isNaN(val)) return;
    if (kind === 'neg') setDisplay(String(-val));
    else if (kind === 'sqrt') setDisplay(val < 0 ? 'Invalid input' : String(Math.sqrt(val)));
    else if (kind === 'inv') setDisplay(val === 0 ? 'Cannot divide by zero' : String(1 / val));
    else if (kind === 'pct') {
      setDisplay(String(acc !== null ? (acc * val) / 100 : val / 100));
    }
    setWaitingNext(true);
  };

  return (
    <div className="p-2 flex flex-col gap-2 flex-1 select-none">
      <div className="win98-inset bg-white px-2 py-1 text-right text-[14px] win98-mono tabular-nums text-black truncate">
        {display}
      </div>

      <div className="flex items-center justify-between gap-1">
        <div className="win98-inset w-7 h-6 flex items-center justify-center text-[10px] font-bold">
          {memory !== 0 ? 'M' : ''}
        </div>
        <div className="flex gap-1 flex-1">
          <button
            type="button"
            onClick={() => {
              if (!waitingNext && display.length > 1) setDisplay(display.slice(0, -1));
              else setDisplay('0');
            }}
            className="win98-btn flex-1 py-1 text-[11px] text-[#800000]"
          >
            Backspace
          </button>
          <button
            type="button"
            onClick={() => setDisplay('0')}
            className="win98-btn flex-1 py-1 text-[11px] text-[#800000]"
          >
            CE
          </button>
          <button
            type="button"
            onClick={() => {
              setDisplay('0');
              setAcc(null);
              setOp(null);
              setWaitingNext(false);
            }}
            className="win98-btn flex-1 py-1 text-[11px] text-[#800000]"
          >
            C
          </button>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-1 flex-1">
        {/* Row 1 */}
        <button type="button" onClick={() => setMemory(0)} className="win98-btn text-[11px] text-[#800000]">MC</button>
        <button type="button" onClick={() => inputDigit('7')} className="win98-btn text-[11px] text-[#000080] font-bold">7</button>
        <button type="button" onClick={() => inputDigit('8')} className="win98-btn text-[11px] text-[#000080] font-bold">8</button>
        <button type="button" onClick={() => inputDigit('9')} className="win98-btn text-[11px] text-[#000080] font-bold">9</button>
        <button type="button" onClick={() => handleOp('/')} className="win98-btn text-[11px] text-[#800000]">/</button>
        <button type="button" onClick={() => handleUnary('sqrt')} className="win98-btn text-[11px] text-[#000080]">sqrt</button>

        {/* Row 2 */}
        <button type="button" onClick={() => { setDisplay(String(memory)); setWaitingNext(true); }} className="win98-btn text-[11px] text-[#800000]">MR</button>
        <button type="button" onClick={() => inputDigit('4')} className="win98-btn text-[11px] text-[#000080] font-bold">4</button>
        <button type="button" onClick={() => inputDigit('5')} className="win98-btn text-[11px] text-[#000080] font-bold">5</button>
        <button type="button" onClick={() => inputDigit('6')} className="win98-btn text-[11px] text-[#000080] font-bold">6</button>
        <button type="button" onClick={() => handleOp('*')} className="win98-btn text-[11px] text-[#800000]">*</button>
        <button type="button" onClick={() => handleUnary('pct')} className="win98-btn text-[11px] text-[#000080]">%</button>

        {/* Row 3 */}
        <button type="button" onClick={() => setMemory(parseFloat(display) || 0)} className="win98-btn text-[11px] text-[#800000]">MS</button>
        <button type="button" onClick={() => inputDigit('1')} className="win98-btn text-[11px] text-[#000080] font-bold">1</button>
        <button type="button" onClick={() => inputDigit('2')} className="win98-btn text-[11px] text-[#000080] font-bold">2</button>
        <button type="button" onClick={() => inputDigit('3')} className="win98-btn text-[11px] text-[#000080] font-bold">3</button>
        <button type="button" onClick={() => handleOp('-')} className="win98-btn text-[11px] text-[#800000]">-</button>
        <button type="button" onClick={() => handleUnary('inv')} className="win98-btn text-[11px] text-[#000080]">1/x</button>

        {/* Row 4 */}
        <button type="button" onClick={() => setMemory((m) => m + (parseFloat(display) || 0))} className="win98-btn text-[11px] text-[#800000]">M+</button>
        <button type="button" onClick={() => inputDigit('0')} className="win98-btn text-[11px] text-[#000080] font-bold">0</button>
        <button type="button" onClick={() => handleUnary('neg')} className="win98-btn text-[11px] text-[#000080]">+/-</button>
        <button type="button" onClick={() => inputDigit('.')} className="win98-btn text-[11px] text-[#000080] font-bold">.</button>
        <button type="button" onClick={() => handleOp('+')} className="win98-btn text-[11px] text-[#800000]">+</button>
        <button type="button" onClick={handleEquals} className="win98-btn text-[11px] text-[#800000] font-bold">=</button>
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { Eraser } from 'lucide-react';

interface SignaturePadProps {
  label: string;
  value: string;
  onChange: (svgPathData: string) => void;
}

const VIEW_W = 400;
const VIEW_H = 120;

export const SignaturePad: React.FC<SignaturePadProps> = ({
  label,
  value,
  onChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [activeStroke, setActiveStroke] = useState<string>('');

  const getPoint = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * VIEW_W * 10) / 10;
    const y = Math.round(((e.clientY - rect.top) / rect.height) * VIEW_H * 10) / 10;
    return {
      x: Math.max(0, Math.min(VIEW_W, x)),
      y: Math.max(0, Math.min(VIEW_H, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    setDrawing(true);
    setActiveStroke(`M ${pt.x} ${pt.y} L ${pt.x + 0.1} ${pt.y + 0.1}`);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawing) return;
    e.preventDefault();
    const pt = getPoint(e);
    setActiveStroke((prev) => `${prev} L ${pt.x} ${pt.y}`);
  };

  const finishStroke = () => {
    if (!drawing) return;
    setDrawing(false);
    if (activeStroke) {
      const combined = value ? `${value} ${activeStroke}` : activeStroke;
      onChange(combined.slice(0, 48000));
      setActiveStroke('');
    }
  };

  const combinedPath = [value, activeStroke].filter(Boolean).join(' ');

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <button
          type="button"
          onClick={() => {
            setActiveStroke('');
            onChange('');
          }}
          disabled={!value && !activeStroke}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors"
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>Clear Sign</span>
        </button>
      </div>

      <div className="relative bg-white border border-slate-300 rounded-lg overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full h-28 sm:h-32 block cursor-crosshair select-none touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
        >
          <line
            x1="16"
            y1="96"
            x2={VIEW_W - 16}
            y2="96"
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {combinedPath && (
            <path
              d={combinedPath}
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
        {!combinedPath && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400">
            Sign here using finger or mouse
          </div>
        )}
      </div>
    </div>
  );
};

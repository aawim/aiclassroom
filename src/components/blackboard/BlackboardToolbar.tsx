import React from 'react';
import {
  MousePointer,
  Pen,
  Highlighter,
  Eraser,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  LayoutGrid,
  Presentation,
  Columns2,
} from 'lucide-react';
import { CanvasViewMode } from '../../types';

interface Props {
  currentTool: 'pointer' | 'pen' | 'highlighter' | 'eraser';
  strokeColor: string;
  strokeWidth: number;
  zoomScale: number;
  viewMode: CanvasViewMode;
  onSelectTool: (tool: 'pointer' | 'pen' | 'highlighter' | 'eraser') => void;
  onSelectColor: (color: string) => void;
  onSelectWidth: (width: number) => void;
  onUndoDrawing: () => void;
  onClearDrawing: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onToggleViewMode: (mode: CanvasViewMode) => void;
}

const PALETTE = [
  { name: 'Sky Blue', hex: '#38bdf8' },
  { name: 'Emerald', hex: '#34d399' },
  { name: 'Amber Yellow', hex: '#fbbf24' },
  { name: 'Coral Red', hex: '#f87171' },
  { name: 'Purple', hex: '#c084fc' },
  { name: 'Chalk White', hex: '#f8fafc' },
];

export const BlackboardToolbar: React.FC<Props> = ({
  currentTool,
  strokeColor,
  strokeWidth,
  zoomScale,
  viewMode,
  onSelectTool,
  onSelectColor,
  onSelectWidth,
  onUndoDrawing,
  onClearDrawing,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleViewMode,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-slate-900/90 backdrop-blur border-b border-slate-800 text-slate-300 text-xs select-none z-30">
      {/* Drawing Tools */}
      <div className="flex items-center gap-1 bg-slate-950/70 p-1 rounded-xl border border-slate-800">
        <button
          onClick={() => onSelectTool('pointer')}
          title="Pointer / Selection (V)"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
            currentTool === 'pointer'
              ? 'bg-blue-600 text-white shadow'
              : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <MousePointer className="w-3.5 h-3.5" />
          <span>Interact</span>
        </button>

        <button
          onClick={() => onSelectTool('pen')}
          title="Digital Pen (P)"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
            currentTool === 'pen'
              ? 'bg-blue-600 text-white shadow'
              : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pen className="w-3.5 h-3.5" />
          <span>Chalk Pen</span>
        </button>

        <button
          onClick={() => onSelectTool('highlighter')}
          title="Highlighter (H)"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
            currentTool === 'highlighter'
              ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 shadow'
              : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Highlighter className="w-3.5 h-3.5" />
          <span>Highlight</span>
        </button>

        <button
          onClick={() => onSelectTool('eraser')}
          title="Eraser (E)"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
            currentTool === 'eraser'
              ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow'
              : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Eraser className="w-3.5 h-3.5" />
          <span>Eraser</span>
        </button>

        {/* Color Palette (only for pen & highlighter) */}
        {(currentTool === 'pen' || currentTool === 'highlighter') && (
          <div className="flex items-center gap-1 ml-2 pl-2 border-l border-slate-800">
            {PALETTE.map((c) => (
              <button
                key={c.hex}
                onClick={() => onSelectColor(c.hex)}
                title={c.name}
                style={{ backgroundColor: c.hex }}
                className={`w-4 h-4 rounded-full transition-transform ${
                  strokeColor === c.hex ? 'scale-125 ring-2 ring-white shadow' : 'opacity-80 hover:opacity-100'
                }`}
              />
            ))}
          </div>
        )}

        {/* Stroke Width */}
        {(currentTool === 'pen' || currentTool === 'highlighter') && (
          <div className="flex items-center gap-1 ml-2 pl-2 border-l border-slate-800">
            {[2, 4, 8].map((w) => (
              <button
                key={w}
                onClick={() => onSelectWidth(w)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                  strokeWidth === w ? 'bg-slate-700 text-white font-bold' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {w}px
              </button>
            ))}
          </div>
        )}

        <button
          onClick={onUndoDrawing}
          title="Undo hand stroke"
          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors ml-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onClearDrawing}
          title="Clear hand drawings"
          className="p-1.5 hover:bg-red-950/40 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* View Modes & Zoom Controls */}
      <div className="flex items-center gap-2">
        {/* View Mode */}
        <div className="flex items-center bg-slate-950/70 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => onToggleViewMode('presentation')}
            title="Presentation Layout"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
              viewMode === 'presentation' ? 'bg-slate-800 text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Presentation</span>
          </button>
          <button
            onClick={() => onToggleViewMode('canvas')}
            title="Infinite Blackboard Canvas"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
              viewMode === 'canvas' ? 'bg-slate-800 text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Canvas</span>
          </button>
          <button
            onClick={() => onToggleViewMode('split')}
            title="Split Presentation & Scratchpad"
            className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
              viewMode === 'split' ? 'bg-slate-800 text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Split</span>
          </button>
        </div>

        {/* Zoom */}
        <div className="flex items-center bg-slate-950/70 px-1 py-1 rounded-xl border border-slate-800">
          <button
            onClick={onZoomOut}
            className="p-1 text-slate-400 hover:text-white"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onResetZoom}
            className="px-1.5 text-[11px] font-mono text-slate-300 hover:text-blue-300"
            title="Reset Zoom to 100%"
          >
            {Math.round(zoomScale * 100)}%
          </button>
          <button
            onClick={onZoomIn}
            className="p-1 text-slate-400 hover:text-white"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useRef, useState, useEffect } from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import { BlackboardToolbar } from './BlackboardToolbar';
import { DrawingLayer } from './DrawingLayer';
import { DynamicBlockRenderer } from '../presentation/DynamicBlockRenderer';
import { Sparkles, PlusCircle, MonitorPlay, Layers } from 'lucide-react';

interface Props {
  isStudentView?: boolean;
}

export const SmartBlackboard: React.FC<Props> = ({ isStudentView = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1200, height: 800 });

  const {
    blocks,
    currentTopic,
    isPresentationFrozen,
    interimTranscript,
    canvasViewMode,
    zoomScale,
    drawingTool,
    strokeColor,
    strokeWidth,
    drawingStrokes,
    setDrawingTool,
    setStrokeColor,
    setStrokeWidth,
    addDrawingStroke,
    undoDrawing,
    clearDrawings,
    setCanvasViewMode,
    setZoomScale,
    resetViewport,
    applyPresentationAction,
    openProjectorWindow,
  } = useClassroomStore();

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.scrollWidth || containerRef.current.clientWidth || 1200,
          height: Math.max(containerRef.current.scrollHeight || 800, containerRef.current.clientHeight || 800),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [blocks, canvasViewMode]);

  const handleUpdateBlock = (updated: any) => {
    const updatedBlocks = blocks.map((b) => (b.id === updated.id ? updated : b));
    applyPresentationAction({
      topic: currentTopic,
      intent: 'CONTINUE_TOPIC',
      operation: 'REPLACE',
      blocks: updatedBlocks,
      explanation: `Modified block "${updated.title}"`,
    });
  };

  const handleDeleteBlock = (id: string) => {
    const updatedBlocks = blocks.filter((b) => b.id !== id);
    applyPresentationAction({
      topic: currentTopic,
      intent: 'CONTINUE_TOPIC',
      operation: 'REPLACE',
      blocks: updatedBlocks,
      explanation: 'Removed block from blackboard',
    });
  };

  const handleMoveBlock = (id: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex((b) => b.id === id);
    if (index < 0) return;
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;

    const copy = [...blocks];
    const [removed] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, removed);

    applyPresentationAction({
      topic: currentTopic,
      intent: 'CONTINUE_TOPIC',
      operation: 'REPLACE',
      blocks: copy,
      explanation: `Reordered block ${direction}`,
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0b0f19] relative overflow-hidden select-none">
      {/* Blackboard Top Toolbar (Teacher only) */}
      {!isStudentView && (
        <BlackboardToolbar
          currentTool={drawingTool}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          zoomScale={zoomScale}
          viewMode={canvasViewMode}
          onSelectTool={setDrawingTool}
          onSelectColor={setStrokeColor}
          onSelectWidth={setStrokeWidth}
          onUndoDrawing={undoDrawing}
          onClearDrawing={clearDrawings}
          onZoomIn={() => setZoomScale(zoomScale + 0.15)}
          onZoomOut={() => setZoomScale(zoomScale - 0.15)}
          onResetZoom={resetViewport}
          onToggleViewMode={setCanvasViewMode}
        />
      )}

      {/* Presentation Frozen Status Banner */}
      {isPresentationFrozen && (
        <div className="bg-amber-500/20 text-amber-300 border-b border-amber-500/30 px-4 py-1.5 text-xs flex items-center justify-between z-20">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span className="font-semibold">Presentation Frozen</span>
            <span className="text-amber-400/80">Students are seeing the current slide while you can review notes.</span>
          </div>
          <button
            onClick={() => useClassroomStore.getState().setPresentationFrozen(false)}
            className="text-[11px] underline hover:text-white"
          >
            Unfreeze
          </button>
        </div>
      )}

      {/* Live Speech Recognition Floating Banner */}
      {interimTranscript && (
        <div className="bg-blue-950/70 text-blue-200 border-b border-blue-500/30 px-4 py-1.5 text-xs flex items-center justify-between z-20 backdrop-blur shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
            <span className="font-medium tracking-wide">{interimTranscript}</span>
          </div>
        </div>
      )}

      {/* Main Blackboard Canvas Viewport */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto relative p-6 custom-scrollbar"
        style={{
          backgroundColor: '#0b0f19',
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.04) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      >
        {/* Scale transformation wrapper */}
        <div
          style={{
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            transition: 'transform 0.12s ease-out',
            minHeight: '100%',
          }}
          className="relative max-w-6xl mx-auto pb-24"
        >
          {/* Active hand-drawn annotation layer */}
          <DrawingLayer
            strokes={drawingStrokes}
            currentTool={isStudentView ? 'pointer' : drawingTool}
            strokeColor={strokeColor}
            strokeWidth={strokeWidth}
            onAddStroke={addDrawingStroke}
            width={dimensions.width}
            height={dimensions.height}
            isReadOnly={isStudentView}
          />

          {/* Presentation Blocks Layout */}
          {blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[500px] text-center border-2 border-dashed border-slate-800 rounded-3xl p-8 bg-slate-900/30 backdrop-blur">
              <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-400 mb-4 ring-1 ring-blue-500/20">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="text-xl font-semibold text-slate-100 mb-2">
                Blackboard is Clear &amp; Ready
              </h3>
              <p className="text-sm text-slate-400 max-w-md mb-6 leading-relaxed">
                Activate your microphone and begin teaching. AI will listen continuously, understand your lecture concepts, and automatically render diagrams, comparisons, and formulas.
              </p>
              {!isStudentView && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => useClassroomStore.getState().setListening(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2"
                  >
                    <span>Start Microphone</span>
                  </button>
                  <button
                    onClick={openProjectorWindow}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium border border-slate-700 transition-colors flex items-center gap-2"
                  >
                    <MonitorPlay className="w-4 h-4 text-emerald-400" />
                    <span>Open Student View</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`grid gap-5 transition-all ${
                canvasViewMode === 'split'
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1'
              }`}
            >
              {blocks.map((block) => (
                <DynamicBlockRenderer
                  key={block.id}
                  block={block}
                  isStudentView={isStudentView}
                  onUpdate={handleUpdateBlock}
                  onDelete={handleDeleteBlock}
                  onMoveUp={(id) => handleMoveBlock(id, 'up')}
                  onMoveDown={(id) => handleMoveBlock(id, 'down')}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

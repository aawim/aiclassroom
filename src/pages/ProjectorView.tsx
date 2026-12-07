import React, { useEffect, useState, useRef } from 'react';
import { PresentationBlock, DrawingStroke } from '../types';
import { DynamicBlockRenderer } from '../components/presentation/DynamicBlockRenderer';
import { DrawingLayer } from '../components/blackboard/DrawingLayer';
import { Maximize2, Minimize2, GraduationCap, Radio, ArrowLeft, ExternalLink, Copy, Check } from 'lucide-react';
import { useClassroomStore, INITIAL_BLOCKS, INITIAL_TOPIC } from '../store/useClassroomStore';

export const ProjectorView: React.FC = () => {
  const store = useClassroomStore();
  const [lectureTitle, setLectureTitle] = useState(
    () => store.currentLecture?.title || 'Computer Networks & Systems Architecture'
  );
  const [topic, setTopic] = useState(() => store.currentTopic || INITIAL_TOPIC);
  const [blocks, setBlocks] = useState<PresentationBlock[]>(() =>
    store.blocks && store.blocks.length > 0 ? store.blocks : INITIAL_BLOCKS
  );
  const [drawingStrokes, setDrawingStrokes] = useState<DrawingStroke[]>(
    () => store.drawingStrokes || []
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1400, height: 900 });

  // Listen for BroadcastChannel sync and localStorage sync from the Teacher view
  useEffect(() => {
    // 1. Initial store/localStorage check
    if (store.blocks && store.blocks.length > 0) {
      setBlocks(store.blocks);
      setTopic(store.currentTopic);
      setLectureTitle(store.currentLecture.title);
      setDrawingStrokes(store.drawingStrokes);
    }
    try {
      const stored = localStorage.getItem('ai_classroom_projector_state');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.blocks && parsed.blocks.length > 0) setBlocks(parsed.blocks);
        if (parsed.topic) setTopic(parsed.topic);
        if (parsed.lectureTitle) setLectureTitle(parsed.lectureTitle);
        if (parsed.drawingStrokes) setDrawingStrokes(parsed.drawingStrokes);
      }
    } catch (e) {}

    // 2. BroadcastChannel
    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('ai_classroom_projector_channel');
      channel.onmessage = (event) => {
        const data = event.data;
        if (data && data.type === 'PROJECTOR_SYNC') {
          if (data.blocks) setBlocks(data.blocks);
          if (data.topic) setTopic(data.topic);
          if (data.lectureTitle) setLectureTitle(data.lectureTitle);
          if (data.drawingStrokes) setDrawingStrokes(data.drawingStrokes);
        }
      };

      // Request fresh state from teacher window
      channel.postMessage({ type: 'REQUEST_INITIAL_STATE' });
    } catch (err) {
      console.warn('BroadcastChannel error:', err);
    }

    // 3. Storage event fallback
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'ai_classroom_projector_state' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed.blocks) setBlocks(parsed.blocks);
          if (parsed.topic) setTopic(parsed.topic);
          if (parsed.lectureTitle) setLectureTitle(parsed.lectureTitle);
          if (parsed.drawingStrokes) setDrawingStrokes(parsed.drawingStrokes);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', handleStorage);

    // 4. Electron IPC listener if in desktop
    if ((window as any).electronAPI?.onProjectorData) {
      const unsubscribe = (window as any).electronAPI.onProjectorData((data: any) => {
        if (data.blocks) setBlocks(data.blocks);
        if (data.topic) setTopic(data.topic);
        if (data.lectureTitle) setLectureTitle(data.lectureTitle);
        if (data.drawingStrokes) setDrawingStrokes(data.drawingStrokes);
      });
      return () => {
        unsubscribe();
        if (channel) channel.close();
        window.removeEventListener('storage', handleStorage);
      };
    }

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Update canvas dimensions
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth || 1400,
          height: Math.max(containerRef.current.scrollHeight || 900, containerRef.current.clientHeight || 900),
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [blocks]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div className="w-screen h-screen bg-[#070b13] text-slate-100 flex flex-col overflow-hidden select-none">
      {/* Subtle projector top status bar (No private notes, no controls) */}
      <div className="h-12 px-6 bg-slate-950/90 border-b border-slate-800/80 flex items-center justify-between z-30">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">
              {lectureTitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Return to Teacher Console button */}
          <button
            onClick={() => {
              store.setActiveNavTab('blackboard');
              if (window.location.pathname.includes('projector') || window.location.pathname.includes('student')) {
                window.location.href = '/';
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow transition-all"
            title="Return to Teacher Workspace & Blackboard Console"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Teacher Console</span>
          </button>

          {/* Copy Direct Student Projector Link */}
          <button
            onClick={() => {
              const url = `${window.location.origin}/projector`;
              navigator.clipboard.writeText(url);
              setCopiedLink(true);
              setTimeout(() => setCopiedLink(false), 2000);
            }}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            title="Copy Student Projector Link to open on second screen / monitor"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy Screen URL'}</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden md:inline">PROJECTOR LIVE</span>
          </div>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Borderless Fullscreen (F11)'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Student Presentation Canvas */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-8 lg:p-12 relative custom-scrollbar"
        style={{
          backgroundColor: '#070b13',
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.05) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      >
        <div className="max-w-7xl mx-auto relative pb-20">
          {/* Synchronized teacher drawing annotations */}
          <DrawingLayer
            strokes={drawingStrokes}
            currentTool="pointer"
            strokeColor="#38bdf8"
            strokeWidth={4}
            onAddStroke={() => {}}
            width={dimensions.width}
            height={dimensions.height}
            isReadOnly={true}
          />

          {/* Presentation Blocks with Large Teaching Fonts */}
          {blocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[600px] text-center">
              <h2 className="text-4xl font-bold text-slate-200 mb-4 tracking-tight">
                Welcome to Today&apos;s Lecture
              </h2>
              <p className="text-2xl text-slate-400 max-w-xl font-light">
                Visual materials, diagrams, and explanations will appear automatically as the teacher speaks.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {blocks.map((block) => (
                <DynamicBlockRenderer
                  key={block.id}
                  block={block}
                  isStudentView={true}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

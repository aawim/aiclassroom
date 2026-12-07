import React from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import { AudioVisualizer } from '../audio/AudioVisualizer';
import {
  Mic,
  MicOff,
  Sparkles,
  Wifi,
  Settings,
  MonitorPlay,
  PanelLeftClose,
  PanelLeft,
  PanelRightClose,
  PanelRight,
  GraduationCap,
  Minus,
  Square,
  X,
} from 'lucide-react';

interface Props {
  mediaStream: MediaStream | null;
  onToggleListening?: () => void;
}

export const AppHeader: React.FC<Props> = ({ mediaStream, onToggleListening }) => {
  const {
    currentLecture,
    currentSubject,
    isListening,
    aiStatus,
    aiStatusMessage,
    settings,
    sidebarOpen,
    aiPanelOpen,
    setSidebarOpen,
    setAiPanelOpen,
    setActiveNavTab,
    openProjectorWindow,
    setListening,
  } = useClassroomStore();

  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 text-slate-200 select-none z-40">
      {/* Left: Window Controls, Sidebar toggle, Logo, Lecture Title */}
      <div className="flex items-center gap-3">
        {/* Sidebar Toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title={sidebarOpen ? 'Collapse Left Sidebar' : 'Expand Left Sidebar'}
        >
          {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeft className="w-4 h-4" />}
        </button>

        {/* Application Logo & Branding */}
        <div className="flex items-center gap-2 pr-2 border-r border-slate-800">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm text-slate-100 tracking-tight leading-none flex items-center gap-1.5">
              AI Classroom
              <span className="text-[9px] font-mono font-medium px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                PRO
              </span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Smart Voice Blackboard</span>
          </div>
        </div>

        {/* Current Active Lecture & Subject Tag */}
        <div className="hidden md:flex items-center gap-2 pl-1 max-w-md truncate">
          <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-slate-800 text-blue-400 border border-slate-700/60 shrink-0">
            {currentSubject.name}
          </span>
          <span className="text-xs font-semibold text-slate-300 truncate" title={currentLecture.title}>
            {currentLecture.title}
          </span>
        </div>
      </div>

      {/* Center: Live Audio Waveform & AI Status */}
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => (onToggleListening ? onToggleListening() : setListening(!isListening))}
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
            isListening
              ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
              : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700/80'
          }`}
        >
          {isListening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <Mic className="w-3.5 h-3.5 text-red-400" />
              <span>Mic Active</span>
            </>
          ) : (
            <>
              <MicOff className="w-3.5 h-3.5 text-slate-400" />
              <span>Mic Muted</span>
            </>
          )}
        </button>

        {/* Live Audio Visualizer */}
        <AudioVisualizer isActive={isListening} stream={mediaStream} />

        {/* AI Teaching Orchestrator Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
          <Sparkles
            className={`w-3.5 h-3.5 ${
              aiStatus === 'analyzing'
                ? 'text-yellow-400 animate-spin'
                : aiStatus === 'listening'
                ? 'text-blue-400'
                : 'text-emerald-400'
            }`}
          />
          <span className="text-slate-300 font-medium truncate max-w-[180px] lg:max-w-[260px]" title={aiStatusMessage}>
            {aiStatusMessage}
          </span>
        </div>
      </div>

      {/* Right: Dual-Screen Projector, Settings, AI Panel toggle & Window buttons */}
      <div className="flex items-center gap-2">
        {/* Projector Student View button */}
        <button
          onClick={() => {
            if (useClassroomStore.getState().activeNavTab === 'projector') {
              setActiveNavTab('blackboard');
            } else {
              openProjectorWindow();
            }
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shadow-md transition-all ${
            useClassroomStore.getState().activeNavTab === 'projector'
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/20 ring-1 ring-white/20'
              : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-600/20'
          }`}
          title="Toggle Student Presentation View on Projector"
        >
          <MonitorPlay className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {useClassroomStore.getState().activeNavTab === 'projector' ? 'Teacher Blackboard' : 'Student Projector'}
          </span>
        </button>

        {/* Provider Indicator Pill */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-800 border border-slate-700/70 text-[11px] text-slate-300"
          title={`Active AI: ${settings.geminiModel}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Gemini 3.8</span>
        </div>

        {/* Online Status */}
        <div className="p-1.5 text-slate-400 hover:text-slate-200" title="System Online & Synchronized">
          <Wifi className="w-3.5 h-3.5 text-emerald-400" />
        </div>

        {/* Settings Button */}
        <button
          onClick={() => setActiveNavTab('settings')}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="Settings & AI Model Configuration"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* AI Assistant Right Panel toggle */}
        <button
          onClick={() => setAiPanelOpen(!aiPanelOpen)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          title={aiPanelOpen ? 'Collapse AI Assistant' : 'Expand AI Assistant'}
        >
          {aiPanelOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRight className="w-4 h-4" />}
        </button>

        {/* Fluent-style desktop window mock buttons for Windows feel */}
        <div className="hidden xl:flex items-center ml-1 pl-2 border-l border-slate-800 gap-1 text-slate-500">
          <div className="p-1 hover:bg-slate-800 rounded">
            <Minus className="w-3 h-3" />
          </div>
          <div className="p-1 hover:bg-slate-800 rounded">
            <Square className="w-2.5 h-2.5" />
          </div>
          <div className="p-1 hover:bg-red-950/60 hover:text-red-400 rounded">
            <X className="w-3 h-3" />
          </div>
        </div>
      </div>
    </header>
  );
};

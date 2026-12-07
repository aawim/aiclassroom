import React, { useState } from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import {
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Snowflake,
  Trash2,
  Undo2,
  MonitorPlay,
  Save,
  FileCheck,
  ChevronRight,
  Layers,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
import { PresentationMode } from '../../types';

interface Props {
  onSimulateSpeech?: (phrase: string) => void;
  onToggleListening?: () => void;
}

export const BottomToolbar: React.FC<Props> = ({ onSimulateSpeech, onToggleListening }) => {
  const {
    isListening,
    micVolume,
    isAiPaused,
    isPresentationFrozen,
    currentLecture,
    setListening,
    setAiPaused,
    setPresentationFrozen,
    setPresentationMode,
    clearBlackboard,
    undoLastPresentationChange,
    openProjectorWindow,
    endCurrentLecture,
    addActivityLog,
  } = useClassroomStore();

  const [showDemoBar, setShowDemoBar] = useState(true);
  const [customSpeechText, setCustomSpeechText] = useState('');

  // Section 16 Demo steps
  const demoSteps = [
    {
      step: 3,
      label: '1. "Today we learn computer networks"',
      phrase: 'Today we are going to learn about computer networks.',
    },
    {
      step: 4,
      label: '2. "Start with local area network"',
      phrase: "Let's start with a local area network and explain how it connects devices.",
    },
    {
      step: 5,
      label: '3. "Compare LAN and WAN"',
      phrase: 'Now compare the difference between LAN and WAN.',
    },
    {
      step: 6,
      label: '4. "Show network topology diagram"',
      phrase: 'Show a network topology diagram with a central switch.',
    },
    {
      step: 7,
      label: '5. "Go back to previous explanation"',
      phrase: 'Go back to the previous explanation.',
    },
    {
      step: 8,
      label: '6. End Lecture & Summarize',
      action: 'END_LECTURE',
    },
  ];

  const handleStepClick = (stepItem: any) => {
    if (stepItem.action === 'END_LECTURE') {
      endCurrentLecture();
    } else if (onSimulateSpeech && stepItem.phrase) {
      if (!isListening) setListening(true);
      onSimulateSpeech(stepItem.phrase);
    }
  };

  return (
    <footer className="bg-slate-900 border-t border-slate-800 flex flex-col z-40 select-none">
      {/* Interactive Speech & Demo Flow Bar */}
      {showDemoBar && (
        <div className="bg-slate-950/95 border-b border-slate-800/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Custom Speech Dictation Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customSpeechText.trim()) return;
              if (onSimulateSpeech) {
                onSimulateSpeech(customSpeechText.trim());
              }
              setCustomSpeechText('');
            }}
            className="flex items-center gap-1.5 flex-1 min-w-[280px] max-w-xl"
          >
            <div className="relative flex-1">
              <input
                type="text"
                value={customSpeechText}
                onChange={(e) => setCustomSpeechText(e.target.value)}
                placeholder='Teacher says: e.g. "Let us compare LAN and WAN", "Show star topology"...'
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-3 pr-8 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 shadow-inner"
              />
              <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-500">↵</span>
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow transition-all shrink-0 flex items-center gap-1"
            >
              <span>Speak Phrase</span>
            </button>
          </form>

          {/* Quick Preset Buttons (Section 16 Live Demo) */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase shrink-0 mr-1">
              Section 16:
            </span>
            {demoSteps.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleStepClick(s)}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 hover:text-white border border-slate-700/70 text-slate-300 text-[11px] font-medium transition-colors shrink-0 shadow-sm"
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowDemoBar(false)}
            className="text-[10px] text-slate-500 hover:text-slate-300 shrink-0 ml-1"
          >
            Hide
          </button>
        </div>
      )}

      {/* Main Bottom Control Toolbar */}
      <div className="h-14 px-3 flex items-center justify-between gap-2 overflow-x-auto">
        {/* Left: Microphone & AI Pause Controls */}
        <div className="flex items-center gap-2">
          {/* Large Start/Stop Microphone */}
          <button
            onClick={() => (onToggleListening ? onToggleListening() : setListening(!isListening))}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-md ${
              isListening
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-600/30 ring-2 ring-red-400/30'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30'
            }`}
            title="Start or Stop Continuous Microphone Recognition"
          >
            {isListening ? (
              <>
                <Mic className="w-4 h-4 text-white animate-pulse" />
                <span>Stop Listening</span>
                <span className="ml-1 px-1.5 py-0.5 rounded bg-black/30 font-mono text-[10px]">
                  {micVolume > 5 ? `${micVolume}%` : 'Waiting'}
                </span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Start Microphone</span>
              </>
            )}
          </button>

          {/* Pause / Resume AI */}
          <button
            onClick={() => setAiPaused(!isAiPaused)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              isAiPaused
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title={isAiPaused ? 'Resume AI background processing' : 'Temporarily pause AI analysis'}
          >
            {isAiPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isAiPaused ? 'Resume AI' : 'Pause AI'}</span>
          </button>
        </div>

        {/* Center: Three Presentation Modes */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800">
          {(['AUTOMATIC', 'ASSISTED', 'COMMAND'] as PresentationMode[]).map((mode) => {
            const isActive = currentLecture.presentationMode === mode;
            return (
              <button
                key={mode}
                onClick={() => setPresentationMode(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
                title={
                  mode === 'AUTOMATIC'
                    ? 'AI updates presentation automatically on detected topic shifts'
                    : mode === 'ASSISTED'
                    ? 'AI presents suggestions in panel for teacher approval (Recommended)'
                    : 'Presentation only changes on explicit voice commands'
                }
              >
                {mode === 'AUTOMATIC' ? 'Auto Mode' : mode === 'ASSISTED' ? 'Assisted (Default)' : 'Voice Command'}
              </button>
            );
          })}
        </div>

        {/* Right: Blackboard state controls, Projector & Summary */}
        <div className="flex items-center gap-1.5">
          {/* Freeze Presentation Toggle */}
          <button
            onClick={() => setPresentationFrozen(!isPresentationFrozen)}
            className={`p-2 rounded-xl border text-xs font-medium transition-colors ${
              isPresentationFrozen
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
            }`}
            title="Freeze/Lock Projector Screen while teacher prepares next material"
          >
            <Snowflake className="w-4 h-4" />
          </button>

          {/* Undo Last Change */}
          <button
            onClick={undoLastPresentationChange}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            title="Undo Last Presentation Change (or say 'Go back')"
          >
            <Undo2 className="w-4 h-4" />
          </button>

          {/* Clear Blackboard */}
          <button
            onClick={clearBlackboard}
            className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors"
            title="Clear Blackboard Canvas (or say 'Clear the board')"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Show on Projector Button */}
          <button
            onClick={() => {
              if (useClassroomStore.getState().activeNavTab === 'projector') {
                useClassroomStore.getState().setActiveNavTab('blackboard');
              } else {
                openProjectorWindow();
              }
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors"
            title="Toggle Student Projector presentation view"
          >
            <MonitorPlay className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {useClassroomStore.getState().activeNavTab === 'projector' ? 'Back to Board' : 'Projector'}
            </span>
          </button>

          {/* End Lecture & Generate Summary */}
          <button
            onClick={endCurrentLecture}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all"
            title="Complete lecture and compile revision summary"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>End &amp; Summary</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

import React from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';

interface Props {
  isActive: boolean;
  stream: MediaStream | null;
}

export const AudioVisualizer: React.FC<Props> = ({ isActive }) => {
  const micVolume = useClassroomStore((state) => state.micVolume);

  // If not active, show muted state
  if (!isActive) {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-500 font-mono"
        title="Microphone inactive"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
        <div className="flex items-center gap-0.5 h-3">
          {[0.2, 0.2, 0.2, 0.2, 0.2].map((_, i) => (
            <div key={i} className="w-1 h-1.5 rounded-full bg-slate-800" />
          ))}
        </div>
        <span>Muted</span>
      </div>
    );
  }

  // Calculate 5 bar heights based on mic volume (0 - 100)
  const normalized = Math.min(100, Math.max(0, micVolume));
  const isSpeaking = normalized > 5;

  const barMultipliers = [0.65, 0.95, 1.25, 0.9, 0.7];

  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
        isSpeaking
          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
          : 'bg-slate-950/80 border-slate-800 text-slate-400'
      }`}
      title={`Microphone input level: ${normalized}% ${isSpeaking ? '(Voice detected)' : '(Listening for speech...)'}`}
    >
      <span
        className={`w-2 h-2 rounded-full transition-colors ${
          isSpeaking ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400'
        }`}
      />

      {/* 5 Dynamic Audio Bars */}
      <div className="flex items-end gap-1 h-4 w-9 justify-center">
        {barMultipliers.map((m, idx) => {
          // Dynamic height from 2px up to 16px
          const barHeight = isSpeaking
            ? Math.max(3, Math.min(16, Math.round((normalized / 100) * 16 * m)))
            : 3;

          return (
            <div
              key={idx}
              style={{ height: `${barHeight}px` }}
              className={`w-1 rounded-full transition-all duration-75 ${
                isSpeaking
                  ? 'bg-gradient-to-t from-emerald-500 to-cyan-400'
                  : 'bg-slate-600'
              }`}
            />
          );
        })}
      </div>

      <span className="text-[11px] font-mono font-medium">
        {isSpeaking ? `${normalized}%` : 'Listening'}
      </span>
    </div>
  );
};

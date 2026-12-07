import React from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import { History, RotateCcw, Clock, Layers, ArrowLeft } from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const { historyStack, restoreSnapshot, setActiveNavTab } = useClassroomStore();

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0b0f19] text-slate-100 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <History className="w-7 h-7 text-amber-400" />
              <span>Lecture Topic History &amp; Blackboard Snapshots</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Roll back to previous explanations or restore diagrams presented earlier in this session.
            </p>
          </div>

          <button
            onClick={() => setActiveNavTab('blackboard')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Blackboard</span>
          </button>
        </div>

        {historyStack.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/50 rounded-2xl border border-slate-800 text-slate-500">
            No previous snapshots yet. Snapshots are created automatically as new topics are presented.
          </div>
        ) : (
          <div className="space-y-3">
            {historyStack.map((snap, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-sm hover:border-slate-700 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>{new Date(snap.timestamp).toLocaleTimeString()}</span>
                    <span>•</span>
                    <span className="font-mono text-slate-500">{snap.blocks.length} visual blocks</span>
                  </div>
                  <h4 className="text-base font-semibold text-slate-200">{snap.topic}</h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    {snap.blocks.map((b) => (
                      <span key={b.id} className="px-2 py-0.5 rounded bg-slate-800 text-[11px] text-slate-300">
                        {b.type}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    restoreSnapshot(snap);
                    setActiveNavTab('blackboard');
                  }}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Snapshot</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

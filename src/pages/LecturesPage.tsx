import React, { useState } from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import { StorageService } from '../services/storage';
import {
  FolderKanban,
  Clock,
  Play,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';

export const LecturesPage: React.FC = () => {
  const { allLectures, currentSubject, setActiveNavTab, startNewLecture } = useClassroomStore();
  const [filterSubject, setFilterSubject] = useState<string>('all');

  const handleOpenLecture = (lecture: any) => {
    useClassroomStore.setState({
      currentLecture: lecture,
      currentTopic: lecture.title,
      activeNavTab: 'blackboard',
    });
    useClassroomStore.getState().broadcastProjectorState();
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0b0f19] text-slate-100 custom-scrollbar">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <FolderKanban className="w-7 h-7 text-blue-500" />
              <span>Teaching Lectures &amp; Sessions</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Browse, reopen, or review past intelligent blackboard presentations.
            </p>
          </div>

          <button
            onClick={() => {
              const title = prompt('Enter new lecture title:');
              if (title) startNewLecture(title, currentSubject.id);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-2 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Lecture</span>
          </button>
        </div>

        {/* Lectures Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allLectures.map((lec) => {
            const isActive = lec.status === 'active';
            return (
              <div
                key={lec.id}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isActive ? 'CURRENT SESSION' : 'COMPLETED'}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(lec.startTime).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-100 group-hover:text-blue-400 transition-colors">
                    {lec.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {lec.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">
                    Mode: {lec.presentationMode}
                  </span>
                  <button
                    onClick={() => handleOpenLecture(lec)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white text-xs font-medium transition-colors"
                  >
                    <span>Open Blackboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

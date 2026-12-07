import React, { useState } from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  BookMarked,
  Files,
  Sparkles,
  History,
  Settings as SettingsIcon,
  ChevronLeft,
  GraduationCap,
  X,
  Play,
  MonitorPlay,
} from 'lucide-react';

export const LeftSidebar: React.FC = () => {
  const {
    sidebarOpen,
    activeNavTab,
    subjects,
    setActiveNavTab,
    startNewLecture,
    setSidebarOpen,
  } = useClassroomStore();

  const [showNewLectureModal, setShowNewLectureModal] = useState(false);
  const [newLectureTitle, setNewLectureTitle] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState(subjects[0]?.id || 'subj-cs');

  const navItems = [
    { id: 'blackboard', label: 'Live Blackboard', icon: LayoutDashboard },
    { id: 'projector', label: 'Student Projector View', icon: MonitorPlay },
    { id: 'lectures', label: 'My Lectures', icon: FolderKanban },
    { id: 'subjects', label: 'Subjects', icon: BookMarked },
    { id: 'materials', label: 'Teaching Materials', icon: Files },
    { id: 'history', label: 'Lecture History & Notes', icon: History },
    { id: 'settings', label: 'Settings & Models', icon: SettingsIcon },
  ];

  const handleCreateLecture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLectureTitle.trim()) return;
    startNewLecture(newLectureTitle.trim(), selectedSubjectId);
    setNewLectureTitle('');
    setShowNewLectureModal(false);
  };

  if (!sidebarOpen) return null;

  return (
    <>
      <aside className="w-64 bg-slate-900/95 border-r border-slate-800 flex flex-col h-full text-slate-300 z-30 select-none shrink-0 transition-all">
        {/* Quick Action: Start New Lecture Button */}
        <div className="p-3 border-b border-slate-800">
          <button
            onClick={() => setShowNewLectureModal(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all group"
          >
            <PlusCircle className="w-4 h-4 transition-transform group-hover:rotate-90" />
            <span>Start New Lecture</span>
          </button>
        </div>

        {/* Primary Navigation Menu */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          <div className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Teaching Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNavTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveNavTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Active Course Subjects
          </div>
          <div className="space-y-1">
            {subjects.map((subj) => (
              <button
                key={subj.id}
                onClick={() => {
                  useClassroomStore.setState({ currentSubject: subj });
                  setActiveNavTab('blackboard');
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 truncate flex items-center gap-2"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                <span className="truncate">{subj.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom System Card */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-xs">
              <span className="font-semibold text-slate-200">Gemini 3.8 Flash</span>
              <span className="text-[10px] text-slate-400">Server Orchestrator Active</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Start New Lecture Modal */}
      {showNewLectureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-base">Start a New Teaching Session</h3>
              </div>
              <button
                onClick={() => setShowNewLectureModal(false)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateLecture} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Lecture Title
                </label>
                <input
                  type="text"
                  required
                  value={newLectureTitle}
                  onChange={(e) => setNewLectureTitle(e.target.value)}
                  placeholder="e.g. Computer Networks: Switching and Routing"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Course Subject
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300 leading-relaxed">
                Starting a lecture creates an interactive smart blackboard workspace with version history and automatic topic understanding.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewLectureModal(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-500/25 flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Begin Session</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

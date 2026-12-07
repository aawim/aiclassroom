import React, { useState } from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import { StorageService } from '../services/storage';
import { BookMarked, Plus, ArrowRight, GraduationCap } from 'lucide-react';

export const SubjectsPage: React.FC = () => {
  const { subjects, setActiveNavTab } = useClassroomStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const added = StorageService.addSubject(name.trim(), desc.trim());
    useClassroomStore.setState((prev) => ({ subjects: [...prev.subjects, added] }));
    setName('');
    setDesc('');
    setShowAdd(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0b0f19] text-slate-100 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              <BookMarked className="w-7 h-7 text-emerald-400" />
              <span>Teaching Disciplines &amp; Course Subjects</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Organize your curriculum topics, course notes, and blackboard presentations by academic subject.
            </p>
          </div>

          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Subject</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddSubject}
            className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3"
          >
            <h3 className="text-sm font-semibold text-slate-200">New Academic Subject</h3>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Distributed Operating Systems"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            />
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={2}
              placeholder="Brief course description and curriculum scope..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-blue-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium"
              >
                Save Subject
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((s) => (
            <div
              key={s.id}
              className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-all space-y-3 shadow-md"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-100">{s.name}</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{s.description}</p>
              <div className="pt-2 border-t border-slate-800/80 flex justify-end">
                <button
                  onClick={() => {
                    useClassroomStore.setState({ currentSubject: s, activeNavTab: 'blackboard' });
                  }}
                  className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-medium"
                >
                  <span>Select for Teaching</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

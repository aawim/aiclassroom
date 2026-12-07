import React, { useState } from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import { StorageService } from '../services/storage';
import { Files, UploadCloud, FileText, CheckCircle2, Trash2 } from 'lucide-react';

export const TeachingMaterialsPage: React.FC = () => {
  const { currentSubject } = useClassroomStore();
  const [materials, setMaterials] = useState(() => StorageService.getMaterials());
  const [isUploading, setIsUploading] = useState(false);

  const handleSimulateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setTimeout(() => {
      const added = StorageService.addMaterial({
        subjectId: currentSubject.id,
        fileName: file.name,
        fileType: file.type || 'application/pdf',
        storageReference: `local://${file.name}`,
        sizeBytes: file.size,
      });
      setMaterials(StorageService.getMaterials());
      setIsUploading(false);
    }, 600);
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0b0f19] text-slate-100 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Files className="w-7 h-7 text-indigo-400" />
            <span>Course Teaching Materials &amp; Syllabus Notes</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Upload PDF textbooks, lecture slides, and curriculum notes. Gemini references these during speech analysis to generate accurate diagrams and definitions.
          </p>
        </div>

        {/* Upload Zone */}
        <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-900/40 hover:bg-slate-900/70 transition-all text-center">
          <UploadCloud className="w-10 h-10 text-blue-400 mb-3" />
          <span className="text-sm font-semibold text-slate-200">
            {isUploading ? 'Indexing document into local syllabus...' : 'Click or drag course PDF / syllabus notes to upload'}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Supports PDF, DOCX, Markdown, Text notes (Stored in local classroom repository)
          </span>
          <input
            type="file"
            onChange={handleSimulateUpload}
            className="hidden"
            accept=".pdf,.docx,.txt,.md"
          />
        </label>

        {/* Materials List */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Indexed Course Documents ({materials.length})
          </h3>
          <div className="space-y-2">
            {materials.map((mat) => (
              <div
                key={mat.id}
                className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{mat.fileName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {mat.fileType} • {mat.sizeBytes ? `${Math.round(mat.sizeBytes / 1024)} KB` : 'Local reference'} • Uploaded {new Date(mat.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Indexed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

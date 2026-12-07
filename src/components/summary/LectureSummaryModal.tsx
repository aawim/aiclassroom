import React, { useState } from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import {
  X,
  FileCheck,
  Download,
  Printer,
  Copy,
  Check,
  BookOpen,
  HelpCircle,
  Lightbulb,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';

export const LectureSummaryModal: React.FC = () => {
  const {
    showSummaryModal,
    lectureSummaryData,
    currentLecture,
    setShowSummaryModal,
  } = useClassroomStore();

  const [copied, setCopied] = useState(false);

  if (!showSummaryModal || !lectureSummaryData) return null;

  const data = lectureSummaryData;

  const generateMarkdown = () => {
    return `# ${data.lectureTitle}
**Subject:** ${data.subject}  
**Date:** ${data.teachingDate}  

---

## 1. Topics Covered
${data.topicsCovered.map((t) => `- ${t}`).join('\n')}

## 2. Key Definitions
${data.importantDefinitions.map((d) => `### ${d.term}\n> ${d.definition}\n`).join('\n')}

## 3. Core Explanations
${data.keyExplanations.map((e) => `- ${e}`).join('\n')}

## 4. Real-World Examples
${data.examplesUsed.map((ex) => `- ${ex}`).join('\n')}

## 5. Questions Discussed
${data.questionsDiscussed.map((q) => `- ${q}`).join('\n')}

## 6. Student Revision Notes
${data.studentRevisionNotes.map((n) => `1. ${n}`).join('\n')}

## 7. Authoritative References
${data.sourceReferences.map((r) => `- [${r.title}](${r.url})`).join('\n')}
`;
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(generateMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    const element = document.createElement('a');
    const file = new Blob([generateMarkdown()], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${data.lectureTitle.replace(/\s+/g, '_')}_Summary.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-100">{data.lectureTitle}</h3>
              <p className="text-xs text-slate-400">
                {data.subject} • {data.teachingDate}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyMarkdown}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>

            <button
              onClick={handleDownloadMarkdown}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .md</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={() => setShowSummaryModal(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-slate-200">
          {/* Topics Covered */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Topics Covered
            </h4>
            <div className="flex flex-wrap gap-2">
              {data.topicsCovered.map((t, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-medium"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Key Definitions */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span>Key Technical Definitions</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.importantDefinitions.map((def, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
                  <span className="font-semibold text-sm text-blue-400 block mb-1">
                    {def.term}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">{def.definition}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Key Explanations & Examples */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                Core Conceptual Explanations
              </h4>
              <ul className="space-y-2">
                {data.keyExplanations.map((exp, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                    <span className="text-blue-400 font-bold">•</span>
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <span>Real-World Classroom Examples</span>
              </h4>
              <ul className="space-y-2">
                {data.examplesUsed.map((ex, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                    <span className="text-amber-400 font-bold">•</span>
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Student Revision Notes */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/30 to-slate-950 border border-emerald-500/20">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              <span>Student Study &amp; Revision Guide</span>
            </h4>
            <div className="space-y-2">
              {data.studentRevisionNotes.map((note, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono text-[10px] shrink-0 font-bold">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{note}</span>
                </div>
              ))}
            </div>
          </div>

          {/* References */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Verified Source References
            </h4>
            <div className="space-y-1.5">
              {data.sourceReferences.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-blue-400 hover:underline"
                >
                  <span>{ref.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

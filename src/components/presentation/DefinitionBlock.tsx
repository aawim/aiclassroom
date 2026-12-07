import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

interface Props {
  title?: string;
  content: string;
  data?: {
    term?: string;
    domain?: string;
  };
  isStudentView?: boolean;
}

export const DefinitionBlock: React.FC<Props> = ({
  title,
  content,
  data,
  isStudentView,
}) => {
  return (
    <div className="w-full rounded-2xl bg-gradient-to-r from-blue-950/40 via-slate-900/60 to-slate-900/40 border border-blue-500/30 p-5 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center gap-2 mb-2">
        <span className="p-1 rounded bg-blue-500/20 text-blue-400">
          <BookOpen className="w-4 h-4" />
        </span>
        <span className="text-xs font-semibold tracking-wide uppercase text-blue-400">
          {data?.domain || 'Core Principle / Definition'}
        </span>
        {data?.term && (
          <span className="ml-auto px-2 py-0.5 rounded-full text-[11px] font-mono bg-blue-500/10 text-blue-300 border border-blue-500/20">
            {data.term}
          </span>
        )}
      </div>

      <h3
        className={`font-serif font-bold text-slate-100 tracking-tight leading-snug ${
          isStudentView ? 'text-3xl mb-3' : 'text-xl mb-2'
        }`}
      >
        {title || data?.term || 'Key Concept Definition'}
      </h3>

      <div className="flex items-start gap-3">
        <div className="w-1 self-stretch rounded-full bg-gradient-to-b from-blue-400 to-indigo-500 shrink-0" />
        <p
          className={`text-slate-200 font-sans leading-relaxed ${
            isStudentView ? 'text-2xl font-light' : 'text-base font-normal'
          }`}
        >
          {content}
        </p>
      </div>
    </div>
  );
};

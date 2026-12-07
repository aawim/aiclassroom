import React from 'react';
import { Binary, Sparkles } from 'lucide-react';

interface Props {
  title?: string;
  content?: string;
  data?: {
    formula: string;
    explanation?: string;
    variables?: { symbol: string; label: string }[];
  };
  isStudentView?: boolean;
}

export const FormulaBlock: React.FC<Props> = ({ title, content, data, isStudentView }) => {
  const formula = data?.formula || content || 'C = B \\log_2(1 + SNR)';

  return (
    <div className="w-full rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 shadow-xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
          <Binary className="w-5 h-5" />
        </span>
        <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
          {title || 'Mathematical Formulation'}
        </h4>
      </div>

      <div className="my-4 py-4 px-6 rounded-xl bg-slate-950/80 border border-indigo-500/20 flex items-center justify-center">
        <span
          className={`font-mono text-indigo-300 font-bold tracking-widest ${
            isStudentView ? 'text-4xl' : 'text-2xl'
          }`}
        >
          {formula}
        </span>
      </div>

      {(content || data?.explanation) && (
        <p className={`text-slate-300 leading-relaxed ${isStudentView ? 'text-xl' : 'text-sm'}`}>
          {data?.explanation || content}
        </p>
      )}

      {data?.variables && data.variables.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs text-slate-400">
          {data.variables.map((v, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="font-mono text-indigo-400 font-semibold">{v.symbol}:</span>
              <span>{v.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

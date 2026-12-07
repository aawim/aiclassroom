import React, { useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';

interface Props {
  title?: string;
  content?: string;
  data?: {
    code: string;
    language?: string;
  };
  isStudentView?: boolean;
}

export const CodeBlock: React.FC<Props> = ({ title, content, data, isStudentView }) => {
  const [copied, setCopied] = useState(false);
  const code = data?.code || content || '// No code snippet provided';
  const language = data?.language || 'python';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full rounded-2xl bg-slate-950 border border-slate-800 shadow-xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <Code2 className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-semibold text-slate-300">
            {title || 'Algorithm Implementation'}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
            {language}
          </span>
        </div>

        {!isStudentView && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800/80 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        )}
      </div>

      <div className="p-4 overflow-x-auto font-mono bg-slate-950 text-slate-200">
        <pre className={`${isStudentView ? 'text-lg leading-relaxed' : 'text-sm leading-normal'}`}>
          <code>{code}</code>
        </pre>
      </div>

      {content && data?.code && (
        <div className="px-4 py-2.5 bg-slate-900/50 border-t border-slate-800/60 text-xs text-slate-400">
          {content}
        </div>
      )}
    </div>
  );
};

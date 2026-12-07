import React from 'react';
import { Columns3 } from 'lucide-react';

interface Props {
  title?: string;
  content?: string;
  data?: {
    headers: string[];
    rows: string[][];
  };
  isStudentView?: boolean;
}

export const ComparisonTableBlock: React.FC<Props> = ({
  title,
  content,
  data,
  isStudentView,
}) => {
  const headers = data?.headers || ['Feature', 'Option A', 'Option B'];
  const rows = data?.rows || [];

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-700/60">
        <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
          <Columns3 className="w-5 h-5" />
        </div>
        <div>
          <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
            {title || 'Comparative Matrix'}
          </h4>
          {content && <p className="text-xs text-slate-400">{content}</p>}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700/70 shadow-sm bg-slate-900/60">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/90 border-b border-slate-700">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={`px-4 py-3 font-semibold text-slate-200 uppercase tracking-wider ${
                    i === 0 ? 'text-slate-400 w-1/4' : 'text-blue-300'
                  } ${isStudentView ? 'text-base' : 'text-xs'}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="hover:bg-slate-800/40 transition-colors group"
              >
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-4 py-3 text-slate-300 leading-relaxed ${
                      cIdx === 0 ? 'font-medium text-slate-400 bg-slate-800/20' : ''
                    } ${isStudentView ? 'text-lg' : 'text-sm'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

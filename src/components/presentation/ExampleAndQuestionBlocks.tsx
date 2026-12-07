import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';

interface ExampleProps {
  title?: string;
  content: string;
  data?: {
    scenario?: string;
    takeaway?: string;
  };
  isStudentView?: boolean;
}

export const ExampleBlock: React.FC<ExampleProps> = ({ title, content, data, isStudentView }) => {
  return (
    <div className="w-full rounded-2xl bg-amber-950/20 border border-amber-500/30 p-5 shadow-lg">
      <div className="flex items-center gap-2 mb-2 text-amber-400">
        <Lightbulb className="w-5 h-5" />
        <h4 className={`font-semibold ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
          {title || 'Real-World Case Study'}
        </h4>
      </div>

      <p className={`text-slate-200 leading-relaxed mb-3 ${isStudentView ? 'text-xl' : 'text-base'}`}>
        {data?.scenario || content}
      </p>

      {data?.takeaway && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/20 text-amber-200 text-sm flex items-start gap-2">
          <span className="font-semibold shrink-0">Key Takeaway:</span>
          <span>{data.takeaway}</span>
        </div>
      )}
    </div>
  );
};

interface QuestionProps {
  title?: string;
  content: string;
  data?: {
    question?: string;
    options?: string[];
    answer?: string;
  };
  isStudentView?: boolean;
}

export const QuestionBlock: React.FC<QuestionProps> = ({ title, content, data, isStudentView }) => {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  const question = data?.question || content || 'Question for the class';
  const options = data?.options || [
    'Option A: Local Switch Broadcast',
    'Option B: Default Gateway Routing',
    'Option C: Direct P2P Wireless',
  ];
  const answer = data?.answer || options[0];

  return (
    <div className="w-full rounded-2xl bg-purple-950/25 border border-purple-500/30 p-6 shadow-xl">
      <div className="flex items-center gap-2 mb-3 text-purple-400">
        <HelpCircle className="w-5 h-5" />
        <span className="text-xs font-semibold uppercase tracking-wider">Interactive Classroom Check</span>
      </div>

      <h3 className={`font-semibold text-slate-100 mb-4 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
        {question}
      </h3>

      <div className="space-y-2 mb-4">
        {options.map((opt, idx) => {
          const isChosen = selectedIdx === idx;
          const isCorrect = opt === answer;
          return (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`w-full text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between ${
                isChosen
                  ? 'border-purple-400 bg-purple-900/40 text-purple-100'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300'
              } ${isStudentView ? 'text-xl py-4' : 'text-sm'}`}
            >
              <span>{opt}</span>
              {revealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {revealed && isChosen && !isCorrect && <XCircle className="w-5 h-5 text-red-400" />}
            </button>
          );
        })}
      </div>

      {!isStudentView && (
        <div className="flex items-center justify-between pt-2 border-t border-purple-500/20 text-xs">
          <button
            onClick={() => setRevealed(!revealed)}
            className="text-purple-300 hover:text-purple-100 underline transition-colors"
          >
            {revealed ? 'Hide Answer' : 'Reveal Correct Answer to Students'}
          </button>
          {revealed && <span className="text-emerald-400 font-mono">Answer: {answer}</span>}
        </div>
      )}
    </div>
  );
};

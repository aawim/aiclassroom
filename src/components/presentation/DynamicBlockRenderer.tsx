import React, { useState } from 'react';
import {
  PresentationBlock,
} from '../../types';
import {
  Trash2,
  Highlighter,
  ArrowUp,
  ArrowDown,
  Edit2,
  Check,
  X,
  FileText,
  List,
  Clock,
  BarChart3,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import { MermaidDiagramBlock } from './MermaidDiagramBlock';
import { ComparisonTableBlock } from './ComparisonTableBlock';
import { DefinitionBlock } from './DefinitionBlock';
import { CodeBlock } from './CodeBlock';
import { FormulaBlock } from './FormulaBlock';
import { ExampleBlock, QuestionBlock } from './ExampleAndQuestionBlocks';

interface Props {
  block: PresentationBlock;
  isStudentView?: boolean;
  onUpdate?: (updated: PresentationBlock) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
}

export const DynamicBlockRenderer: React.FC<Props> = ({
  block,
  isStudentView = false,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(block.title);
  const [editContent, setEditContent] = useState(block.content);

  const handleSaveEdit = () => {
    if (onUpdate) {
      onUpdate({
        ...block,
        title: editTitle,
        content: editContent,
      });
    }
    setIsEditing(false);
  };

  const handleToggleHighlight = () => {
    if (onUpdate) {
      onUpdate({
        ...block,
        highlighted: !block.highlighted,
      });
    }
  };

  const renderContent = () => {
    switch (block.type) {
      case 'title':
        return (
          <div className="py-2">
            <h2
              className={`font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-white to-blue-400 ${
                isStudentView ? 'text-4xl md:text-5xl mb-3' : 'text-2xl md:text-3xl mb-1.5'
              }`}
            >
              {block.title}
            </h2>
            {block.content && (
              <p
                className={`text-slate-300 font-light leading-relaxed ${
                  isStudentView ? 'text-2xl' : 'text-base'
                }`}
              >
                {block.content}
              </p>
            )}
          </div>
        );

      case 'explanation':
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-400">
              <FileText className="w-5 h-5 shrink-0" />
              <h3 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
                {block.title}
              </h3>
            </div>
            <p
              className={`text-slate-200 font-sans leading-relaxed whitespace-pre-line ${
                isStudentView ? 'text-2xl font-light leading-relaxed' : 'text-base font-normal'
              }`}
            >
              {block.content}
            </p>
          </div>
        );

      case 'definition':
        return (
          <DefinitionBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'bulletList':
        const items = block.data?.items || (block.content ? [block.content] : []);
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <List className="w-5 h-5" />
              <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
                {block.title}
              </h4>
            </div>
            {block.content && !block.data?.items && (
              <p className="text-sm text-slate-400 mb-2">{block.content}</p>
            )}
            <ul className="space-y-2.5">
              {items.map((item: string, i: number) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span
                    className={`text-slate-200 leading-relaxed ${
                      isStudentView ? 'text-2xl font-light' : 'text-base'
                    }`}
                  >
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'comparison':
        return (
          <ComparisonTableBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'mermaid':
      case 'flowchart':
        return (
          <MermaidDiagramBlock
            title={block.title}
            code={block.data?.code || 'graph TD\n  A[Start] --> B[Process]'}
            description={block.content}
            isStudentView={isStudentView}
          />
        );

      case 'code':
        return (
          <CodeBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'formula':
        return (
          <FormulaBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'example':
        return (
          <ExampleBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'question':
        return (
          <QuestionBlock
            title={block.title}
            content={block.content}
            data={block.data}
            isStudentView={isStudentView}
          />
        );

      case 'summary':
        const bullets = block.data?.bulletPoints || [block.content];
        return (
          <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-950/30 to-slate-900 border border-emerald-500/30 p-5 shadow-xl">
            <div className="flex items-center gap-2 mb-3 text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
              <h4 className={`font-bold ${isStudentView ? 'text-3xl' : 'text-xl'}`}>
                {block.title || 'Topic Synthesis'}
              </h4>
            </div>
            <ul className="space-y-2">
              {bullets.map((pt: string, idx: number) => (
                <li key={idx} className="flex items-start gap-2.5 text-slate-200">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span className={`${isStudentView ? 'text-2xl' : 'text-base'}`}>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        );

      case 'timeline':
        const events = block.data?.events || [
          { time: '1969', event: 'ARPANET Created' },
          { time: '1983', event: 'TCP/IP Standardized' },
          { time: '1991', event: 'World Wide Web Public Launch' },
        ];
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <Clock className="w-5 h-5" />
              <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
                {block.title || 'Historical Evolution'}
              </h4>
            </div>
            <div className="relative border-l-2 border-amber-500/30 ml-4 pl-4 space-y-4">
              {events.map((ev: any, idx: number) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-amber-400 border-2 border-slate-900" />
                  <span className="text-xs font-mono text-amber-400 font-bold block">{ev.time}</span>
                  <span className={`text-slate-200 ${isStudentView ? 'text-xl' : 'text-sm'}`}>{ev.event}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'chart':
        return (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-cyan-400">
              <BarChart3 className="w-5 h-5" />
              <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
                {block.title || 'Performance Metrics'}
              </h4>
            </div>
            <p className="text-xs text-slate-400">{block.content}</p>
            {/* Visual SVG bar chart */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-end gap-6 h-48 justify-around">
              <div className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-mono text-slate-400">&lt; 2 ms</span>
                <div className="w-12 bg-blue-500 rounded-t-lg transition-all" style={{ height: '30%' }} />
                <span className="text-xs text-slate-300 font-medium">LAN Latency</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-mono text-slate-400">~ 75 ms</span>
                <div className="w-12 bg-purple-500 rounded-t-lg transition-all" style={{ height: '85%' }} />
                <span className="text-xs text-slate-300 font-medium">WAN Latency</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-mono text-slate-400">10 Gbps</span>
                <div className="w-12 bg-emerald-500 rounded-t-lg transition-all" style={{ height: '95%' }} />
                <span className="text-xs text-slate-300 font-medium">LAN Speed</span>
              </div>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-300">
              <ImageIcon className="w-5 h-5 text-indigo-400" />
              <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-2xl' : 'text-lg'}`}>
                {block.title}
              </h4>
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center min-h-56">
              {block.data?.imageUrl ? (
                <img
                  src={block.data.imageUrl}
                  alt={block.title}
                  className="max-h-80 w-auto object-contain rounded-lg"
                />
              ) : (
                <div className="p-6 text-center text-slate-500">
                  <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{block.content || 'Visual presentation graphic'}</p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-1">
            <h4 className="font-semibold text-slate-100">{block.title}</h4>
            <p className="text-slate-300 text-sm">{block.content}</p>
          </div>
        );
    }
  };

  return (
    <div
      className={`relative group rounded-2xl p-5 transition-all duration-200 ${
        block.highlighted
          ? 'bg-slate-900/90 ring-2 ring-yellow-400/80 shadow-[0_0_25px_rgba(250,204,21,0.25)]'
          : 'bg-slate-900/60 hover:bg-slate-900/85 border border-slate-800/80 hover:border-slate-700/80 shadow-md backdrop-blur-sm'
      }`}
    >
      {/* Teacher controls header on hover */}
      {!isStudentView && (
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-slate-800/90 backdrop-blur px-1.5 py-1 rounded-lg border border-slate-700/80 shadow-lg z-10">
          <button
            onClick={handleToggleHighlight}
            title={block.highlighted ? 'Remove highlight' : 'Highlight to students'}
            className={`p-1 rounded hover:bg-slate-700 transition-colors ${
              block.highlighted ? 'text-yellow-400' : 'text-slate-400'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setIsEditing(!isEditing)}
            title="Edit block text"
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          {onMoveUp && (
            <button
              onClick={() => onMoveUp(block.id)}
              title="Move block up"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          {onMoveDown && (
            <button
              onClick={() => onMoveDown(block.id)}
              title="Move block down"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(block.id)}
              title="Delete block"
              className="p-1 rounded text-red-400 hover:text-red-300 hover:bg-red-950/50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Editing inline state */}
      {isEditing ? (
        <div className="space-y-3 p-2 bg-slate-950/70 rounded-xl border border-blue-500/40">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-100 text-sm focus:outline-none focus:border-blue-400"
            placeholder="Block title..."
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            rows={3}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 text-sm focus:outline-none focus:border-blue-400 font-sans"
            placeholder="Block explanation content..."
          />
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-2.5 py-1 text-xs text-slate-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-500 text-white rounded-md font-medium flex items-center gap-1 shadow"
            >
              <Check className="w-3 h-3" /> Save Changes
            </button>
          </div>
        </div>
      ) : (
        renderContent()
      )}
    </div>
  );
};

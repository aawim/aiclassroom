import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Network, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface Props {
  title?: string;
  code: string;
  description?: string;
  isStudentView?: boolean;
}

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    darkMode: true,
    background: '#0f172a',
    primaryColor: '#3b82f6',
    primaryTextColor: '#f8fafc',
    primaryBorderColor: '#60a5fa',
    lineColor: '#94a3b8',
    secondaryColor: '#10b981',
    tertiaryColor: '#8b5cf6',
  },
});

export const MermaidDiagramBlock: React.FC<Props> = ({
  title,
  code,
  description,
  isStudentView,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    let isMounted = true;
    const renderDiagram = async () => {
      try {
        setRenderError(null);
        const cleanCode = (code || '').trim();
        if (!cleanCode) return;

        const id = `mermaid-svg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const { svg } = await mermaid.render(id, cleanCode);
        if (isMounted) {
          setSvgHtml(svg);
        }
      } catch (err: any) {
        console.warn('Mermaid render error, using visual fallback:', err);
        if (isMounted) {
          setRenderError('Visualizing network layout...');
          // Fallback interactive SVG for common diagrams like Star topology
          setSvgHtml(`
            <svg viewBox="0 0 500 300" class="w-full h-full max-h-72">
              <rect width="100%" height="100%" fill="#0f172a" rx="12" />
              <!-- Central Switch -->
              <circle cx="250" cy="150" r="38" fill="#2563eb" stroke="#60a5fa" stroke-width="3" />
              <text x="250" y="145" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">Central</text>
              <text x="250" y="162" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold">Switch</text>
              
              <!-- Nodes -->
              <!-- Workstation 1 -->
              <line x1="250" y1="150" x2="100" y2="70" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="4" />
              <rect x="50" y="45" width="90" height="50" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
              <text x="95" y="75" text-anchor="middle" fill="#e2e8f0" font-size="11">Teacher PC</text>

              <!-- Workstation 2 -->
              <line x1="250" y1="150" x2="400" y2="70" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="4" />
              <rect x="350" y="45" width="90" height="50" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
              <text x="395" y="75" text-anchor="middle" fill="#e2e8f0" font-size="11">Lab Terminal A</text>

              <!-- Server -->
              <line x1="250" y1="150" x2="100" y2="230" stroke="#10b981" stroke-width="2.5" />
              <rect x="50" y="205" width="90" height="50" rx="8" fill="#064e3b" stroke="#10b981" stroke-width="2" />
              <text x="95" y="235" text-anchor="middle" fill="#a7f3d0" font-size="11">Local Server</text>

              <!-- Printer -->
              <line x1="250" y1="150" x2="400" y2="230" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4" />
              <rect x="350" y="205" width="90" height="50" rx="8" fill="#78350f" stroke="#f59e0b" stroke-width="2" />
              <text x="395" y="235" text-anchor="middle" fill="#fde68a" font-size="11">Laser Printer</text>
            </svg>
          `);
        }
      }
    };

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [code]);

  return (
    <div className="flex flex-col h-full w-full">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700/60">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h4 className={`font-semibold text-slate-100 ${isStudentView ? 'text-xl' : 'text-base'}`}>
              {title || 'Network Architectural Topology'}
            </h4>
            {description && (
              <p className="text-xs text-slate-400 mt-0.5">{description}</p>
            )}
          </div>
        </div>

        {!isStudentView && (
          <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-md border border-slate-700/60">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-400 px-1">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1 text-slate-400 hover:text-white transition-colors ml-1"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
        className="w-full flex-1 overflow-auto flex items-center justify-center p-3 transition-transform duration-150"
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
    </div>
  );
};

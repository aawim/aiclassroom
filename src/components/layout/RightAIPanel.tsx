import React, { useState } from 'react';
import { useClassroomStore } from '../../store/useClassroomStore';
import {
  Sparkles,
  Check,
  X,
  ExternalLink,
  Search,
  MessageSquare,
  Activity,
  Layers,
  ChevronRight,
  ShieldCheck,
  ListPlus,
  BookOpen,
  ArrowRight,
} from 'lucide-react';

export const RightAIPanel: React.FC = () => {
  const {
    aiPanelOpen,
    currentTopic,
    teachingContext,
    suggestedNextTopics,
    transcriptSegments,
    interimTranscript,
    aiSuggestions,
    searchResults,
    aiActivityLog,
    approveSuggestion,
    rejectSuggestion,
    applyPresentationAction,
    setSearchResults,
    addActivityLog,
  } = useClassroomStore();

  const [activeTab, setActiveTab] = useState<'assistant' | 'search' | 'history'>('assistant');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  if (!aiPanelOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setIsSearching(true);
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (Array.isArray(data.results)) {
        setSearchResults(data.results);
        addActivityLog(`Educational search returned ${data.results.length} verified references for "${searchQuery}".`, 'info');
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddTopicToBoard = (topicName: string) => {
    applyPresentationAction({
      topic: topicName,
      intent: 'NEW_TOPIC',
      operation: 'APPEND',
      blocks: [
        {
          id: `block-${Date.now()}`,
          type: 'explanation',
          title: topicName,
          content: `Teaching module on ${topicName}. Spoken explanations will automatically populate relevant diagrams and data tables.`,
        },
      ],
      explanation: `Teacher selected suggested topic: "${topicName}"`,
    });
  };

  return (
    <aside className="w-80 lg:w-96 bg-slate-900/95 border-l border-slate-800 flex flex-col h-full text-slate-300 z-30 select-none shrink-0 transition-all">
      {/* Header Tabs */}
      <div className="flex items-center border-b border-slate-800 px-2 pt-2 bg-slate-950/40">
        <button
          onClick={() => setActiveTab('assistant')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'assistant'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Assistant</span>
          {aiSuggestions.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-blue-500 text-white text-[10px] flex items-center justify-center font-bold">
              {aiSuggestions.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('search')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'search'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Content Search</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
            activeTab === 'history'
              ? 'border-blue-500 text-blue-400 bg-slate-900/80 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>AI Log</span>
        </button>
      </div>

      {/* Tab 1: AI Assistant (Live Transcript + Suggestions + Current Context) */}
      {activeTab === 'assistant' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
          {/* Current Detected Topic Card */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-950/40 to-slate-900 border border-blue-500/20 shadow-md">
            <div className="flex items-center justify-between text-xs text-blue-400 font-semibold mb-1">
              <span>DETECTED TOPIC</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                ACTIVE
              </span>
            </div>
            <h4 className="text-base font-bold text-slate-100">{currentTopic}</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">{teachingContext}</p>
          </div>

          {/* Pending AI Suggestions (Assisted Mode) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span>AI Material Suggestions</span>
              </span>
              <span className="text-[11px] text-slate-500">
                {aiSuggestions.length} pending
              </span>
            </div>

            {aiSuggestions.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-center text-xs text-slate-500">
                Listening to lecture speech. When relevant topics arise, visual suggestions appear here for your approval.
              </div>
            ) : (
              aiSuggestions.map((sug) => (
                <div
                  key={sug.id}
                  className="p-3.5 rounded-xl bg-slate-950 border border-blue-500/30 shadow-lg space-y-2.5 animate-fadeIn"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200 truncate">
                      {sug.topic}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                      {Math.round(sug.confidence * 100)}% match
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {sug.explanation}
                  </p>

                  <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <span className="text-slate-500">Generates:</span>
                    <span className="font-medium text-blue-300">
                      {sug.blocks.map((b) => b.type).join(', ')}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => approveSuggestion(sug.id)}
                      className="flex-1 py-1.5 px-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-all shadow"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Present</span>
                    </button>
                    <button
                      onClick={() => rejectSuggestion(sug.id)}
                      className="py-1.5 px-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-xs font-medium transition-colors"
                      title="Dismiss"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Suggested Next Topics */}
          {suggestedNextTopics.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <ListPlus className="w-3.5 h-3.5 text-indigo-400" />
                <span>Suggested Follow-up Concepts</span>
              </span>
              <div className="space-y-1.5">
                {suggestedNextTopics.map((topic, i) => (
                  <button
                    key={i}
                    onClick={() => handleAddTopicToBoard(topic)}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 text-xs text-slate-300 flex items-center justify-between group transition-all"
                  >
                    <span className="truncate pr-2">{topic}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Continuous Speech Transcript */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>Live Lecture Transcript</span>
              </span>
              <span className="text-[10px] text-slate-500">Web Speech API</span>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 space-y-2 text-xs font-sans custom-scrollbar">
              {transcriptSegments.length === 0 && !interimTranscript && (
                <p className="text-slate-500 italic text-center py-2">
                  No speech recorded yet. Speak into the microphone to see live transcript stream.
                </p>
              )}

              {transcriptSegments.slice(-6).map((seg) => (
                <div key={seg.id} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="font-semibold text-blue-400">{seg.speaker || 'Teacher'}</span>
                    <span>{seg.timestamp}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{seg.text}</p>
                </div>
              ))}

              {interimTranscript && (
                <div className="pt-1 text-slate-400 italic flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                  <span>{interimTranscript}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Educational Content Search */}
      {activeTab === 'search' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search verified concepts, RFCs, diagrams..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </form>

          <div className="space-y-2.5">
            {isSearching ? (
              <div className="text-center py-6 text-xs text-slate-400">
                Searching academic &amp; educational repositories...
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-500">
                Search verified Wikipedia, IETF standards, and classroom textbooks for reference material.
              </div>
            ) : (
              searchResults.map((res) => (
                <div
                  key={res.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 space-y-1.5 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      {res.sourceType}
                    </span>
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-blue-400 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <h5 className="font-semibold text-xs text-slate-200">{res.title}</h5>
                  <p className="text-xs text-slate-400 leading-relaxed">{res.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: AI Activity History */}
      {activeTab === 'history' && (
        <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar text-xs">
          <div className="text-slate-400 text-xs font-semibold mb-2">Orchestrator Event Log</div>
          {aiActivityLog.slice(-15).reverse().map((log) => (
            <div
              key={log.id}
              className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 space-y-1"
            >
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>{log.time}</span>
                <span
                  className={`uppercase px-1 rounded ${
                    log.type === 'gemini'
                      ? 'bg-blue-500/10 text-blue-400'
                      : log.type === 'action'
                      ? 'bg-purple-500/10 text-purple-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {log.type}
                </span>
              </div>
              <p className="text-slate-300 leading-normal">{log.text}</p>
            </div>
          ))}
        </div>
      )}
    </aside>
  );
};

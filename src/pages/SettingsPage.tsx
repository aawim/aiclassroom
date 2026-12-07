import React, { useState, useEffect } from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import {
  Settings as SettingsIcon,
  Sparkles,
  Server,
  Mic,
  Monitor,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Globe,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, addActivityLog } = useClassroomStore();

  const [ollamaStatus, setOllamaStatus] = useState<string | null>(null);
  const [testingOllama, setTestingOllama] = useState(false);

  const testOllamaConnection = async () => {
    try {
      setTestingOllama(true);
      const res = await fetch('/api/ollama/status');
      const data = await res.json();
      setOllamaStatus(data.status || 'Ready for Windows Desktop Native Bridge');
      addActivityLog('Tested local Ollama bridge status.', 'info');
    } catch (e) {
      setOllamaStatus('Could not reach Ollama endpoint');
    } finally {
      setTestingOllama(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-8 bg-[#0b0f19] text-slate-100 custom-scrollbar">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <SettingsIcon className="w-7 h-7 text-blue-500" />
            <span>AI Orchestrator &amp; Hardware Configuration</span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Configure Google Gemini cloud intelligence, Windows offline Ollama models, continuous speech recognition, and projector monitors.
          </p>
        </div>

        {/* Section 1: Google Gemini Server Orchestrator */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">Google Gemini Orchestrator</h3>
                <p className="text-xs text-slate-400">Server-side high-throughput multimodal intelligence</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Active Provider
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Model Engine
              </label>
              <select
                value={settings.geminiModel}
                onChange={(e) => updateSettings({ geminiModel: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="gemini-3.8-flash">gemini-3.8-flash (Recommended for live speech)</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ultra low latency)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Request Timeout (seconds)
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={settings.requestTimeoutSeconds}
                onChange={(e) => updateSettings({ requestTimeoutSeconds: parseInt(e.target.value) || 15 })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-blue-500/5 border border-blue-500/15 text-xs text-blue-300/90 leading-relaxed flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              All Gemini requests run through our secure Node.js full-stack backend via the modern <code>@google/genai</code> SDK. Your secret API key is never exposed to browser bundles.
            </span>
          </div>
        </div>

        {/* Section 2: Local Windows Ollama (Offline fallback) */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">Local Windows Ollama Integration</h3>
                <p className="text-xs text-slate-400">For completely offline classroom teaching on Windows desktop</p>
              </div>
            </div>
            <button
              onClick={testOllamaConnection}
              disabled={testingOllama}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${testingOllama ? 'animate-spin' : ''}`} />
              <span>Test Connection</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Local Ollama Endpoint
              </label>
              <input
                type="text"
                value={settings.ollamaEndpoint}
                onChange={(e) => updateSettings({ ollamaEndpoint: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Offline Model
              </label>
              <select
                value={settings.ollamaModel}
                onChange={(e) => updateSettings({ ollamaModel: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="llama3.2">llama3.2 (Default offline)</option>
                <option value="deepseek-r1:8b">deepseek-r1:8b (Offline reasoning)</option>
                <option value="mistral">mistral-7b</option>
                <option value="phi4">phi4</option>
              </select>
            </div>
          </div>

          {ollamaStatus && (
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-purple-300">
              {ollamaStatus}
            </div>
          )}
        </div>

        {/* Section 2.5: Microphone & Audio Input Diagnostics */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-red-500/10 text-red-400">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-100">Microphone &amp; Audio Input</h3>
                <p className="text-xs text-slate-400">Hardware input device monitoring, voice activity sensitivity, and volume meter</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Live Input Level:</span>
              <span className={`px-2 py-0.5 rounded font-mono text-xs font-bold ${useClassroomStore.getState().micVolume > 5 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                {useClassroomStore.getState().micVolume}%
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Input Audio Meter (Speak to test):</span>
              <span className="font-mono text-slate-400">{useClassroomStore.getState().isListening ? 'Microphone Active' : 'Microphone Muted'}</span>
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800 flex items-center">
              <div
                style={{ width: `${Math.min(100, Math.max(2, useClassroomStore.getState().micVolume))}%` }}
                className={`h-full rounded-full transition-all duration-75 ${
                  useClassroomStore.getState().micVolume > 5
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 shadow-[0_0_10px_rgba(20,184,166,0.5)]'
                    : 'bg-slate-700'
                }`}
              />
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              When microphone is started, the audio meter dynamically mirrors your voice volume using 16kHz PCM analysis. If the meter remains at 0%, ensure your browser permissions allow microphone access and your system microphone is not on physical mute.
            </p>
          </div>
        </div>

        {/* Section 3: Speech & Language Preferences */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-100">Speech &amp; Localization</h3>
              <p className="text-xs text-slate-400">Speech-to-text language and future multilingual expansion</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Teaching Language
              </label>
              <select
                value={settings.language}
                onChange={(e) => updateSettings({ language: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="en">English (US / UK / International)</option>
                <option value="ar">Arabic (العربية - Prepared)</option>
                <option value="dv">Dhivehi (ދިވެހި - Prepared)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Speech Recognition Engine
              </label>
              <select
                value={settings.speechProvider}
                onChange={(e) => updateSettings({ speechProvider: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="web-speech">Web Speech API (Real-time Continuous Listening)</option>
                <option value="gemini-live">Gemini Live API (Server stream bridge)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

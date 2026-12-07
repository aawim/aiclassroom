import { create } from 'zustand';
import {
  PresentationMode,
  IntentCategory,
  PresentationOperation,
  CanvasViewMode,
  PresentationBlock,
  Subject,
  Lecture,
  TranscriptSegment,
  ContentSource,
  AISuggestion,
  DrawingStroke,
  ApplicationSettings,
  LectureSummary,
} from '../types';
import { StorageService } from '../services/storage';

interface PresentationSnapshot {
  topic: string;
  blocks: PresentationBlock[];
  timestamp: string;
}

interface ClassroomState {
  // Navigation & UI panels
  sidebarOpen: boolean;
  aiPanelOpen: boolean;
  activeNavTab: 'blackboard' | 'lectures' | 'subjects' | 'materials' | 'history' | 'settings' | 'projector';
  showSummaryModal: boolean;
  lectureSummaryData: LectureSummary | null;

  // Lecture context
  currentLecture: Lecture;
  currentSubject: Subject;
  subjects: Subject[];
  allLectures: Lecture[];
  currentTopic: string;
  teachingContext: string;
  suggestedNextTopics: string[];

  // Real-time speech & audio
  isListening: boolean;
  micVolume: number;
  isAiPaused: boolean;
  isPresentationFrozen: boolean;
  interimTranscript: string;
  transcriptSegments: TranscriptSegment[];
  aiStatus: 'idle' | 'listening' | 'analyzing' | 'generating' | 'frozen' | 'error';
  aiStatusMessage: string;

  // Active Presentation & Blackboard
  blocks: PresentationBlock[];
  historyStack: PresentationSnapshot[];
  redoStack: PresentationSnapshot[];
  canvasViewMode: CanvasViewMode;
  zoomScale: number;
  panOffset: { x: number; y: number };

  // Blackboard Drawing Annotations Layer
  drawingTool: 'pointer' | 'pen' | 'highlighter' | 'eraser';
  strokeColor: string;
  strokeWidth: number;
  drawingStrokes: DrawingStroke[];
  drawingUndoStack: DrawingStroke[][];

  // AI Orchestration & Assisted Mode
  aiSuggestions: AISuggestion[];
  searchResults: ContentSource[];
  aiActivityLog: { id: string; time: string; text: string; type: 'info' | 'gemini' | 'action' }[];

  // Settings & Providers
  settings: ApplicationSettings;
  isProjectorWindowOpen: boolean;

  // BroadcastChannel for instant dual-screen projector synchronization
  syncChannel: BroadcastChannel | null;

  // Actions
  setSidebarOpen: (open: boolean) => void;
  setAiPanelOpen: (open: boolean) => void;
  setActiveNavTab: (tab: ClassroomState['activeNavTab']) => void;
  setShowSummaryModal: (show: boolean) => void;
  setLectureSummaryData: (summary: LectureSummary | null) => void;

  setPresentationMode: (mode: PresentationMode) => void;
  setListening: (listening: boolean) => void;
  setMicVolume: (volume: number) => void;
  setAiPaused: (paused: boolean) => void;
  setPresentationFrozen: (frozen: boolean) => void;
  setInterimTranscript: (text: string) => void;
  addTranscriptSegment: (segment: Omit<TranscriptSegment, 'id'>) => void;

  setAiStatus: (status: ClassroomState['aiStatus'], message?: string) => void;
  addActivityLog: (text: string, type?: 'info' | 'gemini' | 'action') => void;

  // Presentation Block operations
  applyPresentationAction: (action: {
    topic: string;
    intent: IntentCategory;
    operation: PresentationOperation;
    blocks: PresentationBlock[];
    explanation?: string;
  }) => void;
  approveSuggestion: (suggestionId: string) => void;
  rejectSuggestion: (suggestionId: string) => void;
  clearBlackboard: () => void;
  undoLastPresentationChange: () => void;
  restoreSnapshot: (snapshot: PresentationSnapshot) => void;

  // Drawing annotations actions
  setDrawingTool: (tool: ClassroomState['drawingTool']) => void;
  setStrokeColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  addDrawingStroke: (stroke: DrawingStroke) => void;
  undoDrawing: () => void;
  clearDrawings: () => void;

  // Canvas Viewport
  setCanvasViewMode: (mode: CanvasViewMode) => void;
  setZoomScale: (scale: number) => void;
  setPanOffset: (offset: { x: number; y: number }) => void;
  resetViewport: () => void;

  // Projector sync
  initProjectorSync: () => void;
  broadcastProjectorState: () => void;
  openProjectorWindow: () => void;

  // Search & Settings
  setSearchResults: (results: ContentSource[]) => void;
  updateSettings: (newSettings: Partial<ApplicationSettings>) => void;
  startNewLecture: (title: string, subjectId: string) => void;
  endCurrentLecture: () => Promise<void>;
}

// Initial Computer Networking Topic & Blocks matching Section 16 Demo
export const INITIAL_TOPIC = 'Computer Networking';
export const INITIAL_BLOCKS: PresentationBlock[] = [
  {
    id: 'block-welcome-1',
    type: 'title',
    title: 'Computer Networks & Systems Architecture',
    content: 'Live Interactive Voice-Powered Blackboard Session',
    version: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'block-welcome-2',
    type: 'explanation',
    title: 'System Ready for Live Teaching',
    content: 'Speak naturally into your microphone or choose "Computer Networking Demo" below. As you explain concepts, AI automatically detects teaching intent, retrieves educational references, and renders diagrams, definitions, and comparison tables.',
    version: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'block-welcome-3',
    type: 'mermaid',
    title: 'Network Communication Flowchart',
    content: 'Client-server request/response loop across standard transport protocols.',
    data: {
      code: `graph LR
  Client[Classroom Workstation] -->|1. DNS Lookup| DNS[(Local DNS Server)]
  Client -->|2. TCP SYN Handshake| Gateway[Edge Switch / Router]
  Gateway -->|3. HTTPS Request| CloudServer((Educational Cloud Node))
  CloudServer -->|4. Encrypted Response| Client
  style Client fill:#3b82f6,color:#fff
  style Gateway fill:#10b981,color:#fff
  style CloudServer fill:#8b5cf6,color:#fff`,
    },
    version: 1,
    createdAt: new Date().toISOString(),
  },
];

// Seed initial projector state into localStorage immediately
try {
  if (typeof localStorage !== 'undefined' && !localStorage.getItem('ai_classroom_projector_state')) {
    localStorage.setItem(
      'ai_classroom_projector_state',
      JSON.stringify({
        type: 'PROJECTOR_SYNC',
        lectureTitle: 'Computer Networks: Architecture & Topologies',
        topic: INITIAL_TOPIC,
        blocks: INITIAL_BLOCKS,
        drawingStrokes: [],
        isPresentationFrozen: false,
        canvasViewMode: 'presentation',
        timestamp: Date.now(),
      })
    );
  }
} catch (e) {}

export const useClassroomStore = create<ClassroomState>((set, get) => {
  const initialSubjects = StorageService.getSubjects();
  const initialLectures = StorageService.getLectures();
  const initialSettings = StorageService.getSettings();

  return {
    sidebarOpen: true,
    aiPanelOpen: true,
    activeNavTab: 'blackboard',
    showSummaryModal: false,
    lectureSummaryData: null,

    currentLecture: initialLectures[0] || {
      id: 'lec-default',
      subjectId: initialSubjects[0]?.id || 'subj-cs',
      title: 'Computer Networks: Architecture & Topologies',
      description: 'Live interactive blackboard lecture',
      startTime: new Date().toISOString(),
      status: 'active',
      presentationMode: 'ASSISTED',
      language: 'en',
    },
    currentSubject: initialSubjects[0] || {
      id: 'subj-cs',
      name: 'Computer Networks & Systems',
      description: 'Foundations of packet switching and network topologies',
      createdAt: new Date().toISOString(),
    },
    subjects: initialSubjects,
    allLectures: initialLectures,
    currentTopic: INITIAL_TOPIC,
    teachingContext: 'Classroom teaching on digital communications and local computer networks.',
    suggestedNextTopics: [
      'Local Area Network (LAN) vs Wide Area Network (WAN)',
      'Star, Mesh and Ring Network Topologies',
      'The OSI 7-Layer and TCP/IP Reference Models',
      'Ethernet Framing and MAC Addressing',
    ],

    isListening: false,
    micVolume: 0,
    isAiPaused: false,
    isPresentationFrozen: false,
    interimTranscript: '',
    transcriptSegments: [
      {
        id: 'ts-init',
        lectureId: initialLectures[0]?.id || 'lec-1',
        text: 'Welcome class. Today we will explore computer networking architectures.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        isFinal: true,
        speaker: 'Teacher',
      },
    ],
    aiStatus: 'idle',
    aiStatusMessage: 'Ready. Microphone standby.',

    blocks: INITIAL_BLOCKS,
    historyStack: [
      {
        topic: INITIAL_TOPIC,
        blocks: INITIAL_BLOCKS,
        timestamp: new Date().toISOString(),
      },
    ],
    redoStack: [],
    canvasViewMode: 'presentation',
    zoomScale: 1,
    panOffset: { x: 0, y: 0 },

    drawingTool: 'pointer',
    strokeColor: '#38bdf8', // bright sky blue for dark blackboard
    strokeWidth: 4,
    drawingStrokes: [],
    drawingUndoStack: [],

    aiSuggestions: [],
    searchResults: [],
    aiActivityLog: [
      {
        id: 'act-1',
        time: new Date().toLocaleTimeString(),
        text: 'AI Classroom initialized with Gemini 3.8 Flash orchestrator.',
        type: 'info',
      },
    ],

    settings: initialSettings,
    isProjectorWindowOpen: false,
    syncChannel: null,

    // Actions
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    setAiPanelOpen: (open) => set({ aiPanelOpen: open }),
    setActiveNavTab: (tab) => set({ activeNavTab: tab }),
    setShowSummaryModal: (show) => set({ showSummaryModal: show }),
    setLectureSummaryData: (summary) => set({ lectureSummaryData: summary }),

    setPresentationMode: (mode) => {
      set((state) => {
        const updated = { ...state.currentLecture, presentationMode: mode };
        StorageService.saveLecture(updated);
        return {
          currentLecture: updated,
          settings: { ...state.settings, presentationMode: mode },
        };
      });
      get().addActivityLog(`Presentation mode changed to ${mode}.`, 'action');
    },

    setListening: (listening) => {
      set({
        isListening: listening,
        micVolume: listening ? get().micVolume : 0,
        aiStatus: listening ? 'listening' : 'idle',
        aiStatusMessage: listening ? 'Listening to teacher speech...' : 'Microphone paused.',
      });
      get().addActivityLog(listening ? 'Microphone activated.' : 'Microphone stopped.', 'info');
    },

    setMicVolume: (volume) => set({ micVolume: volume }),

    setAiPaused: (paused) => {
      set({
        isAiPaused: paused,
        aiStatus: paused ? 'frozen' : 'idle',
        aiStatusMessage: paused ? 'AI analysis paused by teacher.' : 'AI analysis active.',
      });
      get().addActivityLog(paused ? 'AI assistance paused.' : 'AI assistance resumed.', 'action');
    },

    setPresentationFrozen: (frozen) => {
      set({
        isPresentationFrozen: frozen,
        aiStatus: frozen ? 'frozen' : get().isListening ? 'listening' : 'idle',
        aiStatusMessage: frozen ? 'Blackboard display frozen.' : 'Blackboard display unlocked.',
      });
      get().addActivityLog(frozen ? 'Blackboard frozen on projector.' : 'Blackboard unfreezed.', 'action');
      get().broadcastProjectorState();
    },

    setInterimTranscript: (text) => set({ interimTranscript: text }),

    addTranscriptSegment: (segment) => {
      const newSeg: TranscriptSegment = {
        ...segment,
        id: `ts-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      };
      set((state) => ({
        transcriptSegments: [...state.transcriptSegments.slice(-50), newSeg],
      }));
    },

    setAiStatus: (status, message) => set({
      aiStatus: status,
      aiStatusMessage: message || (status === 'listening' ? 'Listening...' : status === 'analyzing' ? 'Analyzing speech context...' : 'Ready'),
    }),

    addActivityLog: (text, type = 'info') => {
      set((state) => ({
        aiActivityLog: [
          ...state.aiActivityLog.slice(-40),
          { id: `act-${Date.now()}`, time: new Date().toLocaleTimeString(), text, type },
        ],
      }));
    },

    applyPresentationAction: ({ topic, intent, operation, blocks, explanation }) => {
      const state = get();
      if (state.isPresentationFrozen && operation !== 'RESTORE') {
        get().addActivityLog(`Ignored presentation update because board is frozen.`, 'info');
        return;
      }

      // Save current state into history snapshot
      const currentSnapshot: PresentationSnapshot = {
        topic: state.currentTopic,
        blocks: [...state.blocks],
        timestamp: new Date().toISOString(),
      };

      let newBlocks: PresentationBlock[] = [];

      switch (operation) {
        case 'REPLACE':
          newBlocks = blocks;
          break;
        case 'APPEND':
          newBlocks = [...state.blocks, ...blocks];
          break;
        case 'UPDATE':
          // Update matching block ids or prepend
          newBlocks = state.blocks.map((b) => {
            const found = blocks.find((nb) => nb.id === b.id || nb.type === b.type);
            return found || b;
          });
          if (newBlocks.length === 0) newBlocks = blocks;
          break;
        case 'HIGHLIGHT':
          newBlocks = state.blocks.map((b) => ({
            ...b,
            highlighted: blocks.some((hb) => hb.id === b.id || hb.type === b.type),
          }));
          break;
        case 'CLEAR':
          newBlocks = [];
          break;
        case 'RESTORE':
          if (state.historyStack.length > 1) {
            const previous = state.historyStack[state.historyStack.length - 2];
            newBlocks = previous.blocks;
            topic = previous.topic;
            // Pop the history stack
            set({
              historyStack: state.historyStack.slice(0, -1),
              blocks: newBlocks,
              currentTopic: topic,
            });
            get().addActivityLog(`Reverted to previous topic: "${topic}".`, 'action');
            get().broadcastProjectorState();
            return;
          }
          newBlocks = state.blocks;
          break;
        case 'NOOP':
        default:
          return;
      }

      set({
        blocks: newBlocks,
        currentTopic: topic || state.currentTopic,
        historyStack: [...state.historyStack.slice(-15), currentSnapshot],
        redoStack: [],
      });

      get().addActivityLog(
        explanation || `Updated visual presentation for topic: "${topic}" (${intent})`,
        'gemini'
      );

      get().broadcastProjectorState();
    },

    approveSuggestion: (suggestionId) => {
      const state = get();
      const suggestion = state.aiSuggestions.find((s) => s.id === suggestionId);
      if (!suggestion) return;

      get().applyPresentationAction({
        topic: suggestion.topic,
        intent: suggestion.intent,
        operation: suggestion.operation,
        blocks: suggestion.blocks,
        explanation: suggestion.explanation,
      });

      set({
        aiSuggestions: state.aiSuggestions.filter((s) => s.id !== suggestionId),
      });
      get().addActivityLog(`Approved AI suggestion for "${suggestion.topic}".`, 'action');
    },

    rejectSuggestion: (suggestionId) => {
      set((state) => ({
        aiSuggestions: state.aiSuggestions.filter((s) => s.id !== suggestionId),
      }));
      get().addActivityLog('Rejected AI suggestion.', 'info');
    },

    clearBlackboard: () => {
      const state = get();
      const snapshot: PresentationSnapshot = {
        topic: state.currentTopic,
        blocks: state.blocks,
        timestamp: new Date().toISOString(),
      };
      set({
        blocks: [],
        historyStack: [...state.historyStack, snapshot],
      });
      get().addActivityLog('Cleared blackboard.', 'action');
      get().broadcastProjectorState();
    },

    undoLastPresentationChange: () => {
      const state = get();
      if (state.historyStack.length > 1) {
        const last = state.historyStack[state.historyStack.length - 1];
        const previous = state.historyStack[state.historyStack.length - 2];

        set({
          blocks: previous.blocks,
          currentTopic: previous.topic,
          historyStack: state.historyStack.slice(0, -1),
          redoStack: [...state.redoStack, last],
        });
        get().addActivityLog(`Restored previous blackboard state: "${previous.topic}".`, 'action');
        get().broadcastProjectorState();
      }
    },

    restoreSnapshot: (snapshot) => {
      set({
        blocks: snapshot.blocks,
        currentTopic: snapshot.topic,
      });
      get().addActivityLog(`Loaded snapshot: "${snapshot.topic}".`, 'action');
      get().broadcastProjectorState();
    },

    // Drawing annotations
    setDrawingTool: (tool) => set({ drawingTool: tool }),
    setStrokeColor: (color) => set({ strokeColor: color }),
    setStrokeWidth: (width) => set({ strokeWidth: width }),

    addDrawingStroke: (stroke) => {
      set((state) => ({
        drawingUndoStack: [...state.drawingUndoStack, state.drawingStrokes],
        drawingStrokes: [...state.drawingStrokes, stroke],
      }));
      get().broadcastProjectorState();
    },

    undoDrawing: () => {
      const state = get();
      if (state.drawingUndoStack.length > 0) {
        const previous = state.drawingUndoStack[state.drawingUndoStack.length - 1];
        set({
          drawingStrokes: previous,
          drawingUndoStack: state.drawingUndoStack.slice(0, -1),
        });
        get().broadcastProjectorState();
      } else if (state.drawingStrokes.length > 0) {
        set({ drawingStrokes: state.drawingStrokes.slice(0, -1) });
        get().broadcastProjectorState();
      }
    },

    clearDrawings: () => {
      set((state) => ({
        drawingUndoStack: [...state.drawingUndoStack, state.drawingStrokes],
        drawingStrokes: [],
      }));
      get().addActivityLog('Cleared teacher hand-drawn annotations.', 'action');
      get().broadcastProjectorState();
    },

    // Viewport
    setCanvasViewMode: (mode) => set({ canvasViewMode: mode }),
    setZoomScale: (scale) => set({ zoomScale: Math.max(0.5, Math.min(2.5, scale)) }),
    setPanOffset: (offset) => set({ panOffset: offset }),
    resetViewport: () => set({ zoomScale: 1, panOffset: { x: 0, y: 0 } }),

    // Dual-screen sync
    initProjectorSync: () => {
      if (typeof window === 'undefined') return;
      try {
        let channel = get().syncChannel;
        if (!channel) {
          channel = new BroadcastChannel('ai_classroom_projector_channel');
          channel.onmessage = (event) => {
            const data = event.data;
            if (data?.type === 'REQUEST_INITIAL_STATE') {
              get().broadcastProjectorState();
            }
          };
          set({ syncChannel: channel });
        }
      } catch (err) {
        console.warn('BroadcastChannel not supported or restricted, falling back to localStorage sync.', err);
      }
    },

    broadcastProjectorState: () => {
      const state = get();
      const payload = {
        type: 'PROJECTOR_SYNC',
        lectureTitle: state.currentLecture.title,
        topic: state.currentTopic,
        blocks: state.blocks,
        drawingStrokes: state.drawingStrokes,
        isPresentationFrozen: state.isPresentationFrozen,
        canvasViewMode: state.canvasViewMode,
        timestamp: Date.now(),
      };

      // 1. BroadcastChannel
      if (state.syncChannel) {
        state.syncChannel.postMessage(payload);
      }

      // 2. LocalStorage sync fallback (fires storage event across tabs)
      try {
        localStorage.setItem('ai_classroom_projector_state', JSON.stringify(payload));
      } catch (e) {
        // ignore
      }

      // 3. Electron IPC bridge if available
      if (typeof window !== 'undefined' && (window as any).electronAPI?.sendToProjector) {
        (window as any).electronAPI.sendToProjector(payload);
      }
    },

    openProjectorWindow: () => {
      get().initProjectorSync();
      get().broadcastProjectorState();

      if (typeof window !== 'undefined' && (window as any).electronAPI?.openProjectorWindow) {
        (window as any).electronAPI.openProjectorWindow();
        set({ isProjectorWindowOpen: true });
      } else {
        let win: Window | null = null;
        try {
          win = window.open('/projector', '_blank', 'width=1280,height=800,menubar=no,toolbar=no');
        } catch (e) {
          console.warn('window.open failed, falling back to in-app projector view:', e);
        }

        // If popup was blocked or in iframe environment, switch activeNavTab to projector immediately
        if (!win || win.closed || typeof win.closed === 'undefined') {
          set({ activeNavTab: 'projector', isProjectorWindowOpen: true });
        } else {
          set({ isProjectorWindowOpen: true });
        }
      }
      get().addActivityLog('Opened student projector view.', 'action');
    },

    setSearchResults: (results) => set({ searchResults: results }),

    updateSettings: (newSettings) => {
      set((state) => {
        const updated = { ...state.settings, ...newSettings };
        StorageService.saveSettings(updated);
        return { settings: updated };
      });
      get().addActivityLog('Application settings updated.', 'info');
    },

    startNewLecture: (title, subjectId) => {
      const state = get();
      const subject = state.subjects.find((s) => s.id === subjectId) || state.subjects[0];
      const newLecture: Lecture = {
        id: `lec-${Date.now()}`,
        subjectId: subject.id,
        title,
        description: `Lecture on ${title}`,
        startTime: new Date().toISOString(),
        status: 'active',
        presentationMode: state.settings.presentationMode,
        language: state.settings.language,
      };

      StorageService.saveLecture(newLecture);

      const initialTitleBlock: PresentationBlock = {
        id: `block-${Date.now()}-0`,
        type: 'title',
        title,
        content: `Subject: ${subject.name} • Start Time: ${new Date().toLocaleTimeString()}`,
        version: 1,
        createdAt: new Date().toISOString(),
      };

      set({
        currentLecture: newLecture,
        currentSubject: subject,
        currentTopic: title,
        blocks: [initialTitleBlock],
        historyStack: [{ topic: title, blocks: [initialTitleBlock], timestamp: new Date().toISOString() }],
        drawingStrokes: [],
        transcriptSegments: [],
        aiSuggestions: [],
        activeNavTab: 'blackboard',
      });

      get().addActivityLog(`Started new lecture: "${title}".`, 'action');
      get().broadcastProjectorState();
    },

    endCurrentLecture: async () => {
      const state = get();
      const updatedLecture: Lecture = {
        ...state.currentLecture,
        endTime: new Date().toISOString(),
        status: 'completed',
      };
      StorageService.saveLecture(updatedLecture);
      set({
        currentLecture: updatedLecture,
        isListening: false,
      });

      get().addActivityLog(`Lecture "${updatedLecture.title}" completed. Generating summary...`, 'action');

      // Fetch summary from server
      try {
        set({ aiStatus: 'analyzing', aiStatusMessage: 'Compiling structured lecture summary with Gemini...' });
        const res = await fetch('/api/gemini/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lectureTitle: updatedLecture.title,
            subject: state.currentSubject.name,
            topicsCovered: [state.currentTopic, ...state.suggestedNextTopics.slice(0, 3)],
            transcriptSegments: state.transcriptSegments,
            blocks: state.blocks,
          }),
        });
        const data = await res.json();
        if (data.summary) {
          set({
            lectureSummaryData: data.summary,
            showSummaryModal: true,
            aiStatus: 'idle',
            aiStatusMessage: 'Summary ready.',
          });
        }
      } catch (err) {
        console.error('Failed to generate summary:', err);
        set({
          showSummaryModal: true,
          aiStatus: 'idle',
        });
      }
    },
  };
});

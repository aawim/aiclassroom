// Domain types for AI Classroom

export type PresentationMode = 'AUTOMATIC' | 'ASSISTED' | 'COMMAND';

export type IntentCategory =
  | 'EXPLANATION'
  | 'NEW_TOPIC'
  | 'CONTINUE_TOPIC'
  | 'SHOW_DIAGRAM'
  | 'SHOW_IMAGE'
  | 'SHOW_EXAMPLE'
  | 'SHOW_COMPARISON'
  | 'SHOW_DEFINITION'
  | 'SHOW_FORMULA'
  | 'SHOW_CODE'
  | 'SEARCH_CONTENT'
  | 'PREVIOUS_CONTENT'
  | 'FREEZE_PRESENTATION'
  | 'RESUME_PRESENTATION'
  | 'CLEAR_BLACKBOARD'
  | 'GENERATE_SUMMARY'
  | 'NO_ACTION';

export type PresentationOperation =
  | 'APPEND'
  | 'REPLACE'
  | 'UPDATE'
  | 'HIGHLIGHT'
  | 'RESTORE'
  | 'CLEAR'
  | 'NOOP';

export type CanvasViewMode = 'presentation' | 'canvas' | 'split';

export type BlockType =
  | 'title'
  | 'explanation'
  | 'definition'
  | 'bulletList'
  | 'image'
  | 'comparison'
  | 'mermaid'
  | 'flowchart'
  | 'timeline'
  | 'chart'
  | 'code'
  | 'formula'
  | 'example'
  | 'question'
  | 'summary';

export interface PresentationBlock {
  id: string;
  type: BlockType;
  title: string;
  content: string;
  data?: any;
  highlighted?: boolean;
  version?: number;
  createdAt?: string;
}

export interface Subject {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export interface Lecture {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed' | 'paused';
  presentationMode: PresentationMode;
  language: string;
}

export interface LectureTopic {
  id: string;
  lectureId: string;
  title: string;
  sequence: number;
  startedAt: string;
}

export interface TranscriptSegment {
  id: string;
  lectureId: string;
  text: string;
  timestamp: string;
  isFinal: boolean;
  speaker?: 'Teacher' | 'Student';
}

export interface ContentSource {
  id: string;
  title: string;
  url: string;
  sourceType: string;
  description?: string;
  retrievedAt: string;
  verified?: boolean;
}

export interface TeachingMaterial {
  id: string;
  subjectId: string;
  fileName: string;
  fileType: string;
  storageReference: string;
  sizeBytes?: number;
  uploadedAt: string;
}

export interface ApplicationSettings {
  aiProvider: 'gemini' | 'ollama' | 'demo';
  geminiModel: string;
  ollamaEndpoint: string;
  ollamaModel: string;
  speechProvider: 'web-speech' | 'gemini-live' | 'whisper';
  presentationMode: PresentationMode;
  selectedMicrophone: string;
  selectedMonitor: string;
  theme: 'dark' | 'light';
  language: 'en' | 'ar' | 'dv';
  requestTimeoutSeconds: number;
}

export interface AISuggestion {
  id: string;
  topic: string;
  intent: IntentCategory;
  confidence: number;
  operation: PresentationOperation;
  explanation: string;
  suggestedNextTopics?: string[];
  blocks: PresentationBlock[];
  createdAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'modified';
}

export interface DrawingStroke {
  id: string;
  tool: 'pen' | 'highlighter' | 'eraser';
  color: string;
  width: number;
  points: { x: number; y: number }[];
}

export interface LectureSummary {
  lectureTitle: string;
  subject: string;
  teachingDate: string;
  topicsCovered: string[];
  importantDefinitions: { term: string; definition: string }[];
  keyExplanations: string[];
  examplesUsed: string[];
  questionsDiscussed: string[];
  studentRevisionNotes: string[];
  sourceReferences: { title: string; url: string }[];
}

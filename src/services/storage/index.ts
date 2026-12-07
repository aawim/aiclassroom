import { Subject, Lecture, TeachingMaterial, ApplicationSettings, LectureSummary } from '../../types';

declare global {
  interface Window {
    electronAPI?: {
      isElectron?: boolean;
      saveLectureOffline?: (lecture: any) => Promise<boolean>;
      getOfflineLectures?: () => Promise<any[]>;
    };
  }
}

const STORAGE_KEYS = {
  SUBJECTS: 'ai_classroom_subjects_v1',
  LECTURES: 'ai_classroom_lectures_v1',
  MATERIALS: 'ai_classroom_materials_v1',
  SETTINGS: 'ai_classroom_settings_v1',
  ACTIVE_LECTURE: 'ai_classroom_active_lecture_v1',
};

const DEFAULT_SETTINGS: ApplicationSettings = {
  aiProvider: 'gemini',
  geminiModel: 'gemini-3.8-flash',
  ollamaEndpoint: 'http://localhost:11434',
  ollamaModel: 'llama3.2',
  speechProvider: 'web-speech',
  presentationMode: 'ASSISTED',
  selectedMicrophone: 'default',
  selectedMonitor: 'default',
  theme: 'dark',
  language: 'en',
  requestTimeoutSeconds: 15,
};

const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'subj-cs',
    name: 'Computer Networks & Systems',
    description: 'Foundations of packet switching, network topologies, OSI/TCP layers, protocols, and routing.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'subj-ds',
    name: 'Data Structures & Algorithms',
    description: 'Tree structures, graph algorithms, asymptotic complexity analysis, and memory caching.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'subj-ai',
    name: 'Artificial Intelligence & Neural Nets',
    description: 'Machine learning fundamentals, perceptrons, gradient descent, and transformer models.',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'subj-phy',
    name: 'Digital Electronics & Logic',
    description: 'Boolean algebra, logic gates, flip-flops, multiplexers, and micro-controller buses.',
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_LECTURES: Lecture[] = [
  {
    id: 'lec-network-arch',
    subjectId: 'subj-cs',
    title: 'Computer Networking: Architecture & Topologies',
    description: 'Live interactive blackboard lecture exploring LAN, WAN, star/mesh topologies, and packet switches.',
    startTime: new Date().toISOString(),
    status: 'active',
    presentationMode: 'ASSISTED',
    language: 'en',
  },
  {
    id: 'lec-tcp-ip',
    subjectId: 'subj-cs',
    title: 'The TCP/IP Stack & Reliable Transmission',
    description: 'Detailed analysis of 3-way handshake, congestion control, and sliding window flow control.',
    startTime: new Date(Date.now() - 86400000 * 2).toISOString(),
    endTime: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString(),
    status: 'completed',
    presentationMode: 'AUTOMATIC',
    language: 'en',
  },
];

const INITIAL_MATERIALS: TeachingMaterial[] = [
  {
    id: 'mat-1',
    subjectId: 'subj-cs',
    fileName: 'RFC_793_Transmission_Control_Protocol.pdf',
    fileType: 'application/pdf',
    storageReference: 'local://docs/rfc793.pdf',
    sizeBytes: 184520,
    uploadedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'mat-2',
    subjectId: 'subj-cs',
    fileName: 'Computer_Networking_Course_Syllabus.docx',
    fileType: 'application/msword',
    storageReference: 'local://docs/syllabus.docx',
    sizeBytes: 42100,
    uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

export class StorageService {
  // Settings
  static getSettings(): ApplicationSettings {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    } catch (e) {
      console.warn('StorageService: failed reading settings', e);
    }
    return DEFAULT_SETTINGS;
  }

  static saveSettings(settings: ApplicationSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('StorageService: failed saving settings', e);
    }
  }

  // Subjects
  static getSubjects(): Subject[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('StorageService: failed reading subjects', e);
    }
    // Seed default
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(INITIAL_SUBJECTS));
    return INITIAL_SUBJECTS;
  }

  static addSubject(name: string, description: string): Subject {
    const subjects = this.getSubjects();
    const newSubject: Subject = {
      id: `subj-${Date.now()}`,
      name,
      description,
      createdAt: new Date().toISOString(),
    };
    subjects.push(newSubject);
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    return newSubject;
  }

  // Lectures
  static getLectures(): Lecture[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.LECTURES);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('StorageService: failed reading lectures', e);
    }
    // Seed default
    localStorage.setItem(STORAGE_KEYS.LECTURES, JSON.stringify(INITIAL_LECTURES));
    return INITIAL_LECTURES;
  }

  static saveLecture(lecture: Lecture): void {
    const lectures = this.getLectures();
    const index = lectures.findIndex((l) => l.id === lecture.id);
    if (index >= 0) {
      lectures[index] = lecture;
    } else {
      lectures.unshift(lecture);
    }
    localStorage.setItem(STORAGE_KEYS.LECTURES, JSON.stringify(lectures));

    // Call Electron SQLite bridge if available in desktop
    if (window.electronAPI?.saveLectureOffline) {
      window.electronAPI.saveLectureOffline(lecture).catch(console.error);
    }
  }

  static getMaterials(): TeachingMaterial[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.MATERIALS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('StorageService: failed reading materials', e);
    }
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(INITIAL_MATERIALS));
    return INITIAL_MATERIALS;
  }

  static addMaterial(material: Omit<TeachingMaterial, 'id' | 'uploadedAt'>): TeachingMaterial {
    const list = this.getMaterials();
    const newItem: TeachingMaterial = {
      ...material,
      id: `mat-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    list.unshift(newItem);
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(list));
    return newItem;
  }
}

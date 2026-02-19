
export type Translation = 'KJV' | 'ESV' | 'NIV' | 'NLT' | 'NASB' | 'WEB';

export type ResponsePreference = 'Simple' | 'Guided' | 'Deep';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  sources?: GroundingSource[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  pinned?: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  verse?: string;
  createdAt: number;
}

export interface Bookmark {
  id: string;
  verse: string;
  translation: Translation;
  createdAt: number;
}

export interface StudyProgress {
  book: string;
  chapter: number;
  completedAt: number;
}

export type ViewState = 'dashboard' | 'chat' | 'notes' | 'bookmarks' | 'bible' | 'settings' | 'resources';

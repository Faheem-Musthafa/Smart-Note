export interface Note {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
  // AI Generated fields
  summary?: string;
  tags?: string[];
  mood?: string;
  moodEmoji?: string;
}

export type SortOrder = 'newest' | 'oldest';

export interface NoteFormData {
  title: string;
  content: string;
}

export interface AISummaryResponse {
  summary: string;
  tags: string[];
  mood: string;
  moodEmoji: string;
}
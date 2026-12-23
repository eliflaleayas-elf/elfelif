import type { Timestamp } from 'firebase/firestore';

export type StudentStatus = 'devam' | 'takipte' | 'ayrildi';

export type GameCategory =
  | 'Bilgi Yarışması'
  | 'Kelime Oyunu'
  | 'Eşleştirme'
  | 'Harita & Keşif'
  | 'Etkinlik';

export type GameDifficulty = 'Kolay' | 'Orta' | 'Zor';

export type WisdomType = 'soz' | 'siir' | 'kavram' | 'not';

export interface StudentRecord {
  id: string;
  name: string;
  status: StudentStatus;
  attendanceCount: number;
  completedTasks: number;
  quizScore: number;
  correctAnswers: number;
  note: string;
  updatedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isPreviewOnly?: boolean;
}

export interface GameRecord {
  id: string;
  title: string;
  description: string;
  category: GameCategory;
  url: string;
  difficulty: GameDifficulty;
  addedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface WisdomRecord {
  id: string;
  type: WisdomType;
  title: string;
  content: string;
  source: string;
  isCustom?: boolean;
  addedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  addedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  STUDENT_NAME_MAX: 80,
  STUDENT_NOTE_MAX: 300,
  COUNT_MIN: 0,
  COUNT_MAX: 500,
  SCORE_MAX: 5000,
  CORRECT_MAX: 1000,
  GAME_TITLE_MAX: 120,
  GAME_DESC_MAX: 500,
  GAME_URL_MAX: 500,
  WISDOM_TITLE_MAX: 120,
  WISDOM_CONTENT_MAX: 1200,
  WISDOM_SOURCE_MAX: 120,
  ANNOUNCEMENT_TITLE_MAX: 120,
  ANNOUNCEMENT_BODY_MAX: 800,
} as const;

export const HTTPS_URL_PATTERN = /^https:\/\/[^\s]+$/;
export const VALID_DOC_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export const GAME_CATEGORIES: GameCategory[] = [
  'Bilgi Yarışması',
  'Kelime Oyunu',
  'Eşleştirme',
  'Harita & Keşif',
  'Etkinlik',
];

export const GAME_DIFFICULTIES: GameDifficulty[] = ['Kolay', 'Orta', 'Zor'];

export const STATUS_LABELS: Record<StudentStatus, string> = {
  devam: 'Projeye Devam Ediyor',
  takipte: 'Takip Gerekiyor',
  ayrildi: 'Devam Etmiyor',
};

export const STATUS_SHORT_LABELS: Record<StudentStatus, string> = {
  devam: 'Devam Ediyor',
  takipte: 'Takipte',
  ayrildi: 'Devam Etmiyor',
};

export const WISDOM_TYPE_LABELS: Record<WisdomType, string> = {
  soz: 'Kudüs Sözü',
  siir: 'Şiirden Mısralar',
  kavram: 'Kudüs Kavramı',
  not: 'Tarih ve Kültür Notu',
};

export function createSafeDocId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  const stamp = Date.now().toString(36);
  return `${prefix}-${stamp}-${randomPart}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export function clampCount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(LIMITS.COUNT_MIN, Math.min(LIMITS.COUNT_MAX, Math.floor(value)));
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(LIMITS.SCORE_MAX, Math.floor(value)));
}

export function clampCorrectAnswers(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(LIMITS.CORRECT_MAX, Math.floor(value)));
}

export function sortStudentsTurkish(list: StudentRecord[]): StudentRecord[] {
  return [...list].sort((a, b) =>
    a.name.localeCompare(b.name, 'tr-TR', { sensitivity: 'base' }),
  );
}

export function sortStudentsByScore(list: StudentRecord[]): StudentRecord[] {
  return [...list].sort((a, b) => {
    if (b.quizScore !== a.quizScore) return b.quizScore - a.quizScore;
    if (b.correctAnswers !== a.correctAnswers) return b.correctAnswers - a.correctAnswers;
    if (b.attendanceCount !== a.attendanceCount) return b.attendanceCount - a.attendanceCount;
    return a.name.localeCompare(b.name, 'tr-TR', { sensitivity: 'base' });
  });
}

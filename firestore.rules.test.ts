/**
 * Security Rules Specification Verification Suite (Dirty Dozen Adversarial Payloads)
 * Validates schema boundaries, identity checks, immutability, and role isolation
 * for the Kudüs Ben'im Firestore security rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated student creation',
    operation: 'create',
    path: '/students/unauth-1',
    auth: null,
    payload: { name: 'Sahte', status: 'devam', attendanceCount: 1, completedTasks: 0, note: '', updatedBy: 'none' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Non-admin authenticated student update',
    operation: 'update',
    path: '/students/aziz',
    auth: { uid: 'visitor-123', email: 'visitor@example.com', email_verified: true },
    payload: { status: 'ayrildi' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() restricts writes to eliflaleayas@gmail.com or /admins/{uid}',
  },
  {
    id: 3,
    name: 'Unverified email spoofing attack',
    operation: 'create',
    path: '/students/spoof-1',
    auth: { uid: 'attacker-1', email: 'eliflaleayas@gmail.com', email_verified: false },
    payload: { name: 'Spoof', status: 'devam', attendanceCount: 0, completedTasks: 0, note: '', updatedBy: 'attacker-1' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerified() mandates request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Shadow field injection on student create',
    operation: 'create',
    path: '/students/shadow-1',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { name: 'Test', status: 'devam', attendanceCount: 0, completedTasks: 0, note: '', updatedBy: 'teacher-1', ghostField: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidStudent() enforces data.keys().hasOnly([...])',
  },
  {
    id: 5,
    name: 'Identity spoofing via mismatched updatedBy',
    operation: 'create',
    path: '/students/uid-spoof',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { name: 'Test', status: 'devam', attendanceCount: 0, completedTasks: 0, note: '', updatedBy: 'other-uid' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidStudent() checks data.updatedBy == request.auth.uid',
  },
  {
    id: 6,
    name: 'Client timestamp tampering on create',
    operation: 'create',
    path: '/students/time-spoof',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { name: 'Test', status: 'devam', attendanceCount: 0, completedTasks: 0, note: '', updatedBy: 'teacher-1', createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 7,
    name: 'Immutable createdAt mutation on update',
    operation: 'update',
    path: '/students/aziz',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { createdAt: '2025-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == existing().createdAt && affectedKeys().hasOnly(...)',
  },
  {
    id: 8,
    name: 'Resource poisoning via oversized document ID',
    operation: 'create',
    path: `/students/${'a'.repeat(200)}`,
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { name: 'Test', status: 'devam', attendanceCount: 0, completedTasks: 0, note: '', updatedBy: 'teacher-1' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(studentId) enforces id.size() <= 128 && regex',
  },
  {
    id: 9,
    name: 'Value poisoning via oversized note string',
    operation: 'update',
    path: '/students/aziz',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { note: 'x'.repeat(10000) },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidStudent() enforces data.note.size() <= 300',
  },
  {
    id: 10,
    name: 'Unsafe javascript: protocol in game url',
    operation: 'create',
    path: '/games/xss-game',
    auth: { uid: 'teacher-1', email: 'eliflaleayas@gmail.com', email_verified: true },
    payload: { title: 'XSS', description: 'Bad link', category: 'Etkinlik', url: 'javascript:alert(1)', difficulty: 'Kolay', addedBy: 'teacher-1' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidGame() enforces url == "" || url.matches("^https://[^\\\\s]+$")',
  },
  {
    id: 11,
    name: 'Self-assigned admin escalation',
    operation: 'create',
    path: '/admins/attacker-1',
    auth: { uid: 'attacker-1', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'match /admins/{adminUid} sets allow write: if false',
  },
  {
    id: 12,
    name: 'Cross-user admin collection scraping',
    operation: 'list',
    path: '/admins',
    auth: { uid: 'attacker-1', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'match /admins/{adminUid} denies list and restricts get to self',
  },
];

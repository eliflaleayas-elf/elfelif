import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Expand,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnnouncementStrip } from './components/AnnouncementStrip';
import { EntryQuizModal } from './components/EntryQuizModal';
import { GamesHub } from './components/GamesHub';
import { JerusalemSimulationCenter } from './components/JerusalemSimulationCenter';
import { JerusalemWisdomSidebar } from './components/JerusalemWisdomSidebar';
import { LiveClockBar } from './components/LiveClockBar';
import { ScoreboardSection } from './components/ScoreboardSection';
import { StudentTracker } from './components/StudentTracker';
import { INITIAL_STUDENTS, JERUSALEM_IMAGES } from './data/jerusalemData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isTeacherUser,
  OperationType,
} from './firebase';
import {
  clampCorrectAnswers,
  clampCount,
  clampScore,
  createSafeDocId,
  LIMITS,
  sortStudentsTurkish,
  type AnnouncementRecord,
  type GameCategory,
  type GameDifficulty,
  type GameRecord,
  type StudentRecord,
  type StudentStatus,
  type WisdomRecord,
  type WisdomType,
} from './types/portal';

interface LocalStudentDelta {
  attendance: number;
  score: number;
  correct: number;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [firestoreStudents, setFirestoreStudents] = useState<StudentRecord[]>([]);
  const [studentsLoaded, setStudentsLoaded] = useState(false);
  const [localDeltas, setLocalDeltas] = useState<Record<string, LocalStudentDelta>>({});
  const [games, setGames] = useState<GameRecord[]>([]);
  const [customWisdom, setCustomWisdom] = useState<WisdomRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  // Entry Check-In (+1 attendance) & Multiple-Choice Question (+5 pts) modal state
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryModalKey, setEntryModalKey] = useState(0);
  const autoOpenedRef = useRef(false);

  const isAdmin = useMemo(() => isTeacherUser(user), [user]);

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && !isTeacherUser(nextUser)) {
        setAuthNotice(
          'Giriş yaptığınız hesap yalnızca görüntüleme yetkisine sahiptir. Sayfada ekleme ve düzenleme yetkisi yalnızca Elif Ayas öğretmen hesabına aittir.',
        );
      } else {
        setAuthNotice(null);
      }
    });
    return unsubscribe;
  }, []);

  // 2. Live Firestore subscriptions (Public Read-Only + Live Sync)
  useEffect(() => {
    if (!authReady) return;

    const studentsQuery = query(collection(db, 'students'), limit(100));
    const unsubStudents = onSnapshot(
      studentsQuery,
      (snapshot) => {
        const list: StudentRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            name: String(data.name || ''),
            status: (data.status as StudentStatus) || 'devam',
            attendanceCount: clampCount(Number(data.attendanceCount ?? 0)),
            completedTasks: clampCount(Number(data.completedTasks ?? 0)),
            quizScore: clampScore(Number(data.quizScore ?? 0)),
            correctAnswers: clampCorrectAnswers(Number(data.correctAnswers ?? 0)),
            note: String(data.note || ''),
            updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
            isPreviewOnly: false,
          };
        });
        setFirestoreStudents(sortStudentsTurkish(list));
        setStudentsLoaded(true);
        setSyncError(null);
      },
      (err) => {
        console.error('Students listener error:', err);
        setStudentsLoaded(true);
        setSyncError('Canlı bağlantı kurulamadı; başlangıç görünümü gösteriliyor.');
      },
    );

    const gamesQuery = query(
      collection(db, 'games'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const unsubGames = onSnapshot(
      gamesQuery,
      (snapshot) => {
        const list: GameRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            title: String(data.title || ''),
            description: String(data.description || ''),
            category: (data.category as GameCategory) || 'Etkinlik',
            url: String(data.url || ''),
            difficulty: (data.difficulty as GameDifficulty) || 'Orta',
            addedBy: data.addedBy ? String(data.addedBy) : undefined,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        setGames(list);
      },
      (err) => {
        console.error('Games listener error:', err);
      },
    );

    const wisdomQuery = query(
      collection(db, 'wisdomItems'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const unsubWisdom = onSnapshot(
      wisdomQuery,
      (snapshot) => {
        const list: WisdomRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            type: (data.type as WisdomType) || 'not',
            title: String(data.title || ''),
            content: String(data.content || ''),
            source: String(data.source || 'Elif Ayas Notu'),
            isCustom: true,
            addedBy: data.addedBy ? String(data.addedBy) : undefined,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        setCustomWisdom(list);
      },
      (err) => {
        console.error('Wisdom listener error:', err);
      },
    );

    const announcementsQuery = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc'),
      limit(20),
    );
    const unsubAnnouncements = onSnapshot(
      announcementsQuery,
      (snapshot) => {
        const list: AnnouncementRecord[] = snapshot.docs.map((snap) => {
          const data = snap.data();
          return {
            id: snap.id,
            title: String(data.title || ''),
            body: String(data.body || ''),
            pinned: Boolean(data.pinned),
            addedBy: data.addedBy ? String(data.addedBy) : undefined,
            createdAt: data.createdAt ?? null,
            updatedAt: data.updatedAt ?? null,
          };
        });
        setAnnouncements(list);
      },
      (err) => {
        console.error('Announcements listener error:', err);
      },
    );

    return () => {
      unsubStudents();
      unsubGames();
      unsubWisdom();
      unsubAnnouncements();
    };
  }, [authReady]);

  // 3. Automatically open student check-in (+1 attendance) & question (+5 pts) on portal load for visitors
  useEffect(() => {
    if (!authReady || !studentsLoaded || autoOpenedRef.current) return;
    autoOpenedRef.current = true;
    if (!isAdmin) {
      setEntryModalOpen(true);
    }
  }, [authReady, studentsLoaded, isAdmin]);

  const hasFirestoreStudents = firestoreStudents.length > 0;
  const displayedStudents = useMemo(() => {
    if (hasFirestoreStudents) return firestoreStudents;
    return INITIAL_STUDENTS.map((s) => {
      const delta = localDeltas[s.id];
      if (!delta) return s;
      return {
        ...s,
        attendanceCount: clampCount(s.attendanceCount + delta.attendance),
        quizScore: clampScore(s.quizScore + delta.score),
        correctAnswers: clampCorrectAnswers(s.correctAnswers + delta.correct),
      };
    });
  }, [hasFirestoreStudents, firestoreStudents, localDeltas]);

  const enteredCount = useMemo(
    () => displayedStudents.filter((s) => s.attendanceCount > 0).length,
    [displayedStudents],
  );

  // 4. Auth Handlers
  const handleTeacherSignIn = async () => {
    setAuthNotice(null);
    setAuthBusy(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (!isTeacherUser(result.user)) {
        setAuthNotice(
          'Bu hesap yalnızca görüntüleme yetkisine sahiptir. Düzenleme yetkisi yalnızca Elif Ayas öğretmen hesabına açıktır.',
        );
      } else {
        setEntryModalOpen(false);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthNotice(null);
      } else {
        setAuthNotice(
          'Giriş penceresi açılamadı. WhatsApp içinden açtıysanız sağ üst menüden "Tarayıcıda Aç" (Chrome / Safari) ile öğretmen girişi yapabilirsiniz.',
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOut(auth);
      setAuthNotice(null);
    } finally {
      setAuthBusy(false);
    }
  };

  // 5. Student Self Check-In (+1 attendance) & Quiz Correct Answer (+5 score)
  const handleStudentCheckIn = async (student: StudentRecord): Promise<void> => {
    if (!hasFirestoreStudents || student.isPreviewOnly) {
      setLocalDeltas((prev) => {
        const cur = prev[student.id] ?? { attendance: 0, score: 0, correct: 0 };
        return {
          ...prev,
          [student.id]: { ...cur, attendance: cur.attendance + 1 },
        };
      });
      return;
    }

    const path = `students/${student.id}`;
    try {
      await updateDoc(doc(db, 'students', student.id), {
        attendanceCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleStudentQuizCorrect = async (student: StudentRecord): Promise<void> => {
    if (!hasFirestoreStudents || student.isPreviewOnly) {
      setLocalDeltas((prev) => {
        const cur = prev[student.id] ?? { attendance: 0, score: 0, correct: 0 };
        return {
          ...prev,
          [student.id]: {
            ...cur,
            score: cur.score + 5,
            correct: cur.correct + 1,
          },
        };
      });
      return;
    }

    const path = `students/${student.id}`;
    try {
      await updateDoc(doc(db, 'students', student.id), {
        quizScore: increment(5),
        correctAnswers: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleOpenQuestionModal = () => {
    setEntryModalKey((k) => k + 1);
    setEntryModalOpen(true);
  };

  const handleScrollToScoreboard = () => {
    const el = document.getElementById('skor-tablosu');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // 6. Teacher-Only Firestore Write Handlers
  const seedInitialStudentsToFirestore = async (
    overrideStudent?: {
      id: string;
      updates: Partial<
        Pick<
          StudentRecord,
          'name' | 'status' | 'attendanceCount' | 'completedTasks' | 'quizScore' | 'correctAnswers' | 'note'
        >
      >;
    },
  ): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;
    const path = 'students';
    try {
      const batch = writeBatch(db);
      for (const student of INITIAL_STUDENTS) {
        const merged =
          overrideStudent && overrideStudent.id === student.id
            ? { ...student, ...overrideStudent.updates }
            : student;
        const ref = doc(db, path, student.id);
        batch.set(ref, {
          name: merged.name.trim().slice(0, LIMITS.STUDENT_NAME_MAX),
          status: merged.status,
          attendanceCount: clampCount(merged.attendanceCount),
          completedTasks: clampCount(merged.completedTasks),
          quizScore: clampScore(merged.quizScore),
          correctAnswers: clampCorrectAnswers(merged.correctAnswers),
          note: (merged.note || '').trim().slice(0, LIMITS.STUDENT_NOTE_MAX),
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleResetAllAttendanceAndScores = async (): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid || !hasFirestoreStudents) return;
    const path = 'students';
    try {
      const batch = writeBatch(db);
      for (const student of firestoreStudents) {
        batch.update(doc(db, path, student.id), {
          attendanceCount: 0,
          quizScore: 0,
          correctAnswers: 0,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAddStudent = async (payload: {
    name: string;
    status: StudentStatus;
    note: string;
  }): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;
    const docId = createSafeDocId('ogr');
    const path = `students/${docId}`;
    try {
      await setDoc(doc(db, 'students', docId), {
        name: payload.name.trim().slice(0, LIMITS.STUDENT_NAME_MAX),
        status: payload.status,
        attendanceCount: 0,
        completedTasks: 0,
        quizScore: 0,
        correctAnswers: 0,
        note: payload.note.trim().slice(0, LIMITS.STUDENT_NOTE_MAX),
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateStudent = async (
    student: StudentRecord,
    updates: Partial<
      Pick<
        StudentRecord,
        'name' | 'status' | 'attendanceCount' | 'completedTasks' | 'quizScore' | 'correctAnswers' | 'note'
      >
    >,
  ): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;

    if (student.isPreviewOnly && !hasFirestoreStudents) {
      await seedInitialStudentsToFirestore({ id: student.id, updates });
      return;
    }

    const path = `students/${student.id}`;
    try {
      const nextPayload: Record<string, unknown> = {
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };
      if (updates.name !== undefined) {
        nextPayload.name = updates.name.trim().slice(0, LIMITS.STUDENT_NAME_MAX);
      }
      if (updates.status !== undefined) {
        nextPayload.status = updates.status;
      }
      if (updates.attendanceCount !== undefined) {
        nextPayload.attendanceCount = clampCount(updates.attendanceCount);
      }
      if (updates.completedTasks !== undefined) {
        nextPayload.completedTasks = clampCount(updates.completedTasks);
      }
      if (updates.quizScore !== undefined) {
        nextPayload.quizScore = clampScore(updates.quizScore);
      }
      if (updates.correctAnswers !== undefined) {
        nextPayload.correctAnswers = clampCorrectAnswers(updates.correctAnswers);
      }
      if (updates.note !== undefined) {
        nextPayload.note = updates.note.trim().slice(0, LIMITS.STUDENT_NOTE_MAX);
      }
      await updateDoc(doc(db, 'students', student.id), nextPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAdjustScore = async (
    student: StudentRecord,
    deltaPoints: number,
  ): Promise<void> => {
    const nextScore = clampScore((student.quizScore || 0) + deltaPoints);
    const nextCorrect = clampCorrectAnswers(
      (student.correctAnswers || 0) + (deltaPoints > 0 ? 1 : -1),
    );
    await handleUpdateStudent(student, {
      quizScore: nextScore,
      correctAnswers: nextCorrect,
    });
  };

  const handleResetScore = async (student: StudentRecord): Promise<void> => {
    if (student.quizScore === 0 && student.correctAnswers === 0) return;
    await handleUpdateStudent(student, {
      quizScore: 0,
      correctAnswers: 0,
    });
  };

  const handleDeleteStudent = async (studentId: string): Promise<void> => {
    if (!isAdmin) return;
    const path = `students/${studentId}`;
    try {
      await deleteDoc(doc(db, 'students', studentId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleAddGame = async (payload: {
    title: string;
    description: string;
    category: GameCategory;
    url: string;
    difficulty: GameDifficulty;
  }): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;
    const docId = createSafeDocId('oyun');
    const path = `games/${docId}`;
    try {
      await setDoc(doc(db, 'games', docId), {
        title: payload.title.trim().slice(0, LIMITS.GAME_TITLE_MAX),
        description: payload.description.trim().slice(0, LIMITS.GAME_DESC_MAX),
        category: payload.category,
        url: payload.url.trim().slice(0, LIMITS.GAME_URL_MAX),
        difficulty: payload.difficulty,
        addedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteGame = async (gameId: string): Promise<void> => {
    if (!isAdmin) return;
    const path = `games/${gameId}`;
    try {
      await deleteDoc(doc(db, 'games', gameId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleAddWisdom = async (payload: {
    type: WisdomType;
    title: string;
    content: string;
    source: string;
  }): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;
    const docId = createSafeDocId('kudus');
    const path = `wisdomItems/${docId}`;
    try {
      await setDoc(doc(db, 'wisdomItems', docId), {
        type: payload.type,
        title: payload.title.trim().slice(0, LIMITS.WISDOM_TITLE_MAX),
        content: payload.content.trim().slice(0, LIMITS.WISDOM_CONTENT_MAX),
        source: payload.source.trim().slice(0, LIMITS.WISDOM_SOURCE_MAX),
        addedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteWisdom = async (itemId: string): Promise<void> => {
    if (!isAdmin) return;
    const path = `wisdomItems/${itemId}`;
    try {
      await deleteDoc(doc(db, 'wisdomItems', itemId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleAddAnnouncement = async (payload: {
    title: string;
    body: string;
    pinned: boolean;
  }): Promise<void> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) return;
    const docId = createSafeDocId('duyuru');
    const path = `announcements/${docId}`;
    try {
      await setDoc(doc(db, 'announcements', docId), {
        title: payload.title.trim().slice(0, LIMITS.ANNOUNCEMENT_TITLE_MAX),
        body: payload.body.trim().slice(0, LIMITS.ANNOUNCEMENT_BODY_MAX),
        pinned: Boolean(payload.pinned),
        addedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteAnnouncement = async (id: string): Promise<void> => {
    if (!isAdmin) return;
    const path = `announcements/${id}`;
    try {
      await deleteDoc(doc(db, 'announcements', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <div id="ust" className="min-h-dvh bg-[#FBF9F5] text-[#1C1917] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E6E0D5]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-6 sm:gap-8">
          <a
            href="#ust"
            className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            Kudüs Ben'im
          </a>

          <nav
            aria-label="Ana gezinme"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#57534E]"
          >
            <a
              href="#ogrenciler"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Öğrenciler
            </a>
            <a
              href="#skor-tablosu"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Skor Tablosu
            </a>
            <a
              href="#simulasyonlar"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Simülasyonlar
            </a>
            <a
              href="#oyunlar"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Oyunlar
            </a>
            <a
              href="#kudus-kosesi"
              className="hover:text-[#1C1917] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kudüs Köşesi
            </a>
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-lg border border-[#DDD5C7] bg-white text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-[#57534E]" />
                <span>{isAdmin ? 'Elif Ayas · Çıkış' : 'Çıkış Yap'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleTeacherSignIn}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Öğretmen Girişi</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Live Clock, Date & Share Operational Utility Ribbon */}
      <LiveClockBar
        totalStudents={displayedStudents.length}
        continuingCount={enteredCount}
        gamesCount={games.length}
      />

      {/* Mobile Quick Section Bar */}
      <nav
        aria-label="Hızlı bölüm geçişi"
        className="md:hidden border-b border-[#EFEAE0] bg-white px-4 py-2 flex items-center gap-3.5 overflow-x-auto text-xs font-medium text-[#57534E]"
      >
        <a href="#ogrenciler" className="py-1.5 hover:text-[#1B4965] whitespace-nowrap shrink-0">
          Devam ({displayedStudents.length})
        </a>
        <span className="text-[#D6CEBE]" aria-hidden="true">·</span>
        <a href="#skor-tablosu" className="py-1.5 hover:text-[#1B4965] whitespace-nowrap shrink-0">
          Skor Tablosu
        </a>
        <span className="text-[#D6CEBE]" aria-hidden="true">·</span>
        <a href="#simulasyonlar" className="py-1.5 hover:text-[#1B4965] whitespace-nowrap shrink-0">
          Simülasyonlar
        </a>
        <span className="text-[#D6CEBE]" aria-hidden="true">·</span>
        <a href="#oyunlar" className="py-1.5 hover:text-[#1B4965] whitespace-nowrap shrink-0">
          Oyunlar
        </a>
        <span className="text-[#D6CEBE]" aria-hidden="true">·</span>
        <a href="#kudus-kosesi" className="py-1.5 hover:text-[#1B4965] whitespace-nowrap shrink-0">
          Kudüs Köşesi
        </a>
      </nav>

      {/* Contextual Notices */}
      {(isAdmin || authNotice || syncError) && (
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-2">
          {isAdmin && (
            <div className="px-4 py-2.5 rounded-lg bg-[#2D5A3D]/8 border border-[#2D5A3D]/20 flex items-center justify-between gap-3 text-xs text-[#2D5A3D]">
              <div className="flex items-center gap-2 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Öğretmen yönetim modu açık (Elif Ayas). Yaptığınız tüm değişiklikler ziyaretçilere anlık yansır.
                </span>
              </div>
            </div>
          )}

          {authNotice && (
            <div className="px-4 py-2.5 rounded-lg bg-[#9A6B26]/10 border border-[#9A6B26]/25 flex items-center justify-between gap-3 text-xs text-[#785118]">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{authNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                aria-label="Bildirimi kapat"
                className="p-1 hover:bg-[#9A6B26]/10 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {syncError && (
            <div className="px-4 py-2 rounded-lg bg-[#F3EFE8] border border-[#DFD7C8] text-xs text-[#57534E]">
              {syncError}
            </div>
          )}
        </div>
      )}

      {/* Main Asymmetric Editorial Layout */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px] gap-8 lg:gap-10 items-start">
          {/* LEFT / CENTER PRIMARY COLUMN */}
          <div className="space-y-10 sm:space-y-12 min-w-0">
            {/* Editorial Portal Masthead + Centerpiece Jerusalem Image */}
            <section aria-labelledby="portal-title" className="space-y-6">
              <div className="space-y-3">
                <p className="text-xs sm:text-sm font-medium text-[#9A6B26]">
                  Elif Ayas Öğretmen Rehberliğinde · Proje Takip ve Kültür Portalı
                </p>
                <h1
                  id="portal-title"
                  className="font-editorial text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#1C1917] leading-[1.12] tracking-tight max-w-3xl"
                >
                  Kudüs Ben'im — Şehir ve Hafıza Portalı
                </h1>
                <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-2xl">
                  Portala her girişte +1 devam kazanılır, açılışta gelen şıklı Kudüs sorusuna verilen her doğru yanıt skor tablosuna +5 puan ekler.
                </p>
              </div>

              {/* Centerpiece Jerusalem Image */}
              <figure className="group">
                <div className="relative overflow-hidden rounded-xl border border-[#E6E0D5] bg-[#EBE6DF] aspect-[16/9]">
                  {heroImageFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F3EFE8] to-[#E6DEC8]">
                      <p className="font-editorial text-2xl font-semibold text-[#1C1917]">
                        Kudüs — Kubbetü's-Sahra ve Mescid-i Aksa
                      </p>
                      <p className="mt-2 text-xs text-[#6B6359]">
                        İlk kıblemiz, tarih ve medeniyet şehri
                      </p>
                    </div>
                  ) : (
                    <>
                      <img
                        src={JERUSALEM_IMAGES.centerpiece}
                        alt="Kudüs Eski Şehir, Kubbetü's-Sahra ve Mescid-i Aksa avlusu gün doğumu manzarası"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageFailed(true)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />
                      <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 flex items-end justify-between gap-4">
                        <div className="text-white">
                          <p className="text-[11px] sm:text-xs text-white/80 font-medium">
                            Harem-i Şerif · Eski Kudüs
                          </p>
                          <p className="font-editorial text-lg sm:text-xl font-medium leading-snug">
                            Kubbetü's-Sahra ve Mescid-i Aksa Avlusu
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          aria-label="Kudüs fotoğrafını tam ekran büyüt"
                          className="w-10 h-10 rounded-lg bg-black/45 hover:bg-black/65 text-white flex items-center justify-center backdrop-blur-xs transition-colors shrink-0 cursor-pointer"
                        >
                          <Expand className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B6359]">
                  <span className="font-editorial italic">
                    “Ben Kudüs’ü kol saati gibi taşıyorum.” — Nuri Pakdil
                  </span>
                  <span>Yalnızca öğretmen düzenler · Herkese açık canlı görünüm</span>
                </figcaption>
              </figure>
            </section>

            {/* Optional Teacher Announcements */}
            <AnnouncementStrip
              announcements={announcements}
              isAdmin={isAdmin}
              onAddAnnouncement={handleAddAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
            />

            {/* Alphabetical Student Attendance Tracker (0 for non-visitors, +1 per portal entry) */}
            <StudentTracker
              students={displayedStudents}
              hasFirestoreStudents={hasFirestoreStudents}
              loading={!studentsLoaded}
              isAdmin={isAdmin}
              onOpenCheckIn={handleOpenQuestionModal}
              onSeedInitialStudents={() => seedInitialStudentsToFirestore()}
              onResetAllAttendanceAndScores={handleResetAllAttendanceAndScores}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
            />

            {/* Separate Live Quiz Scoreboard (+5 points per correct answer) */}
            <ScoreboardSection
              students={displayedStudents}
              isAdmin={isAdmin}
              onOpenQuestionModal={handleOpenQuestionModal}
              onAdjustScore={isAdmin ? handleAdjustScore : undefined}
              onResetScore={isAdmin ? handleResetScore : undefined}
            />

            {/* Kudüs History Animations & Interactive Simulations Center */}
            <JerusalemSimulationCenter />

            {/* Interactive Games & Teacher Game Addition Area */}
            <GamesHub
              games={games}
              isAdmin={isAdmin}
              onAddGame={handleAddGame}
              onDeleteGame={handleDeleteGame}
            />
          </div>

          {/* RIGHT SIDEBAR — Rotating Jerusalem Quotes, Poems, Concepts & Notes */}
          <div className="lg:sticky lg:top-20">
            <JerusalemWisdomSidebar
              customItems={customWisdom}
              isAdmin={isAdmin}
              onAddWisdom={handleAddWisdom}
              onDeleteWisdom={handleDeleteWisdom}
            />
          </div>
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E0D5] bg-[#F5F1E9]/60 mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B6359]">
          <p className="text-center sm:text-left">
            <span className="font-editorial font-semibold text-[#1C1917]">Kudüs Ben'im</span>
            <span className="mx-2 text-[#C7BEB0]" aria-hidden="true">·</span>
            <span>Elif Ayas Öğretmen Proje ve Kültür Portalı</span>
          </p>
          <p className="text-center sm:text-right">
            Öğrenciler portala girdikçe +1 devam ve doğru yanıtta +5 puan kazanır · Yönetim yetkisi yalnızca Elif Ayas hesabındadır
          </p>
        </div>
      </footer>

      {/* Mobile Touch-Friendly Entry Check-In (+1 Devam) & Multiple-Choice Question (+5 Puan) */}
      <EntryQuizModal
        key={entryModalKey}
        open={entryModalOpen}
        students={displayedStudents}
        hasFirestoreStudents={hasFirestoreStudents}
        onClose={() => setEntryModalOpen(false)}
        onGoToScoreboard={handleScrollToScoreboard}
        onStudentCheckIn={handleStudentCheckIn}
        onStudentQuizCorrect={handleStudentQuizCorrect}
      />

      {/* Fullscreen Lightbox for Centerpiece Jerusalem Image */}
      {lightboxOpen && !heroImageFailed && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Kudüs fotoğrafı büyütülmüş görünüm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Görseli kapat"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <figure
            className="max-w-5xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={JERUSALEM_IMAGES.centerpiece}
              alt="Kudüs Eski Şehir, Kubbetü's-Sahra ve Mescid-i Aksa avlusu"
              referrerPolicy="no-referrer"
              className="w-full max-h-[80dvh] object-contain rounded-lg"
            />
            <figcaption className="text-center text-sm text-white/85 font-editorial italic">
              Kubbetü's-Sahra ve Mescid-i Aksa Avlusu — Kudüs
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}

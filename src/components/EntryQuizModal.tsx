import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Sparkles,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { BUILTIN_KUDUS_QUIZ, type QuizQuestion } from '../data/jerusalemData';
import { sortStudentsTurkish, type StudentRecord } from '../types/portal';

interface EntryQuizModalProps {
  open: boolean;
  students: StudentRecord[];
  hasFirestoreStudents: boolean;
  onClose: () => void;
  onGoToScoreboard: () => void;
  onStudentCheckIn: (student: StudentRecord) => Promise<void>;
  onStudentQuizCorrect: (student: StudentRecord) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function pickFreshQuestion(): QuizQuestion {
  const count = BUILTIN_KUDUS_QUIZ.length;
  let index = Math.floor(Math.random() * count);
  try {
    const lastId = window.sessionStorage.getItem('kudus_last_entry_q');
    if (lastId && count > 1 && BUILTIN_KUDUS_QUIZ[index].id === lastId) {
      index = (index + 1) % count;
    }
    window.sessionStorage.setItem('kudus_last_entry_q', BUILTIN_KUDUS_QUIZ[index].id);
  } catch {
    // sessionStorage may be blocked in strict private WebViews
  }
  return BUILTIN_KUDUS_QUIZ[index];
}

export function EntryQuizModal({
  open,
  students,
  hasFirestoreStudents,
  onClose,
  onGoToScoreboard,
  onStudentCheckIn,
  onStudentQuizCorrect,
}: EntryQuizModalProps) {
  const sortedStudents = useMemo(() => sortStudentsTurkish(students), [students]);

  const [step, setStep] = useState<'select-student' | 'question'>('select-student');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [activeStudent, setActiveStudent] = useState<StudentRecord | null>(null);
  const [question] = useState<QuizQuestion>(() => pickFreshQuestion());
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [attendanceSaved, setAttendanceSaved] = useState(false);
  const [pointsAwarded, setPointsAwarded] = useState(false);

  if (!open) return null;

  const pickedStudent =
    sortedStudents.find((s) => s.id === selectedStudentId) ?? null;

  const handleConfirmStudent = async () => {
    if (!pickedStudent || busy) return;
    setBusy(true);
    setStatusError(null);
    try {
      await onStudentCheckIn(pickedStudent);
      setActiveStudent(pickedStudent);
      setAttendanceSaved(true);
      setStep('question');
    } catch {
      setStatusError('Yoklama kaydedilirken geçici bir sorun oluştu. Lütfen tekrar dokunun.');
    } finally {
      setBusy(false);
    }
  };

  const handleChooseOption = async (optionIdx: number) => {
    if (selectedOption !== null || !activeStudent || busy) return;
    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === question.correctIndex;
    if (isCorrect) {
      setBusy(true);
      try {
        await onStudentQuizCorrect(activeStudent);
        setPointsAwarded(true);
      } catch {
        setStatusError('Puan kaydedilirken bağlantı hatası oluştu.');
      } finally {
        setBusy(false);
      }
    }
  };

  const isAnswered = selectedOption !== null;
  const isCorrectAnswer = selectedOption === question.correctIndex;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
    >
      <div className="bg-[#FBF9F5] border-t sm:border border-[#E6E0D5] rounded-t-2xl sm:rounded-2xl w-full sm:max-w-xl max-h-[92dvh] flex flex-col overflow-hidden shadow-xl">
        {/* Top Bar */}
        <div className="px-5 py-4 bg-white border-b border-[#E6E0D5] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#9A6B26]">
              {step === 'select-student'
                ? 'Adım 1 / 2 · Portal Yoklaması (+1 Devam)'
                : `Adım 2 / 2 · ${activeStudent?.name ?? ''} · Günün Sorusu (+5 Puan)`}
            </p>
            <h2
              id="entry-modal-title"
              className="font-editorial text-xl font-semibold text-[#1C1917] leading-tight truncate"
            >
              {step === 'select-student'
                ? 'Kudüs Ben’im Portalına Hoş Geldin'
                : 'Günün Kudüs Sorusu'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {step === 'select-student' ? (
            <>
              <p className="text-sm text-[#44403C] leading-relaxed">
                Adına dokunarak girişini kaydet (<strong>+1 devam</strong>) ve hemen ardından gelen Kudüs sorusunu doğru bilerek <strong>+5 puan</strong> kazan.
              </p>

              {/* Mobile-Friendly Alphabetical Touch Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {sortedStudents.map((student) => {
                  const selected = student.id === selectedStudentId;
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setSelectedStudentId(student.id)}
                      className={`px-3 py-3 min-h-[48px] rounded-xl border text-sm font-medium transition-colors text-left flex items-center justify-between gap-2 cursor-pointer active:scale-[0.98] ${
                        selected
                          ? 'bg-[#1B4965] border-[#1B4965] text-white'
                          : 'bg-white border-[#E6E0D5] text-[#1C1917] hover:border-[#1B4965]/60 hover:bg-[#F5F1E9]'
                      }`}
                    >
                      <span className="truncate">{student.name}</span>
                      {selected && <UserCheck className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {statusError && (
                <p className="text-xs text-[#9F2B2B] font-medium">{statusError}</p>
              )}

              {!hasFirestoreStudents && (
                <p className="text-xs text-[#78716C]">
                  Not: Öğretmeniniz başlangıç listesini buluta kaydettiğinde devam ve puanlarınız tüm cihazlarda canlı olarak birikmeye başlar.
                </p>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={!pickedStudent || busy}
                  onClick={handleConfirmStudent}
                  className="w-full py-3.5 px-5 min-h-[50px] rounded-xl bg-[#1B4965] text-white text-sm font-semibold hover:bg-[#13364B] disabled:opacity-45 transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
                >
                  <span>
                    {busy
                      ? 'Kaydediliyor...'
                      : pickedStudent
                        ? `${pickedStudent.name} olarak Devam Al (+1) ve Soruyu Aç`
                        : 'Önce Yukarıdan Adını Seç'}
                  </span>
                  {!busy && pickedStudent && <ArrowRight className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 min-h-[44px] rounded-xl text-xs font-medium text-[#6B6359] hover:text-[#1C1917] hover:bg-[#EFEAE0]/60 transition-colors cursor-pointer"
                >
                  Veli / Ziyaretçi veya Öğretmen olarak devam et
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Confirmation line that attendance +1 was recorded */}
              {attendanceSaved && activeStudent && (
                <div className="px-3.5 py-2.5 rounded-lg bg-[#2D5A3D]/8 border border-[#2D5A3D]/20 text-xs text-[#2D5A3D] flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {activeStudent.name} için +1 devam kaydedildi. Doğru cevap +5 puan kazandırır!
                  </span>
                </div>
              )}

              {/* Question Stem */}
              <div className="bg-white border border-[#E6E0D5] rounded-xl p-4 sm:p-5">
                <p className="font-editorial text-lg sm:text-xl font-semibold text-[#1C1917] leading-snug">
                  {question.question}
                </p>
              </div>

              {/* Large Touch-Friendly Options A / B / C / D */}
              <div className="space-y-2.5">
                {question.options.map((opt, idx) => {
                  const isCorrectOpt = idx === question.correctIndex;
                  const isSelectedOpt = idx === selectedOption;

                  let buttonClasses =
                    'bg-white border-[#E6E0D5] text-[#1C1917] hover:border-[#1B4965] hover:bg-[#F5F1E9]';
                  let letterClasses = 'bg-[#F3EFE8] text-[#1B4965]';

                  if (isAnswered) {
                    if (isCorrectOpt) {
                      buttonClasses = 'bg-[#2D5A3D]/10 border-[#2D5A3D] text-[#1C1917]';
                      letterClasses = 'bg-[#2D5A3D] text-white';
                    } else if (isSelectedOpt) {
                      buttonClasses = 'bg-[#9F2B2B]/10 border-[#9F2B2B] text-[#1C1917]';
                      letterClasses = 'bg-[#9F2B2B] text-white';
                    } else {
                      buttonClasses = 'bg-white/60 border-[#EFEAE0] text-[#8C8377]';
                      letterClasses = 'bg-[#F5F1E9] text-[#9C9488]';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered || busy}
                      onClick={() => handleChooseOption(idx)}
                      className={`w-full px-4 py-3.5 min-h-[54px] rounded-xl border text-left flex items-center gap-3.5 transition-colors cursor-pointer disabled:cursor-default active:scale-[0.99] ${buttonClasses}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold flex items-center justify-center shrink-0 ${letterClasses}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium flex-1 leading-snug">
                        {opt}
                      </span>
                      {isAnswered && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-[#2D5A3D] shrink-0" />
                      )}
                      {isAnswered && isSelectedOpt && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-[#9F2B2B] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {statusError && (
                <p className="text-xs text-[#9F2B2B] font-medium">{statusError}</p>
              )}

              {/* Answer Feedback & Explanation */}
              {isAnswered && (
                <div className="space-y-4 pt-1">
                  <div
                    className={`p-4 rounded-xl border space-y-1.5 ${
                      isCorrectAnswer
                        ? 'bg-[#2D5A3D]/8 border-[#2D5A3D]/25'
                        : 'bg-[#F3EFE8] border-[#DFD7C8]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      {isCorrectAnswer ? (
                        <>
                          <Sparkles className="w-4 h-4 text-[#2D5A3D] shrink-0" />
                          <span className="text-[#2D5A3D]">
                            {pointsAwarded
                              ? 'Tebrikler! Doğru cevap — +5 Puan skor tablona eklendi.'
                              : 'Tebrikler! Doğru cevap (+5 Puan).'}
                          </span>
                        </>
                      ) : (
                        <span className="text-[#9F2B2B]">
                          Bu soruda puan kazanılamadı — doğru yanıt: {OPTION_LETTERS[question.correctIndex]} şıkkı
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#44403C] leading-relaxed">
                      {question.explanation}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToScoreboard();
                      }}
                      className="w-full py-3 px-4 min-h-[48px] rounded-xl bg-[#1B4965] text-white text-sm font-semibold hover:bg-[#13364B] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      <span>Skor Tablosunu Gör</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-3 px-4 min-h-[48px] rounded-xl border border-[#DDD5C7] bg-white text-[#1C1917] text-sm font-medium hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                    >
                      Portala Geç
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Award, HelpCircle, Minus, Plus, RotateCcw, Trophy } from 'lucide-react';
import { sortStudentsByScore, type StudentRecord } from '../types/portal';

interface ScoreboardSectionProps {
  students: StudentRecord[];
  isAdmin: boolean;
  onOpenQuestionModal: () => void;
  onAdjustScore?: (student: StudentRecord, deltaPoints: number) => Promise<void>;
  onResetScore?: (student: StudentRecord) => Promise<void>;
}

export function ScoreboardSection({
  students,
  isAdmin,
  onOpenQuestionModal,
  onAdjustScore,
  onResetScore,
}: ScoreboardSectionProps) {
  const rankedStudents = useMemo(() => sortStudentsByScore(students), [students]);

  const totalPointsAll = useMemo(
    () => rankedStudents.reduce((sum, s) => sum + (s.quizScore || 0), 0),
    [rankedStudents],
  );
  const topScore = rankedStudents[0]?.quizScore ?? 0;

  return (
    <section id="skor-tablosu" aria-labelledby="scoreboard-heading" className="scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D5]">
        <div>
          <p className="text-xs font-medium text-[#9A6B26] mb-1">
            Her Doğru Cevap +5 Puan · Canlı Sıralama
          </p>
          <h2
            id="scoreboard-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight"
          >
            Kudüs Bilgi Skor Tablosu
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-[#57534E] font-mono tabular-nums">
            <span>Toplam: {totalPointsAll} puan</span>
            {topScore > 0 && (
              <>
                <span className="text-[#C7BEB0]" aria-hidden="true">·</span>
                <span className="text-[#9A6B26] font-semibold">En yüksek: {topScore}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenQuestionModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Günün Sorusunu Cevapla</span>
          </button>
        </div>
      </div>

      {/* Top 3 Podium Strip when at least one student has points */}
      {topScore > 0 && (
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rankedStudents.slice(0, 3).map((student, idx) => {
            if (student.quizScore <= 0) return null;
            const medalLabel =
              idx === 0 ? '1. Sıra' : idx === 1 ? '2. Sıra' : '3. Sıra';
            const accentColor =
              idx === 0
                ? 'text-[#9A6B26]'
                : idx === 1
                  ? 'text-[#57534E]'
                  : 'text-[#8C5A3C]';

            return (
              <div
                key={student.id}
                className="bg-white border border-[#E6E0D5] rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${accentColor}`}>
                    {idx === 0 ? (
                      <Trophy className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Award className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{medalLabel}</span>
                  </div>
                  <p className="mt-1 font-editorial text-lg font-semibold text-[#1C1917] truncate">
                    {student.name}
                  </p>
                  <p className="text-xs text-[#6B6359] font-mono tabular-nums">
                    {student.correctAnswers} doğru · {student.attendanceCount} giriş
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#1B4965]">
                    {student.quizScore}
                  </p>
                  <p className="text-[11px] text-[#6B6359]">puan</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Ranked Scoreboard Table */}
      <div className="mt-5 bg-white border border-[#E6E0D5] rounded-xl overflow-hidden">
        <div className="grid grid-cols-[40px_1fr_76px_130px] sm:grid-cols-[52px_1fr_100px_100px_175px] items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-3 bg-[#F8F5EE] border-b border-[#E6E0D5] text-xs font-medium text-[#6B6359]">
          <span className="font-mono text-center">Sıra</span>
          <span>Öğrenci</span>
          <span className="text-right">Doğru</span>
          <span className="hidden sm:block text-right">Portal Girişi</span>
          <span className="text-right">Puan</span>
        </div>

        <ul className="divide-y divide-[#EFEAE0]">
          {rankedStudents.map((student, idx) => {
            const hasPoints = student.quizScore > 0;
            const rankNum = idx + 1;
            const barWidth =
              topScore > 0 ? Math.max(4, Math.round((student.quizScore / topScore) * 100)) : 0;

            return (
              <li
                key={student.id}
                className="px-4 sm:px-5 py-3.5 hover:bg-[#FBF9F5]/80 transition-colors"
              >
                <div className="grid grid-cols-[40px_1fr_76px_130px] sm:grid-cols-[52px_1fr_100px_100px_175px] items-center gap-2.5 sm:gap-3">
                  <span
                    className={`font-mono text-xs tabular-nums text-center font-semibold ${
                      hasPoints && rankNum === 1
                        ? 'text-[#9A6B26]'
                        : hasPoints && rankNum <= 3
                          ? 'text-[#1B4965]'
                          : 'text-[#8C8377]'
                    }`}
                  >
                    {String(rankNum).padStart(2, '0')}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm sm:text-[15px] font-semibold text-[#1C1917] truncate">
                      {student.name}
                    </p>
                    {topScore > 0 && (
                      <div className="mt-1.5 h-1.5 w-full max-w-[180px] rounded-full bg-[#EFEAE0] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#1B4965]"
                          style={{ width: `${student.quizScore > 0 ? barWidth : 0}%` }}
                        />
                      </div>
                    )}
                  </div>

                  <span className="font-mono text-xs sm:text-sm tabular-nums text-[#57534E] text-right">
                    {student.correctAnswers} doğru
                  </span>

                  <span className="hidden sm:block font-mono text-sm tabular-nums text-[#57534E] text-right">
                    {student.attendanceCount} giriş
                  </span>

                  <div className="flex items-center justify-end gap-1.5">
                    {isAdmin && onAdjustScore && (
                      <button
                        type="button"
                        disabled={student.quizScore < 5}
                        onClick={() => onAdjustScore(student, -5)}
                        aria-label={`${student.name} 5 puan azalt`}
                        className="w-7 h-7 rounded border border-[#E6E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                    )}
                    <span
                      className={`font-mono text-sm sm:text-[15px] font-semibold tabular-nums min-w-[54px] text-right ${
                        hasPoints ? 'text-[#1B4965]' : 'text-[#8C8377]'
                      }`}
                    >
                      {student.quizScore} p
                    </span>
                    {isAdmin && onAdjustScore && (
                      <button
                        type="button"
                        onClick={() => onAdjustScore(student, 5)}
                        aria-label={`${student.name} 5 puan artır`}
                        className="w-7 h-7 rounded border border-[#E6E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )}
                    {isAdmin && onResetScore && (
                      <button
                        type="button"
                        disabled={student.quizScore === 0 && student.correctAnswers === 0}
                        onClick={() => onResetScore(student)}
                        aria-label={`${student.name} puanını sıfırla`}
                        title="Puanı sıfırla (0)"
                        className="w-7 h-7 rounded border border-[#E6E0D5] flex items-center justify-center text-[#57534E] hover:text-[#9F2B2B] hover:bg-[#9F2B2B]/8 disabled:opacity-35 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

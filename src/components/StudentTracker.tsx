import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Edit3,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import {
  LIMITS,
  STATUS_LABELS,
  STATUS_SHORT_LABELS,
  sortStudentsTurkish,
  type StudentRecord,
  type StudentStatus,
} from '../types/portal';

interface StudentTrackerProps {
  students: StudentRecord[];
  hasFirestoreStudents: boolean;
  loading: boolean;
  isAdmin: boolean;
  onOpenCheckIn: () => void;
  onSeedInitialStudents: () => Promise<void>;
  onResetAllAttendanceAndScores: () => Promise<void>;
  onAddStudent: (payload: {
    name: string;
    status: StudentStatus;
    note: string;
  }) => Promise<void>;
  onUpdateStudent: (
    student: StudentRecord,
    updates: Partial<
      Pick<
        StudentRecord,
        'name' | 'status' | 'attendanceCount' | 'completedTasks' | 'quizScore' | 'correctAnswers' | 'note'
      >
    >,
  ) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
}

type RosterFilter = 'all' | 'entered' | 'zero' | 'attention';

function AttendanceStatusBadge({
  attendanceCount,
  status,
}: {
  attendanceCount: number;
  status: StudentStatus;
}) {
  if (status === 'ayrildi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9F2B2B] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{STATUS_SHORT_LABELS.ayrildi}</span>
      </span>
    );
  }
  if (attendanceCount === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A6B26] whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Hiç girmedi (0)</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D5A3D] whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status === 'takipte' ? 'Giriş yaptı · Takipte' : 'Projeye Devam Ediyor'}</span>
    </span>
  );
}

export function StudentTracker({
  students,
  hasFirestoreStudents,
  loading,
  isAdmin,
  onOpenCheckIn,
  onSeedInitialStudents,
  onResetAllAttendanceAndScores,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
}: StudentTrackerProps) {
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newStatus, setNewStatus] = useState<StudentStatus>('devam');
  const [newNote, setNewNote] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [resettingAll, setResettingAll] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editStatus, setEditStatus] = useState<StudentStatus>('devam');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const sortedStudents = useMemo(() => sortStudentsTurkish(students), [students]);

  const counts = useMemo(() => {
    let entered = 0;
    let zero = 0;
    let attention = 0;
    for (const s of sortedStudents) {
      if (s.attendanceCount > 0) entered += 1;
      else zero += 1;
      if (s.status === 'takipte' || s.status === 'ayrildi') attention += 1;
    }
    return { total: sortedStudents.length, entered, zero, attention };
  }, [sortedStudents]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return sortedStudents.filter((student) => {
      if (filter === 'entered' && student.attendanceCount <= 0) return false;
      if (filter === 'zero' && student.attendanceCount > 0) return false;
      if (filter === 'attention' && student.status === 'devam') return false;
      if (q && !student.name.toLocaleLowerCase('tr-TR').includes(q)) return false;
      return true;
    });
  }, [sortedStudents, filter, searchQuery]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedName = newName.trim();
    if (!trimmedName) {
      setFormError('Lütfen öğrenci adını girin.');
      return;
    }
    if (trimmedName.length > LIMITS.STUDENT_NAME_MAX) {
      setFormError(`Öğrenci adı en fazla ${LIMITS.STUDENT_NAME_MAX} karakter olabilir.`);
      return;
    }
    setBusyId('add-new');
    try {
      await onAddStudent({
        name: trimmedName,
        status: newStatus,
        note: newNote.trim().slice(0, LIMITS.STUDENT_NOTE_MAX),
      });
      setNewName('');
      setNewNote('');
      setNewStatus('devam');
      setShowAddForm(false);
    } catch {
      setFormError('Öğrenci eklenirken bir hata oluştu.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedInitialStudents();
    } finally {
      setSeeding(false);
    }
  };

  const handleResetAll = async () => {
    setResettingAll(true);
    try {
      await onResetAllAttendanceAndScores();
      setConfirmResetAll(false);
    } finally {
      setResettingAll(false);
    }
  };

  const startEditing = (student: StudentRecord) => {
    setEditingId(student.id);
    setEditName(student.name);
    setEditNote(student.note || '');
    setEditStatus(student.status);
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (student: StudentRecord) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    setBusyId(student.id);
    try {
      await onUpdateStudent(student, {
        name: trimmed.slice(0, LIMITS.STUDENT_NAME_MAX),
        status: editStatus,
        note: editNote.trim().slice(0, LIMITS.STUDENT_NOTE_MAX),
      });
      setEditingId(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickStatus = async (student: StudentRecord, nextStatus: StudentStatus) => {
    if (student.status === nextStatus) return;
    setBusyId(student.id);
    try {
      await onUpdateStudent(student, { status: nextStatus });
    } finally {
      setBusyId(null);
    }
  };

  const handleAdjustCount = async (
    student: StudentRecord,
    field: 'attendanceCount' | 'completedTasks',
    delta: number,
  ) => {
    const nextVal = Math.max(0, Math.min(LIMITS.COUNT_MAX, (student[field] || 0) + delta));
    if (nextVal === student[field]) return;
    setBusyId(student.id);
    try {
      await onUpdateStudent(student, { [field]: nextVal });
    } finally {
      setBusyId(null);
    }
  };

  const handleResetStudentAttendance = async (student: StudentRecord) => {
    if (student.attendanceCount === 0) return;
    setBusyId(student.id);
    try {
      await onUpdateStudent(student, { attendanceCount: 0 });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (studentId: string) => {
    setBusyId(studentId);
    try {
      await onDeleteStudent(studentId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section id="ogrenciler" aria-labelledby="students-heading" className="scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D5]">
        <div>
          <p className="text-xs font-medium text-[#6B6359] mb-1">
            Alfabetik Liste (A–Z) · Her Portal Girişi +1 Devam · Hiç Girmeyenler 0
          </p>
          <h2
            id="students-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight"
          >
            Öğrenci Devam Çizelgesi
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-[#57534E] font-mono tabular-nums">
            <span className="text-[#2D5A3D] font-semibold">{counts.entered} giriş yaptı</span>
            <span className="text-[#C7BEB0]" aria-hidden="true">·</span>
            <span className="text-[#9A6B26] font-semibold">{counts.zero} hiç girmedi (0)</span>
          </div>

          {!isAdmin && (
            <button
              type="button"
              onClick={onOpenCheckIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Yoklama Al (+1)</span>
            </button>
          )}

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2">
              {hasFirestoreStudents && (
                confirmResetAll ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#9F2B2B]/8 border border-[#9F2B2B]/25 text-xs">
                    <span className="text-[#9F2B2B] font-medium">Tümünü 0 yap?</span>
                    <button
                      type="button"
                      disabled={resettingAll}
                      onClick={handleResetAll}
                      className="px-2.5 py-1 rounded bg-[#9F2B2B] text-white font-medium cursor-pointer"
                    >
                      {resettingAll ? '...' : 'Evet'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetAll(false)}
                      className="px-2 py-1 rounded text-[#57534E] hover:bg-white cursor-pointer"
                    >
                      İptal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmResetAll(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#DDD5C7] bg-white text-xs font-medium text-[#57534E] hover:text-[#1C1917] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>0'a Sıfırla</span>
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showAddForm ? <X className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{showAddForm ? 'Kapat' : 'Öğrenci Ekle'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Teacher One-Click Seed Prompt when Firestore roster is not yet initialized */}
      {isAdmin && !hasFirestoreStudents && !loading && (
        <div className="mt-5 p-4 sm:p-5 rounded-xl bg-[#F3EFE8] border border-[#DFD7C8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#1C1917]">
              Başlangıç listesi hazır (15 öğrenci · 0 devam ile başlar)
            </p>
            <p className="text-xs text-[#57534E] leading-relaxed">
              Öğrencilerin portala girdikçe otomatik +1 devam ve sorulardan +5 puan biriktirebilmesi için listeyi tek tıkla buluta kaydedin.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#1B4965] text-white text-xs font-semibold hover:bg-[#13364B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CloudUpload className="w-4 h-4" />
            <span>{seeding ? 'Kaydediliyor...' : '15 Öğrenciyi Kaydet'}</span>
          </button>
        </div>
      )}

      {/* Teacher Add Student Form */}
      {isAdmin && showAddForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="mt-5 p-5 rounded-xl bg-white border border-[#E6E0D5] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Yeni Öğrenci Ekle
            </h3>
            <span className="text-xs text-[#6B6359]">0 devam ve 0 puan ile başlar</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="new-student-name" className="block text-xs font-medium text-[#44403C] mb-1.5">
                Öğrenci Adı Soyadı
              </label>
              <input
                id="new-student-name"
                type="text"
                required
                maxLength={LIMITS.STUDENT_NAME_MAX}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Örn. Zeynep Yılmaz"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
              />
            </div>

            <div>
              <label htmlFor="new-student-status" className="block text-xs font-medium text-[#44403C] mb-1.5">
                Proje Durumu
              </label>
              <select
                id="new-student-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as StudentStatus)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
              >
                <option value="devam">{STATUS_LABELS.devam}</option>
                <option value="takipte">{STATUS_LABELS.takipte}</option>
                <option value="ayrildi">{STATUS_LABELS.ayrildi}</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="new-student-note" className="block text-xs font-medium text-[#44403C] mb-1.5">
              Öğretmen Notu (İsteğe Bağlı)
            </label>
            <input
              id="new-student-note"
              type="text"
              maxLength={LIMITS.STUDENT_NOTE_MAX}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Örn. Kudüs sunum ödevini tamamladı"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
            />
          </div>

          {formError && <p className="text-xs text-[#9F2B2B] font-medium">{formError}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 min-h-[40px] rounded-lg text-xs font-medium text-[#57534E] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={busyId === 'add-new'}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {busyId === 'add-new' ? 'Ekleniyor...' : 'Kaydet'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Segmented Filter Controls */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Öğrenci ara..."
            aria-label="Öğrenci ara"
            className="w-full pl-10 pr-4 py-2 min-h-[42px] rounded-lg bg-white border border-[#E6E0D5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
          />
        </div>

        <div
          role="tablist"
          aria-label="Katılım durumuna göre filtrele"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1ECE3] overflow-x-auto max-w-full"
        >
          {(
            [
              { key: 'all', label: `Tümü (${counts.total})` },
              { key: 'entered', label: `Giriş Yapan (${counts.entered})` },
              { key: 'zero', label: `Hiç Girmeyen (${counts.zero})` },
              { key: 'attention', label: `Takip/Ayrıldı (${counts.attention})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab.key
                  ? 'bg-white text-[#1C1917] shadow-xs'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading / Empty / List */}
      {loading && students.length === 0 ? (
        <div className="mt-5 py-12 text-center text-sm text-[#6B6359] bg-white border border-[#E6E0D5] rounded-xl">
          Öğrenci listesi yükleniyor...
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="mt-5 py-12 px-4 text-center text-sm text-[#6B6359] bg-white border border-[#E6E0D5] rounded-xl">
          Seçilen filtreye uygun öğrenci bulunamadı.
        </div>
      ) : (
        <div className="mt-5 bg-white border border-[#E6E0D5] rounded-xl overflow-hidden">
          {/* Desktop Table Header */}
          <div className="hidden md:grid md:grid-cols-[40px_minmax(135px,1.1fr)_165px_185px_110px_minmax(120px,1fr)] items-center gap-3 px-5 py-3 bg-[#F8F5EE] border-b border-[#E6E0D5] text-xs font-medium text-[#6B6359]">
            <span className="font-mono text-center">#</span>
            <span>Öğrenci</span>
            <span>Katılım Durumu</span>
            <span className="text-center">Portal Devamı</span>
            <span className="text-center">Görev</span>
            <span className="text-right">{isAdmin ? 'Not ve Yönetim' : 'Öğretmen Notu'}</span>
          </div>

          <ul className="divide-y divide-[#EFEAE0]">
            {filteredStudents.map((student, index) => {
              const isEditing = editingId === student.id;
              const isBusy = busyId === student.id;
              const isConfirmingDelete = confirmDeleteId === student.id;

              return (
                <li
                  key={student.id}
                  className="px-4 sm:px-5 py-4 hover:bg-[#FBF9F5]/80 transition-colors"
                >
                  {isEditing && isAdmin ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editName}
                          maxLength={LIMITS.STUDENT_NAME_MAX}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Öğrenci adı"
                          className="px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                        />
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as StudentStatus)}
                          aria-label="Proje durumu"
                          className="px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                        >
                          <option value="devam">{STATUS_LABELS.devam}</option>
                          <option value="takipte">{STATUS_LABELS.takipte}</option>
                          <option value="ayrildi">{STATUS_LABELS.ayrildi}</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={editNote}
                        maxLength={LIMITS.STUDENT_NOTE_MAX}
                        onChange={(e) => setEditNote(e.target.value)}
                        placeholder="Öğretmen notu..."
                        aria-label="Öğretmen notu"
                        className="w-full px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3.5 py-2 min-h-[38px] text-xs font-medium text-[#57534E] hover:bg-[#F3EFE8] rounded-lg cursor-pointer"
                        >
                          İptal
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveEdit(student)}
                          className="px-4 py-2 min-h-[38px] text-xs font-medium text-white bg-[#1B4965] hover:bg-[#13364B] rounded-lg cursor-pointer"
                        >
                          Kaydet
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:grid md:grid-cols-[40px_minmax(135px,1.1fr)_165px_185px_110px_minmax(120px,1fr)] md:items-center gap-3">
                      {/* Alphabetical Index */}
                      <span className="hidden md:block font-mono text-xs tabular-nums text-[#8C8377] text-center">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      {/* Student Name */}
                      <div className="flex items-center justify-between md:block gap-2">
                        <div className="flex items-baseline gap-2.5 min-w-0">
                          <span className="md:hidden font-mono text-xs tabular-nums text-[#8C8377] shrink-0">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="font-semibold text-[15px] text-[#1C1917] truncate">
                            {student.name}
                          </span>
                        </div>
                        <div className="md:hidden">
                          <AttendanceStatusBadge
                            attendanceCount={student.attendanceCount}
                            status={student.status}
                          />
                        </div>
                      </div>

                      {/* Status Control */}
                      <div>
                        {isAdmin ? (
                          <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F5F1E9] border border-[#E6E0D5]">
                            {(
                              [
                                { key: 'devam', label: 'Devam' },
                                { key: 'takipte', label: 'Takip' },
                                { key: 'ayrildi', label: 'Ayrıldı' },
                              ] as const
                            ).map((opt) => {
                              const active = student.status === opt.key;
                              const activeColor =
                                opt.key === 'devam'
                                  ? 'bg-[#2D5A3D] text-white'
                                  : opt.key === 'takipte'
                                    ? 'bg-[#9A6B26] text-white'
                                    : 'bg-[#9F2B2B] text-white';
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleQuickStatus(student, opt.key)}
                                  className={`px-2.5 py-1.5 min-h-[32px] text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                                    active ? activeColor : 'text-[#57534E] hover:text-[#1C1917]'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="hidden md:block">
                            <AttendanceStatusBadge
                              attendanceCount={student.attendanceCount}
                              status={student.status}
                            />
                          </div>
                        )}
                      </div>

                      {/* Portal Attendance Count & Tasks */}
                      <div className="flex items-center justify-between md:contents gap-4 pt-1 md:pt-0">
                        <div className="flex items-center md:justify-center gap-2">
                          <span className="md:hidden text-xs text-[#6B6359]">Devam:</span>
                          {isAdmin ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isBusy || student.attendanceCount <= 0}
                                onClick={() => handleAdjustCount(student, 'attendanceCount', -1)}
                                aria-label={`${student.name} devamını 1 düşür`}
                                title="Devamı 1 düşür (-1)"
                                className="px-2 h-8 min-w-[34px] rounded-md border border-[#E6E0D5] flex items-center justify-center font-mono text-xs font-semibold text-[#9F2B2B] hover:bg-[#9F2B2B]/8 hover:border-[#9F2B2B]/30 disabled:opacity-35 cursor-pointer transition-colors"
                              >
                                -1
                              </button>
                              <span
                                className={`font-mono text-sm tabular-nums font-semibold w-7 text-center ${
                                  student.attendanceCount > 0
                                    ? 'text-[#2D5A3D]'
                                    : 'text-[#8C8377]'
                                }`}
                              >
                                {student.attendanceCount}
                              </span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleAdjustCount(student, 'attendanceCount', 1)}
                                aria-label={`${student.name} devamını 1 artır`}
                                title="Devamı 1 artır (+1)"
                                className="px-2 h-8 min-w-[34px] rounded-md border border-[#E6E0D5] flex items-center justify-center font-mono text-xs font-semibold text-[#2D5A3D] hover:bg-[#2D5A3D]/8 hover:border-[#2D5A3D]/30 disabled:opacity-35 cursor-pointer transition-colors"
                              >
                                +1
                              </button>
                              <button
                                type="button"
                                disabled={isBusy || student.attendanceCount === 0}
                                onClick={() => handleResetStudentAttendance(student)}
                                aria-label={`${student.name} devamını sıfırla`}
                                title="Devamı sıfırla (0)"
                                className="inline-flex items-center gap-1 px-2 h-8 rounded-md border border-[#E6E0D5] text-[11px] font-medium text-[#57534E] hover:text-[#9F2B2B] hover:bg-[#9F2B2B]/8 hover:border-[#9F2B2B]/30 disabled:opacity-35 cursor-pointer transition-colors whitespace-nowrap"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Sıfırla</span>
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`font-mono text-sm tabular-nums font-semibold ${
                                student.attendanceCount > 0
                                  ? 'text-[#2D5A3D]'
                                  : 'text-[#8C8377]'
                              }`}
                            >
                              {student.attendanceCount} devam
                            </span>
                          )}
                        </div>

                        <div className="flex items-center md:justify-center gap-2">
                          <span className="md:hidden text-xs text-[#6B6359]">Görev:</span>
                          {isAdmin ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy || student.completedTasks <= 0}
                                onClick={() => handleAdjustCount(student, 'completedTasks', -1)}
                                aria-label={`${student.name} görev azalt`}
                                className="w-8 h-8 rounded-md border border-[#E6E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] disabled:opacity-40 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono text-sm tabular-nums font-semibold text-[#1C1917] w-7 text-center">
                                {student.completedTasks}
                              </span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleAdjustCount(student, 'completedTasks', 1)}
                                aria-label={`${student.name} görev artır`}
                                className="w-8 h-8 rounded-md border border-[#E6E0D5] flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] disabled:opacity-40 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono text-sm tabular-nums font-medium text-[#57534E]">
                              {student.completedTasks} görev
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Note + Admin Actions */}
                      <div className="flex items-center justify-between md:justify-end gap-2 pt-1 md:pt-0">
                        <p className="text-xs text-[#6B6359] truncate max-w-[200px] md:text-right">
                          {student.note ? student.note : '—'}
                        </p>

                        {isAdmin && (
                          <div className="flex items-center gap-1 shrink-0">
                            {isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleConfirmDelete(student.id)}
                                  className="px-2.5 py-1.5 rounded-md bg-[#9F2B2B] text-white text-[11px] font-medium hover:bg-[#822121] cursor-pointer"
                                >
                                  Sil
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1.5 rounded-md text-[11px] text-[#57534E] hover:bg-[#F3EFE8] cursor-pointer"
                                >
                                  İptal
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditing(student)}
                                  aria-label={`${student.name} düzenle`}
                                  className="w-9 h-9 rounded-md flex items-center justify-center text-[#57534E] hover:text-[#1B4965] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {!student.isPreviewOnly && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(student.id)}
                                    aria-label={`${student.name} sil`}
                                    className="w-9 h-9 rounded-md flex items-center justify-center text-[#57534E] hover:text-[#9F2B2B] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

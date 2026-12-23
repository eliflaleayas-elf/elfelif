import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Plus,
  RotateCcw,
  Trash2,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { BUILTIN_KUDUS_QUIZ } from '../data/jerusalemData';
import {
  GAME_CATEGORIES,
  GAME_DIFFICULTIES,
  HTTPS_URL_PATTERN,
  LIMITS,
  type GameCategory,
  type GameDifficulty,
  type GameRecord,
} from '../types/portal';

interface GamesHubProps {
  games: GameRecord[];
  isAdmin: boolean;
  onAddGame: (payload: {
    title: string;
    description: string;
    category: GameCategory;
    url: string;
    difficulty: GameDifficulty;
  }) => Promise<void>;
  onDeleteGame: (gameId: string) => Promise<void>;
}

export function GamesHub({
  games,
  isAdmin,
  onAddGame,
  onDeleteGame,
}: GamesHubProps) {
  // Teacher Add Game State
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GameCategory>('Bilgi Yarışması');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('Orta');
  const [url, setUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Built-in Playable Kudüs Quiz State
  const [quizOpen, setQuizOpen] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = BUILTIN_KUDUS_QUIZ[questionIndex];

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentQuestion.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (questionIndex + 1 < BUILTIN_KUDUS_QUIZ.length) {
      setQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  };

  const handleResetQuiz = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  const handleSubmitGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();
    const trimmedDesc = description.trim();

    if (!trimmedTitle) {
      setFormError('Lütfen oyun başlığını girin.');
      return;
    }
    if (trimmedUrl && !HTTPS_URL_PATTERN.test(trimmedUrl)) {
      setFormError('Bağlantı adresi güvenli https:// ile başlamalıdır (ör. https://wordwall.net/...).');
      return;
    }

    setSubmitting(true);
    try {
      await onAddGame({
        title: trimmedTitle.slice(0, LIMITS.GAME_TITLE_MAX),
        description: trimmedDesc.slice(0, LIMITS.GAME_DESC_MAX),
        category,
        difficulty,
        url: trimmedUrl.slice(0, LIMITS.GAME_URL_MAX),
      });
      setTitle('');
      setDescription('');
      setUrl('');
      setCategory('Bilgi Yarışması');
      setDifficulty('Orta');
      setShowAddForm(false);
    } catch {
      setFormError('Oyun eklenirken bir sorun oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    await onDeleteGame(id);
    setConfirmDeleteId(null);
  };

  return (
    <section id="oyunlar" aria-labelledby="games-heading" className="scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E6E0D5]">
        <div>
          <p className="text-xs font-medium text-[#6B6359] mb-1">
            Eğitsel Etkinlikler · Etkileşimli Öğrenme
          </p>
          <h2
            id="games-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] tracking-tight"
          >
            Kudüs Oyunları ve Etkinlik Alanı
          </h2>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showAddForm ? 'Kapat' : 'Oyun Ekle'}</span>
          </button>
        )}
      </div>

      {/* Teacher Add Game Form */}
      {isAdmin && showAddForm && (
        <form
          onSubmit={handleSubmitGame}
          className="mt-5 p-5 rounded-xl bg-white border border-[#E6E0D5] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg font-semibold text-[#1C1917]">
              Yeni Oyun veya Etkinlik Ekle
            </h3>
            <span className="text-xs text-[#6B6359]">Wordwall, Kahoot, LearningApps vb.</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="game-title" className="block text-xs font-medium text-[#44403C] mb-1.5">
                Oyun Başlığı
              </label>
              <input
                id="game-title"
                type="text"
                required
                maxLength={LIMITS.GAME_TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Kudüs Kapıları Eşleştirme"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
              />
            </div>

            <div>
              <label htmlFor="game-category" className="block text-xs font-medium text-[#44403C] mb-1.5">
                Kategori
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
              >
                {GAME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="game-difficulty" className="block text-xs font-medium text-[#44403C] mb-1.5">
                Zorluk Seviyesi
              </label>
              <select
                id="game-difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as GameDifficulty)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
              >
                {GAME_DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="game-url" className="block text-xs font-medium text-[#44403C] mb-1.5">
              Oyun Bağlantısı (HTTPS — İsteğe Bağlı)
            </label>
            <input
              id="game-url"
              type="url"
              maxLength={LIMITS.GAME_URL_MAX}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://wordwall.net/tr/resource/..."
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
            />
          </div>

          <div>
            <label htmlFor="game-desc" className="block text-xs font-medium text-[#44403C] mb-1.5">
              Kısa Açıklama veya Yönerge
            </label>
            <textarea
              id="game-desc"
              rows={2}
              maxLength={LIMITS.GAME_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Öğrencilerin bu oyunda ne yapacağını kısaca yazın..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] placeholder:text-[#9C9488] focus:outline-none focus:border-[#1B4965]"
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
              disabled={submitting}
              className="px-5 py-2 min-h-[40px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Kaydediliyor...' : 'Oyunu Yayınla'}
            </button>
          </div>
        </form>
      )}

      {/* Featured Built-in Playable Kudüs Knowledge Game */}
      <div className="mt-5 bg-white border border-[#E6E0D5] rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#6B6359]">
              <span className="text-[#1B4965] font-medium">Yerleşik Etkileşimli Oyun</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{BUILTIN_KUDUS_QUIZ.length} soru</span>
              <span aria-hidden="true">·</span>
              <span>Telefon ve Bilgisayar Uyumlu</span>
            </div>
            <h3 className="font-editorial text-xl font-semibold text-[#1C1917]">
              Kudüs Hafıza ve Kavram Yarışması
            </h3>
            <p className="text-sm text-[#57534E] max-w-2xl leading-relaxed">
              Mescid-i Aksa, Osmanlı mirası, Kudüs şairleri ve temel kavramlar üzerine anında oynayabileceğiniz çoktan seçmeli bilgi oyunu.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!quizOpen) handleResetQuiz();
              setQuizOpen((prev) => !prev);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#1B4965] text-white text-xs font-semibold hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Gamepad2 className="w-4 h-4" />
            <span>{quizOpen ? 'Oyunu Gizle' : 'Hemen Oyna'}</span>
          </button>
        </div>

        {quizOpen && (
          <div className="mt-6 pt-6 border-t border-[#EFEAE0]">
            {finished ? (
              <div className="py-4 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#F3EFE8] flex items-center justify-center text-[#9A6B26]">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-editorial text-2xl font-semibold text-[#1C1917]">
                    Tebrikler!
                  </p>
                  <p className="mt-1 text-sm text-[#57534E] font-mono tabular-nums">
                    {BUILTIN_KUDUS_QUIZ.length} sorudan {score} doğru yanıt verdiniz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Tekrar Oyna</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#6B6359] font-mono tabular-nums">
                  <span>
                    Soru {questionIndex + 1} / {BUILTIN_KUDUS_QUIZ.length}
                  </span>
                  <span>Doğru: {score}</span>
                </div>

                <p className="font-editorial text-lg font-medium text-[#1C1917] leading-snug">
                  {currentQuestion.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQuestion.options.map((option, idx) => {
                    const answered = selectedOption !== null;
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const isSelected = idx === selectedOption;

                    let optionStyle =
                      'border-[#E6E0D5] bg-[#FBF9F5] text-[#1C1917] hover:border-[#1B4965] hover:bg-[#F3EFE8]';
                    if (answered) {
                      if (isCorrect) {
                        optionStyle = 'border-[#2D5A3D] bg-[#2D5A3D]/8 text-[#1C1917]';
                      } else if (isSelected) {
                        optionStyle = 'border-[#9F2B2B] bg-[#9F2B2B]/8 text-[#1C1917]';
                      } else {
                        optionStyle = 'border-[#EFEAE0] bg-[#FBF9F5]/60 text-[#8C8377]';
                      }
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectOption(idx)}
                        className={`flex items-center justify-between gap-3 text-left px-4 py-3 min-h-[48px] rounded-lg border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${optionStyle}`}
                      >
                        <span>{option}</span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#2D5A3D] shrink-0" />
                        )}
                        {answered && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-[#9F2B2B] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EFEAE0]">
                    <p className="text-xs text-[#44403C] leading-relaxed max-w-xl">
                      <span className="font-semibold text-[#1C1917]">Bilgi Notu: </span>
                      {currentQuestion.explanation}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {questionIndex + 1 < BUILTIN_KUDUS_QUIZ.length
                          ? 'Sonraki Soru'
                          : 'Sonucu Gör'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Teacher-Published Games List */}
      <div className="mt-5">
        {games.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F8F5EE] border border-[#E6E0D5] text-center">
            <p className="text-sm text-[#57534E]">
              {isAdmin
                ? 'Henüz harici oyun eklenmedi. Yukarıdaki "Oyun Ekle" butonuyla Wordwall, Kahoot veya özel etkinlik bağlantıları ekleyebilirsiniz.'
                : 'Elif Ayas öğretmen yeni oyun ve etkinlik eklediğinde burada canlı olarak görüntülenecektir.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {games.map((game) => {
              const isConfirming = confirmDeleteId === game.id;
              return (
                <article
                  key={game.id}
                  className="bg-white border border-[#E6E0D5] rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B6359] mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[#1B4965] font-medium truncate">
                          {game.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{game.difficulty}</span>
                      </div>

                      {isAdmin && (
                        <div className="shrink-0">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDelete(game.id)}
                                className="px-2.5 py-1 rounded bg-[#9F2B2B] text-white text-[11px] font-medium cursor-pointer"
                              >
                                Sil
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded text-[11px] text-[#57534E] hover:bg-[#F3EFE8] cursor-pointer"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(game.id)}
                              aria-label={`${game.title} oyununu sil`}
                              className="w-8 h-8 rounded-md flex items-center justify-center text-[#78716C] hover:text-[#9F2B2B] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <h3 className="font-editorial text-lg font-semibold text-[#1C1917] leading-snug">
                      {game.title}
                    </h3>

                    {game.description && (
                      <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                        {game.description}
                      </p>
                    )}
                  </div>

                  {game.url ? (
                    <a
                      href={game.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#1B4965] text-[#1B4965] text-xs font-semibold hover:bg-[#1B4965] hover:text-white transition-colors self-start"
                    >
                      <span>Oyunu Aç</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <p className="text-xs text-[#78716C]">Sınıf içi etkinlik yönergesi</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

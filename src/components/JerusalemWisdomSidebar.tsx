import { useMemo, useState } from 'react';
import { BookOpen, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { CURATED_WISDOM_LIBRARY, JERUSALEM_IMAGES } from '../data/jerusalemData';
import {
  LIMITS,
  WISDOM_TYPE_LABELS,
  type WisdomRecord,
  type WisdomType,
} from '../types/portal';

interface JerusalemWisdomSidebarProps {
  customItems: WisdomRecord[];
  isAdmin: boolean;
  onAddWisdom: (payload: {
    type: WisdomType;
    title: string;
    content: string;
    source: string;
  }) => Promise<void>;
  onDeleteWisdom: (itemId: string) => Promise<void>;
}

function getFreshRotationSeed(): number {
  const rand = Math.floor(Math.random() * 10000);
  try {
    const prev = Number(window.sessionStorage.getItem('kudus_wisdom_seed') || '0');
    const next = prev + 1 + (rand % 7);
    window.sessionStorage.setItem('kudus_wisdom_seed', String(next));
    return next;
  } catch {
    return rand;
  }
}

export function JerusalemWisdomSidebar({
  customItems,
  isAdmin,
  onAddWisdom,
  onDeleteWisdom,
}: JerusalemWisdomSidebarProps) {
  // Fresh seed computed on every page mount / reload so content rotates automatically on refresh
  const [seed, setSeed] = useState<number>(() => getFreshRotationSeed());
  const [showAddForm, setShowAddForm] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archiveTab, setArchiveTab] = useState<'all' | WisdomType>('all');

  const [newType, setNewType] = useState<WisdomType>('soz');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newSource, setNewSource] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const combinedLibrary = useMemo(() => {
    const markedCustom = customItems.map((item) => ({ ...item, isCustom: true }));
    return [...markedCustom, ...CURATED_WISDOM_LIBRARY];
  }, [customItems]);

  const byType = useMemo(() => {
    const groups: Record<WisdomType, WisdomRecord[]> = {
      soz: [],
      siir: [],
      kavram: [],
      not: [],
    };
    for (const item of combinedLibrary) {
      groups[item.type].push(item);
    }
    return groups;
  }, [combinedLibrary]);

  const pick = (type: WisdomType, offset: number): WisdomRecord => {
    const list = byType[type];
    return list[(seed + offset) % list.length];
  };

  const featuredQuote = pick('soz', 0);
  const featuredPoem = pick('siir', 2);
  const featuredConcept = pick('kavram', 3);
  const featuredNote = pick('not', 5);
  const sidebarPhoto =
    seed % 2 === 0
      ? {
          src: JERUSALEM_IMAGES.oliveArchway,
          caption: 'Eski Kudüs taş kemerleri ve kadim zeytin ağacı',
        }
      : {
          src: JERUSALEM_IMAGES.tileworkDetail,
          caption: 'Kudüs çini sanatı ve tarihi kemer detayı',
        };

  const handleRotateNow = () => {
    setSeed((prev) => prev + 1);
  };

  const handleCreateWisdom = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const trimmedTitle = newTitle.trim();
    const trimmedContent = newContent.trim();
    if (!trimmedTitle || !trimmedContent) {
      setFormError('Başlık ve içerik alanları zorunludur.');
      return;
    }
    setSubmitting(true);
    try {
      await onAddWisdom({
        type: newType,
        title: trimmedTitle.slice(0, LIMITS.WISDOM_TITLE_MAX),
        content: trimmedContent.slice(0, LIMITS.WISDOM_CONTENT_MAX),
        source: newSource.trim().slice(0, LIMITS.WISDOM_SOURCE_MAX) || 'Elif Ayas Notu',
      });
      setNewTitle('');
      setNewContent('');
      setNewSource('');
      setShowAddForm(false);
    } catch {
      setFormError('İçerik kaydedilirken bir sorun oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredArchive = useMemo(() => {
    if (archiveTab === 'all') return combinedLibrary;
    return byType[archiveTab];
  }, [archiveTab, combinedLibrary, byType]);

  return (
    <aside
      id="kudus-kosesi"
      aria-label="Kudüs Köşesi — Sözler, Şiirler, Kavramlar ve Notlar"
      className="scroll-mt-24 space-y-6"
    >
      {/* Sidebar Header */}
      <div className="bg-white border border-[#E6E0D5] rounded-xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#EFEAE0]">
          <div>
            <p className="text-xs font-medium text-[#9A6B26] mb-1">
              Her Yenilemede Değişen Seçki
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[#1C1917] leading-tight">
              Kudüs Köşesi
            </h2>
          </div>

          <button
            type="button"
            onClick={handleRotateNow}
            title="Yeni söz, şiir, kavram ve not getir"
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-[#E6E0D5] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#1B4965]" />
            <span>Yenile</span>
          </button>
        </div>

        {/* Teacher-Only Add Wisdom Control */}
        {isAdmin && (
          <div className="pt-4">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#1B4965] text-white text-xs font-medium hover:bg-[#13364B] transition-colors cursor-pointer"
            >
              {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showAddForm ? 'Formu Kapat' : 'Söz / Şiir / Kavram / Not Ekle'}</span>
            </button>

            {showAddForm && (
              <form onSubmit={handleCreateWisdom} className="mt-4 pt-4 border-t border-[#EFEAE0] space-y-3">
                <div>
                  <label htmlFor="wisdom-type" className="block text-xs font-medium text-[#44403C] mb-1">
                    Tür
                  </label>
                  <select
                    id="wisdom-type"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as WisdomType)}
                    className="w-full px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                  >
                    <option value="soz">Kudüs Sözü</option>
                    <option value="siir">Kudüs Şiiri</option>
                    <option value="kavram">Kudüs Kavramı</option>
                    <option value="not">Kudüs Notu</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="wisdom-title" className="block text-xs font-medium text-[#44403C] mb-1">
                    Başlık / Kavram Adı
                  </label>
                  <input
                    id="wisdom-title"
                    type="text"
                    required
                    maxLength={LIMITS.WISDOM_TITLE_MAX}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Örn. Rahmet Kapısı"
                    className="w-full px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                  />
                </div>

                <div>
                  <label htmlFor="wisdom-content" className="block text-xs font-medium text-[#44403C] mb-1">
                    Metin / Mısralar / Açıklama
                  </label>
                  <textarea
                    id="wisdom-content"
                    rows={3}
                    required
                    maxLength={LIMITS.WISDOM_CONTENT_MAX}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Sözü, şiir kıtasını veya kavram açıklamasını yazın..."
                    className="w-full px-3 py-2 rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                  />
                </div>

                <div>
                  <label htmlFor="wisdom-source" className="block text-xs font-medium text-[#44403C] mb-1">
                    Şair / Yazar / Kaynak
                  </label>
                  <input
                    id="wisdom-source"
                    type="text"
                    maxLength={LIMITS.WISDOM_SOURCE_MAX}
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value)}
                    placeholder="Örn. Nuri Pakdil"
                    className="w-full px-3 py-2 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
                  />
                </div>

                {formError && <p className="text-xs text-[#9F2B2B] font-medium">{formError}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 min-h-[42px] rounded-lg bg-[#2D5A3D] text-white text-xs font-semibold hover:bg-[#234730] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Kaydediliyor...' : 'Köşeye Ekle'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* 1. Rotating Quote */}
        <article className="py-5 border-b border-[#EFEAE0]">
          <p className="text-xs font-medium text-[#1B4965] mb-2">
            01 · {WISDOM_TYPE_LABELS.soz}
          </p>
          <blockquote className="font-editorial italic text-lg text-[#1C1917] leading-relaxed">
            “{featuredQuote.content}”
          </blockquote>
          <p className="mt-2.5 text-xs text-[#6B6359]">— {featuredQuote.source}</p>
        </article>

        {/* 2. Rotating Poem */}
        <article className="py-5 border-b border-[#EFEAE0]">
          <p className="text-xs font-medium text-[#9A6B26] mb-1.5">
            02 · {WISDOM_TYPE_LABELS.siir}
          </p>
          <h3 className="font-editorial text-base font-semibold text-[#1C1917] mb-2">
            {featuredPoem.title}
          </h3>
          <p className="font-editorial text-[15px] text-[#292524] leading-7 whitespace-pre-line">
            {featuredPoem.content}
          </p>
          <p className="mt-2.5 text-xs text-[#6B6359]">— {featuredPoem.source}</p>
        </article>

        {/* 3. Rotating Concept */}
        <article className="py-5 border-b border-[#EFEAE0]">
          <p className="text-xs font-medium text-[#2D5A3D] mb-1.5">
            03 · {WISDOM_TYPE_LABELS.kavram}
          </p>
          <h3 className="font-editorial text-lg font-semibold text-[#1C1917] mb-1.5">
            {featuredConcept.title}
          </h3>
          <p className="text-sm text-[#44403C] leading-relaxed">
            {featuredConcept.content}
          </p>
          <p className="mt-2 text-xs text-[#78716C]">{featuredConcept.source}</p>
        </article>

        {/* 4. Rotating Historical Note */}
        <article className="py-5 border-b border-[#EFEAE0]">
          <p className="text-xs font-medium text-[#1B4965] mb-1.5">
            04 · {WISDOM_TYPE_LABELS.not}
          </p>
          <h3 className="font-editorial text-base font-semibold text-[#1C1917] mb-1.5">
            {featuredNote.title}
          </h3>
          <p className="text-sm text-[#44403C] leading-relaxed">
            {featuredNote.content}
          </p>
          <p className="mt-2 text-xs text-[#78716C]">{featuredNote.source}</p>
        </article>

        {/* Archival Companion Visual */}
        <figure className="pt-5">
          <div className="overflow-hidden rounded-lg bg-[#F3EFE8] aspect-[4/3]">
            <img
              src={sidebarPhoto.src}
              alt={sidebarPhoto.caption}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <figcaption className="mt-2 font-editorial italic text-xs text-[#6B6359]">
            {sidebarPhoto.caption}
          </figcaption>
        </figure>

        {/* Open Full Archive Button */}
        <div className="mt-5 pt-4 border-t border-[#EFEAE0]">
          <button
            type="button"
            onClick={() => setShowArchiveModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-xs font-medium text-[#1C1917] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1B4965]" />
            <span>Tüm Kudüs Arşivini İncele ({combinedLibrary.length})</span>
          </button>
        </div>
      </div>

      {/* Full Archive Drawer / Modal */}
      {showArchiveModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-modal-title"
          onClick={() => setShowArchiveModal(false)}
        >
          <div
            className="bg-[#FBF9F5] border border-[#E6E0D5] rounded-xl max-w-2xl w-full max-h-[85dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-[#E6E0D5] flex items-center justify-between gap-4">
              <div>
                <h3
                  id="archive-modal-title"
                  className="font-editorial text-xl font-semibold text-[#1C1917]"
                >
                  Kudüs Sözlük, Şiir ve Not Arşivi
                </h3>
                <p className="text-xs text-[#6B6359]">
                  Toplam {combinedLibrary.length} kayıt
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                aria-label="Arşivi kapat"
                className="w-10 h-10 rounded-lg flex items-center justify-center text-[#57534E] hover:bg-[#F3EFE8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 bg-white border-b border-[#EFEAE0] flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { key: 'all', label: 'Tümü' },
                  { key: 'soz', label: 'Sözler' },
                  { key: 'siir', label: 'Şiirler' },
                  { key: 'kavram', label: 'Kavramlar' },
                  { key: 'not', label: 'Notlar' },
                ] as const
              ).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setArchiveTab(t.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    archiveTab === t.key
                      ? 'bg-[#1B4965] text-white'
                      : 'text-[#57534E] hover:bg-[#F3EFE8]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {filteredArchive.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-[#E6E0D5] rounded-lg p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B6359]">
                    <span className="font-medium text-[#1B4965]">
                      {WISDOM_TYPE_LABELS[item.type]}
                      {item.isCustom ? ' · Öğretmen Ekledi' : ''}
                    </span>

                    {isAdmin && item.isCustom && (
                      confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteWisdom(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded bg-[#9F2B2B] text-white text-[11px] font-medium cursor-pointer"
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
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`${item.title} kaydını sil`}
                          className="w-8 h-8 rounded flex items-center justify-center text-[#78716C] hover:text-[#9F2B2B] hover:bg-[#F3EFE8] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>

                  <h4 className="font-editorial text-base font-semibold text-[#1C1917]">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[#44403C] leading-relaxed whitespace-pre-line">
                    {item.content}
                  </p>
                  <p className="text-xs text-[#78716C] pt-1">— {item.source}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

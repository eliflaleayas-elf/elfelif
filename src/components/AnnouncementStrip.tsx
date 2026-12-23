import { useState } from 'react';
import { Megaphone, Plus, Trash2, X } from 'lucide-react';
import { LIMITS, type AnnouncementRecord } from '../types/portal';

interface AnnouncementStripProps {
  announcements: AnnouncementRecord[];
  isAdmin: boolean;
  onAddAnnouncement: (payload: { title: string; body: string; pinned: boolean }) => Promise<void>;
  onDeleteAnnouncement: (id: string) => Promise<void>;
}

export function AnnouncementStrip({
  announcements,
  isAdmin,
  onAddAnnouncement,
  onDeleteAnnouncement,
}: AnnouncementStripProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isAdmin && announcements.length === 0) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (!trimmedTitle || !trimmedBody) return;
    setSubmitting(true);
    try {
      await onAddAnnouncement({
        title: trimmedTitle.slice(0, LIMITS.ANNOUNCEMENT_TITLE_MAX),
        body: trimmedBody.slice(0, LIMITS.ANNOUNCEMENT_BODY_MAX),
        pinned: true,
      });
      setTitle('');
      setBody('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-label="Öğretmen Duyuruları" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6B6359]">
          <Megaphone className="w-3.5 h-3.5 text-[#9A6B26]" aria-hidden="true" />
          <span>Öğretmen Duyuruları</span>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4965] hover:underline whitespace-nowrap cursor-pointer"
          >
            {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showForm ? 'Kapat' : 'Duyuru Ekle'}</span>
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-white border border-[#E6E0D5] space-y-3"
        >
          <input
            type="text"
            required
            maxLength={LIMITS.ANNOUNCEMENT_TITLE_MAX}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Duyuru başlığı (Örn. Bu haftaki Kudüs buluşması)"
            className="w-full px-3.5 py-2.5 min-h-[42px] rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
          />
          <textarea
            rows={2}
            required
            maxLength={LIMITS.ANNOUNCEMENT_BODY_MAX}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Öğrencilere ve velilere iletmek istediğiniz mesajı yazın..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDD5C7] bg-[#FBF9F5] text-sm text-[#1C1917] focus:outline-none focus:border-[#1B4965]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3.5 py-2 text-xs font-medium text-[#57534E] hover:bg-[#F3EFE8] rounded-lg cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1B4965] hover:bg-[#13364B] rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Yayınlanıyor...' : 'Duyuruyu Yayınla'}
            </button>
          </div>
        </form>
      )}

      {announcements.length > 0 && (
        <div className="space-y-2.5">
          {announcements.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E6E0D5] rounded-xl px-4 sm:px-5 py-3.5 flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <h3 className="font-editorial text-base font-semibold text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#44403C] leading-relaxed whitespace-pre-line">
                  {item.body}
                </p>
              </div>

              {isAdmin && (
                <div className="shrink-0">
                  {confirmDeleteId === item.id ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteAnnouncement(item.id);
                          setConfirmDeleteId(null);
                        }}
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
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`${item.title} duyurusunu sil`}
                      className="w-8 h-8 rounded flex items-center justify-center text-[#78716C] hover:text-[#9F2B2B] hover:bg-[#F3EFE8] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

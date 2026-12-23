import { useEffect, useState } from 'react';
import { Calendar, Check, Clock, Share2 } from 'lucide-react';

interface LiveClockBarProps {
  totalStudents: number;
  continuingCount: number;
  gamesCount: number;
}

export function LiveClockBar({
  totalStudents,
  continuingCount,
  gamesCount,
}: LiveClockBarProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const formattedDate = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  const handleShareLink = async () => {
    const shareUrl = window.location.href;
    const shareTitle = "Kudüs Ben'im — Elif Ayas Proje ve Kültür Portalı";

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: "Elif Ayas öğretmen rehberliğinde Kudüs Ben'im projesi portalını inceleyin.",
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if user dismissed native share sheet
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Safe fallback when clipboard API is unavailable in restricted WebViews
      setCopied(false);
    }
  };

  return (
    <div className="border-b border-[#E6E0D5] bg-[#F5F1E9]/70">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#57534E]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="inline-flex items-center gap-1.5 text-[#1C1917] font-medium">
            <Calendar className="w-3.5 h-3.5 text-[#1B4965] shrink-0" aria-hidden="true" />
            <span className="capitalize">{formattedDate}</span>
          </div>
          <span className="text-[#C7BEB0] hidden sm:inline" aria-hidden="true">·</span>
          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[#1B4965] font-semibold">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <time dateTime={now.toISOString()}>{formattedTime}</time>
          </div>
        </div>

        <div className="flex items-center gap-x-4 gap-y-1">
          <div className="hidden md:flex items-center gap-2 text-[#57534E] font-mono tabular-nums">
            <span>{totalStudents} öğrenci</span>
            <span className="text-[#C7BEB0]" aria-hidden="true">·</span>
            <span className="text-[#2D5A3D] font-medium">{continuingCount} giriş yaptı</span>
            <span className="text-[#C7BEB0]" aria-hidden="true">·</span>
            <span>{gamesCount + 1} oyun</span>
          </div>

          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#1B4965] hover:bg-[#1B4965]/8 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2D5A3D]" />
                <span className="text-[#2D5A3D]">Bağlantı Kopyalandı</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Paylaş</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

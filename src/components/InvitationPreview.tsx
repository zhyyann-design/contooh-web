import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink, MessageCircle, X } from 'lucide-react';
import { InvitationItem } from '../data/studioData';
import {
  buildInvitationWhatsAppMessage,
  createWhatsAppLink,
} from '../utils/whatsapp';

interface InvitationPreviewProps {
  invitation: InvitationItem | null;
  onClose: () => void;
}

export function InvitationPreview({
  invitation,
  onClose,
}: InvitationPreviewProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [demoNoticeVisible, setDemoNoticeVisible] = useState(false);

  useEffect(() => {
    setDemoNoticeVisible(false);
    if (!invitation) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [invitation, onClose]);

  if (!invitation) return null;

  const whatsapp = createWhatsAppLink(
    buildInvitationWhatsAppMessage(invitation.name),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invitation-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-[#1B1917]/65"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-[940px] max-h-[90svh] overflow-y-auto bg-[#FBF9F2] text-[#1B1917] rounded-[24px] border border-[#1B1917]/10 shadow-[0_28px_80px_rgba(0,0,0,0.28)]">
        {/* Close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau undangan"
          className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FBF9F2]/95 border border-[#1B1917]/12 text-[#1B1917] hover:bg-[#1B1917] hover:text-[#FBF9F2] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Portrait Invitation Preview Column */}
          <div className="md:col-span-5 bg-[#EFE9DD] p-6 sm:p-8 flex items-center justify-center">
            <div className="w-full max-w-[280px] aspect-[3/4.35] rounded-[18px] overflow-hidden border border-[#1B1917]/10 shadow-[0_14px_34px_rgba(27,25,23,0.12)]">
              {invitation.image ? (
                <img
                  src={invitation.image}
                  alt={invitation.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex flex-col justify-between p-6 text-center"
                  style={{
                    backgroundColor: invitation.paletteSwatches[0],
                    color:
                      invitation.paletteSwatches[0] === '#2C4359'
                        ? '#FBF9F2'
                        : '#1B1917',
                  }}
                >
                  <span className="text-[10px] tracking-[0.2em] uppercase opacity-70">
                    SENORUPA DIGITAL
                  </span>
                  <div className="my-auto border-y border-current/20 py-6">
                    <p className="text-[10px] tracking-[0.22em] uppercase opacity-70 mb-2">
                      {invitation.categoryLabel}
                    </p>
                    <p className="font-serif text-3xl leading-tight">
                      {invitation.name}
                    </p>
                  </div>
                  <span className="text-[11px] opacity-75">
                    Pratinjau Tipografi
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Details & Actions Column */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-[#6E675F]">
                {invitation.categoryLabel} · {invitation.slotCode}
              </p>

              <h2
                id="invitation-preview-title"
                className="mt-3 font-serif text-3xl sm:text-4xl font-normal text-[#1B1917] leading-tight"
              >
                {invitation.name}
              </h2>

              <p className="mt-4 text-[15px] leading-[1.7] text-[#4C4741]">
                {invitation.shortDescription}
              </p>

              {/* Color Harmony Swatches */}
              <div className="mt-6 pt-6 border-t border-[#1B1917]/10 flex items-center justify-between gap-4">
                <span className="text-xs tracking-[0.12em] uppercase text-[#6E675F]">
                  Nuansa Palet
                </span>
                <div className="flex items-center gap-2.5">
                  {invitation.paletteSwatches.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="w-5 h-5 rounded-full border border-[#1B1917]/15"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Transparent placeholder disclosure */}
              <div className="mt-5 p-4 rounded-xl bg-[#F2EDE2] border border-[#1B1917]/8">
                <p className="text-[13px] leading-[1.6] text-[#4C4741]">
                  {invitation.editorialNote} Hubungi kami melalui WhatsApp untuk mendapatkan referensi katalog terbaru dan diskusi penyesuaian konsep acara Anda.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#1B1917]/10 flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                {whatsapp.configured && whatsapp.href ? (
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#1B1917] text-[#FBF9F2] text-sm font-medium whitespace-nowrap hover:bg-[#35302B] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Pesan via WhatsApp</span>
                  </a>
                ) : (
                  <span className="flex-1 inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-[#E6DEC9] text-[#5E5850] text-sm">
                    Kontak WhatsApp belum dikonfigurasi
                  </span>
                )}

                {invitation.demoUrl ? (
                  <a
                    href={invitation.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#1B1917]/20 text-[#1B1917] text-sm font-medium whitespace-nowrap hover:bg-[#1B1917]/5 transition-colors"
                  >
                    <span>Buka Demo</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDemoNoticeVisible(true)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#1B1917]/20 text-[#1B1917] text-sm font-medium whitespace-nowrap hover:bg-[#1B1917]/5 transition-colors"
                  >
                    <span>Buka Pratinjau Demo</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {demoNoticeVisible && !invitation.demoUrl && (
                <p
                  role="status"
                  className="text-xs text-[#6E675F] leading-relaxed px-1"
                >
                  Tautan demo interaktif untuk <strong>{invitation.name}</strong> sedang dalam tahap kurasi akhir. Silakan klik “Pesan via WhatsApp” agar tim kami mengirimkan tautan pratinjau langsung.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

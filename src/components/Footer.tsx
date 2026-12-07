import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BUSINESS_CONFIG } from '../config/business';
import { NAVIGATION_ITEMS } from '../data/studioData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  reducedMotion: boolean;
}

export function Footer({ onNavigateSection, reducedMotion }: FooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const whatsapp = createWhatsAppLink();

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-monumental-logo',
        { yPercent: -14, scale: 0.94, opacity: 0.82 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.65,
          },
        },
      );
    }, footer);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <footer
      ref={footerRef}
      aria-label="Footer SENORUPA DIGITAL"
      className="relative -mt-8 pt-16 sm:pt-20 pb-8 sm:pb-12 bg-[#E7D36C] text-[#1B1917] overflow-hidden"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12">
        {/* Top Editorial Meta Row (matching InCosmos 00:29–00:30) */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-10 sm:pb-14 border-b border-[#1B1917]/15">
          <p className="text-[13px] sm:text-[14px] text-[#1B1917]/80">
            {BUSINESS_CONFIG.studioTaglineId}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] font-medium text-[#1B1917]/85">
            {NAVIGATION_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateSection(item.id);
                }}
                className="hover:text-[#1B1917] underline-offset-4 hover:underline whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}

            {whatsapp.configured && whatsapp.href && (
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#1B1917] underline-offset-4 hover:underline whitespace-nowrap"
              >
                WhatsApp
              </a>
            )}

            {BUSINESS_CONFIG.socialLinks.map((social) =>
              social.url ? (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1B1917] underline-offset-4 hover:underline whitespace-nowrap"
                >
                  {social.label}
                </a>
              ) : (
                <span
                  key={social.id}
                  title={`${social.label} — ${social.handlePlaceholder}`}
                  className="text-[#1B1917]/50 whitespace-nowrap"
                >
                  {social.label} ({social.handlePlaceholder})
                </span>
              ),
            )}
          </div>
        </div>

        {/* Monumental Oversized Brand Identity Centerpiece */}
        <div className="footer-monumental-logo py-10 sm:py-16 lg:py-20 flex justify-center">
          <BrandLogo tone="dark" size="monumental" />
        </div>

        {/* Bottom Copyright & Back-to-Top Row */}
        <div className="pt-6 border-t border-[#1B1917]/15 flex flex-col sm:flex-row items-center justify-between gap-4 pr-0 sm:pr-40 pb-12 sm:pb-0 text-xs text-[#1B1917]/80">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <span>
              © {BUSINESS_CONFIG.copyrightYear} {BUSINESS_CONFIG.brandName}. Seluruh hak cipta dilindungi.
            </span>
            {whatsapp.configured && whatsapp.formattedDisplayNumber && (
              <span className="tabular-nums">
                · WhatsApp {whatsapp.formattedDisplayNumber}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('hero')}
            aria-label="Kembali ke bagian atas halaman"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#1B1917] hover:bg-[#1B1917]/10 transition-colors py-2 px-4 rounded-full border border-[#1B1917]/25 whitespace-nowrap shrink-0"
          >
            <span>Kembali ke Atas</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

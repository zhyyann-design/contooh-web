import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAVIGATION_ITEMS } from '../data/studioData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface NavigationProps {
  onNavigateSection: (sectionId: string) => void;
}

export function Navigation({ onNavigateSection }: NavigationProps) {
  const [overLight, setOverLight] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const whatsapp = createWhatsAppLink();

  useEffect(() => {
    const handleScroll = () => {
      const heroThreshold = Math.max(window.innerHeight * 0.72, 420);
      setOverLight(window.scrollY > heroThreshold);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
          overLight
            ? 'bg-[#FBF9F2]/95 border-b border-[#1B1917]/10 text-[#1B1917]'
            : 'bg-transparent border-b border-transparent text-[#FBF9F2]'
        }`}
      >
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-12 h-16 sm:h-[74px] flex items-center justify-between gap-8">
          {/* Zone 1: Official Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('hero');
            }}
            aria-label="SENORUPA DIGITAL — Kembali ke atas"
            className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:rounded"
          >
            <BrandLogo tone={overLight ? 'dark' : 'light'} size="nav" />
          </a>

          {/* Zone 2: Minimal Editorial Links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-8 text-[14px] tracking-[0.02em]"
          >
            {NAVIGATION_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-opacity duration-200 hover:opacity-100 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-full after:origin-left after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 ${
                  overLight
                    ? 'text-[#1B1917]/80 hover:text-[#1B1917] after:bg-[#1B1917]'
                    : 'text-[#FBF9F2]/90 hover:text-white after:bg-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            {whatsapp.configured && whatsapp.href ? (
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden md:inline-flex items-center justify-center px-5 py-2 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 rounded-full transition-colors duration-200 ${
                  overLight
                    ? 'bg-[#1B1917] text-[#FBF9F2] hover:bg-[#35302B]'
                    : 'bg-[#FBF9F2]/95 text-[#1B1917] hover:bg-white'
                }`}
              >
                Diskusikan
              </a>
            ) : (
              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className={`hidden md:inline-flex items-center justify-center px-5 py-2 text-[13px] font-medium tracking-[0.02em] whitespace-nowrap shrink-0 rounded-full transition-colors duration-200 ${
                  overLight
                    ? 'bg-[#1B1917] text-[#FBF9F2] hover:bg-[#35302B]'
                    : 'bg-[#FBF9F2]/95 text-[#1B1917] hover:bg-white'
                }`}
              >
                Hubungi Kami
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-editorial-menu"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors ${
                overLight
                  ? 'text-[#1B1917] hover:bg-[#1B1917]/5'
                  : 'text-[#FBF9F2] hover:bg-white/15'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Menu */}
      <div
        id="mobile-editorial-menu"
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 md:hidden bg-[#FBF9F2] text-[#1B1917] flex flex-col justify-between px-6 py-6 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          mobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between">
          <BrandLogo tone="dark" size="nav" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Tutup menu navigasi"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-[#1B1917] hover:bg-[#1B1917]/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Navigasi seluler" className="flex flex-col gap-5 my-auto">
          {NAVIGATION_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="group flex items-baseline justify-between py-3 border-b border-[#1B1917]/10 text-left"
            >
              <span className="font-serif text-4xl font-light tracking-tight text-[#1B1917]">
                {item.label}
              </span>
              <span className="text-xs tracking-widest text-[#5E5850] tabular-nums">
                0{idx + 1}
              </span>
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-[#1B1917]/10 flex flex-col gap-3">
          {whatsapp.configured && whatsapp.href ? (
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center py-3.5 px-6 rounded-full bg-[#1B1917] text-[#FBF9F2] text-sm font-medium tracking-[0.02em]"
            >
              Diskusikan Undangan Anda
            </a>
          ) : (
            <span className="text-xs text-[#5E5850]">
              Nomor WhatsApp belum dikonfigurasi.
            </span>
          )}
          <p className="text-xs text-[#5E5850] text-center">
            SENORUPA DIGITAL · Studio Undangan Digital
          </p>
        </div>
      </div>
    </>
  );
}

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroScene } from './HeroScene';
import { ScrollIndicator } from './ScrollIndicator';
import { BUSINESS_CONFIG } from '../config/business';
import { createWhatsAppLink } from '../utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

interface HeroContentProps {
  reducedMotion: boolean;
  onExploreClick: () => void;
}

export function HeroContent({ reducedMotion, onExploreClick }: HeroContentProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const footerRailRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);

  const whatsapp = createWhatsAppLink();

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        // Choreographed cinema-grade opening sequence with editorial power4.out deceleration
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
        tl.fromTo(
          '.hero-stagger-label',
          { opacity: 0, y: 12, letterSpacing: '0.32em' },
          { opacity: 1, y: 0, letterSpacing: '0.26em', duration: 0.9 },
          0.14,
        )
          .fromTo(
            '.hero-headline-line',
            { yPercent: 108, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 1.15, stagger: 0.13 },
            0.26,
          )
          .fromTo(
            '.hero-stagger-copy',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' },
            0.68,
          )
          .fromTo(
            '.hero-stagger-cta',
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' },
            0.84,
          )
          .fromTo(
            '.hero-stagger-footer',
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' },
            1.02,
          );
      }

      // Coordinated scroll exit transition: hero typography gently recedes and lifts while 3D jasmine layers accelerate by depth
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          if (!reducedMotion && content) {
            const p = self.progress;
            gsap.set(content, {
              y: -p * 88,
              scale: 1 - p * 0.055,
              opacity: Math.max(0, 1 - p * 1.4),
            });
            if (footerRailRef.current) {
              gsap.set(footerRailRef.current, {
                opacity: Math.max(0, 1 - p * 2.4),
                y: -p * 24,
              });
            }
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      aria-label="Pembukaan SENORUPA DIGITAL"
      className="relative min-h-[calc(100svh+24px)] pb-6 w-full flex flex-col justify-between overflow-hidden"
    >
      {/* Full-viewport 3D floating white jasmine & leaves environment */}
      <HeroScene scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />

      {/* Top breathing spacer for fixed editorial header */}
      <div className="h-20 sm:h-24 shrink-0" aria-hidden="true" />

      {/* Centered Editorial Hero Statement */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-[920px] px-6 sm:px-10 text-center my-auto py-10"
      >
        <p className="hero-stagger-label text-[11px] sm:text-xs tracking-[0.26em] uppercase font-medium text-[#FBF9F2]/90 mb-5 sm:mb-6">
          {BUSINESS_CONFIG.brandName}
        </p>

        <h1 className="font-serif text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[1.03] font-light tracking-[-0.015em] text-[#FDFBF7] drop-shadow-[0_2px_18px_rgba(19,39,60,0.28)]">
          <span className="clip-reveal-mask block">
            <span className="hero-headline-line block">Every beautiful story</span>
          </span>
          <span className="clip-reveal-mask block">
            <span className="hero-headline-line block">
              deserves a <em className="italic font-normal">beautiful</em>
            </span>
          </span>
          <span className="clip-reveal-mask block">
            <span className="hero-headline-line block">invitation.</span>
          </span>
        </h1>

        <p className="hero-stagger-copy mt-6 sm:mt-7 mx-auto max-w-[560px] text-[15px] sm:text-[17px] leading-[1.65] text-[#FDFBF7]/92 font-normal drop-shadow-[0_1px_10px_rgba(19,39,60,0.3)]">
          Undangan digital yang dirancang penuh rasa untuk setiap momen bermakna Anda.
        </p>

        <div className="mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={onExploreClick}
            className="hero-stagger-cta inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#FBF9F2] text-[#1B1917] text-[14px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 hover:bg-white transition-colors duration-200 shadow-[0_8px_28px_rgba(18,36,56,0.22)]"
          >
            Jelajahi Koleksi
          </button>

          {whatsapp.configured && whatsapp.href ? (
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-stagger-cta inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#1B1917]/45 text-[#FDFBF7] border border-white/40 text-[14px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 hover:bg-[#1B1917]/70 hover:border-white/70 transition-colors duration-200"
            >
              Buat Undangan Anda
            </a>
          ) : (
            <button
              type="button"
              onClick={onExploreClick}
              className="hero-stagger-cta inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#1B1917]/45 text-[#FDFBF7] border border-white/40 text-[14px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 hover:bg-[#1B1917]/70 transition-colors duration-200"
            >
              Buat Undangan Anda
            </button>
          )}
        </div>
      </div>

      {/* Bottom Editorial Rail (inspired by InCosmos 00:00–00:09) */}
      <div
        ref={footerRailRef}
        className="hero-stagger-footer relative z-10 mx-auto w-full max-w-[1380px] px-5 sm:px-8 lg:px-12 pb-10 sm:pb-12 flex items-end justify-between gap-4"
      >
        <span className="hidden sm:inline-block text-[11px] tracking-[0.22em] uppercase text-[#FDFBF7]/90 tabular-nums drop-shadow-[0_1px_6px_rgba(18,36,56,0.45)]">
          {BUSINESS_CONFIG.copyrightYear}
        </span>

        <div className="mx-auto sm:mx-0">
          <ScrollIndicator onClick={onExploreClick} />
        </div>

        <button
          type="button"
          onClick={onExploreClick}
          className="hidden sm:inline-block sm:mr-36 text-[11px] tracking-[0.22em] uppercase text-[#FDFBF7]/90 hover:text-white transition-colors drop-shadow-[0_1px_6px_rgba(18,36,56,0.45)]"
        >
          Koleksi
        </button>
      </div>

      {/* Subtle deep atmospheric floor shadow for legibility behind bottom cues */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 z-[5]"
        style={{
          background:
            'linear-gradient(180deg, rgba(24, 48, 72, 0) 0%, rgba(24, 48, 72, 0.28) 100%)',
        }}
      />
    </section>
  );
}

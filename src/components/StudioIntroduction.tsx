import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EDITORIAL_VISUALS } from '../data/studioData';
import { createWhatsAppLink } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

gsap.registerPlugin(ScrollTrigger);

interface StudioIntroductionProps {
  reducedMotion: boolean;
  onExploreServices: () => void;
}

export function StudioIntroduction({
  reducedMotion,
  onExploreServices,
}: StudioIntroductionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const whatsapp = createWhatsAppLink();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.intro-line-reveal', {
        yPercent: 105,
        opacity: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
      });

      gsap.from('.intro-reveal', {
        opacity: 0,
        y: 28,
        duration: 0.95,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 76%',
          once: true,
        },
      });

      gsap.fromTo(
        '.intro-media-frame',
        { clipPath: 'inset(10% 0% 0% 0% round 22px)', opacity: 0.4 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 22px)',
          opacity: 1,
          duration: 1.25,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.intro-media-frame',
            start: 'top 84%',
            once: true,
          },
        },
      );

      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { scale: 1.13, yPercent: -5 },
          {
            scale: 1,
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: '.intro-media-frame',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.65,
            },
          },
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="studio-intro-heading"
      className="relative bg-[#FBF9F2] py-24 sm:py-36 border-t border-[#1B1917]/8"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12">
        {/* Centered Poetic Statement (echoing InCosmos 00:21–00:22) */}
        <div className="max-w-[780px] mx-auto text-center">
          <div className="intro-reveal flex justify-center mb-6">
            <BrandLogo tone="dark" size="section" />
          </div>

          <h2
            id="studio-intro-heading"
            className="font-serif text-[clamp(2.5rem,5.4vw,4.5rem)] font-light leading-[1.06] tracking-[-0.015em] text-[#1B1917]"
          >
            <span className="clip-reveal-mask block">
              <span className="intro-line-reveal block">Beautifully designed.</span>
            </span>
            <span className="clip-reveal-mask block">
              <span className="intro-line-reveal block">
                <em className="italic font-normal">Meaningfully</em> remembered.
              </span>
            </span>
          </h2>

          <p className="intro-reveal mt-7 mx-auto max-w-[600px] text-[15px] sm:text-[17px] leading-[1.75] text-[#5E5850]">
            SENORUPA DIGITAL adalah studio kreatif yang memadukan estetika editorial, sentuhan personal, dan kemudahan teknologi modern untuk merancang undangan digital bagi momen paling berharga dalam hidup Anda.
          </p>

          <div className="intro-reveal mt-9 flex flex-wrap items-center justify-center gap-3.5">
            {whatsapp.configured && whatsapp.href ? (
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#E7D36C] text-[#1B1917] text-[14px] font-medium whitespace-nowrap shrink-0 hover:bg-[#DFC854] transition-colors duration-200"
              >
                Diskusikan Undangan Anda
              </a>
            ) : null}

            <button
              type="button"
              onClick={onExploreServices}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-[#F2EDE2] text-[#1B1917] border border-[#1B1917]/10 text-[14px] font-medium whitespace-nowrap shrink-0 hover:bg-[#E7DFCE] transition-colors duration-200"
            >
              Lihat Layanan Studio
            </button>
          </div>
        </div>

        {/* Asymmetrical Editorial Studio Craft Composition */}
        <div className="mt-20 sm:mt-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7 intro-media-frame overflow-hidden rounded-[22px] bg-[#EFE9DD] aspect-[4/3]">
            <img
              ref={imageRef}
              src={EDITORIAL_VISUALS.studioDesk}
              alt="Meja kerja studio kreatif SENORUPA DIGITAL dengan contoh kertas kapas dan sketsa desain"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center">
            <p className="intro-reveal text-xs tracking-[0.2em] uppercase text-[#787066]">
              Filosofi Studio
            </p>
            <h3 className="intro-reveal mt-3 font-serif text-3xl sm:text-[38px] font-light leading-[1.15] text-[#1B1917]">
              Bukan sekadar tautan acara, melainkan kesan pertama dari perayaan Anda.
            </h3>
            <p className="intro-reveal mt-5 text-[15px] leading-[1.75] text-[#5E5850]">
              Kami percaya undangan digital seharusnya terasa sama hangat dan terhormatnya dengan undangan cetak fine-art. Mulai dari ritme tipografi, pemilihan palet warna, hingga kenyamanan tamu saat membuka undangan di genggaman mereka—setiap unsur kami rancang dengan tenang dan terukur.
            </p>
            <div className="intro-reveal mt-8 pt-6 border-t border-[#1B1917]/10 flex items-center justify-between text-xs text-[#6E675F]">
              <span>Arah Seni Editorial</span>
              <span aria-hidden="true">·</span>
              <span>Detail Personal</span>
              <span aria-hidden="true">·</span>
              <span>Responsif di Semua Layar</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

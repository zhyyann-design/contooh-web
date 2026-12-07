import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  INVITATION_COLLECTION,
  InvitationItem,
  SHOWCASE_PLATES,
} from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

interface ShowcaseSectionProps {
  reducedMotion: boolean;
  onSelectInvitation: (item: InvitationItem) => void;
}

export function ShowcaseSection({
  reducedMotion,
  onSelectInvitation,
}: ShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray<HTMLElement>('.showcase-plate', section);
      plates.forEach((plate) => {
        const frame = plate.querySelector('.overflow-hidden');
        const img = plate.querySelector('img');

        gsap.from(plate, {
          opacity: 0,
          y: 44,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: plate,
            start: 'top 86%',
            once: true,
          },
        });

        if (frame) {
          gsap.fromTo(
            frame,
            { clipPath: 'inset(12% 0% 0% 0% round 22px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 22px)',
              duration: 1.2,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: plate,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.14 },
            {
              scale: 1,
              duration: 1.4,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: plate,
                start: 'top 86%',
                once: true,
              },
            },
          );
        }
      });

      // Differential desktop scroll parallax (gentle on mobile)
      mm.add('(min-width: 1024px)', () => {
        gsap.to('.showcase-parallax-slow', {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.showcase-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });

        gsap.to('.showcase-parallax-fast', {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: '.showcase-grid',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      });
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reducedMotion]);

  const handleOpenPlate = (linkedId: string) => {
    const found =
      INVITATION_COLLECTION.find((item) => item.id === linkedId) ??
      INVITATION_COLLECTION[0];
    if (found) {
      onSelectInvitation(found);
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="showcase-heading"
      className="relative bg-[#FBF9F2] py-20 sm:py-32"
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-12">
        {/* Editorial Asymmetrical Section Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.2em] uppercase text-[#787066]">
              Sorotan Visual · Pratinjau Desain
            </p>
            <h2
              id="showcase-heading"
              className="mt-3 font-serif text-[clamp(2.35rem,5vw,4.1rem)] font-light leading-[1.06] text-[#1B1917]"
            >
              Arah seni yang mengutamakan <em className="italic font-normal">keindahan</em> ruang dan detail.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pb-2">
            <p className="text-[15px] leading-[1.7] text-[#5E5850]">
              Eksplorasi studi visual sementara yang merepresentasikan standar rasa, proporsi potret, dan palet warna SENORUPA DIGITAL sebelum aset katalog resmi diluncurkan.
            </p>
          </div>
        </div>

        {/* Asymmetrical Multi-Scale Showcase Grid */}
        <div className="showcase-grid mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Plate 01 — Dominant Left Portrait */}
          <div className="lg:col-span-7 showcase-plate showcase-parallax-slow">
            <button
              type="button"
              onClick={() => handleOpenPlate(SHOWCASE_PLATES[0].linkedInvitationId)}
              aria-label={`Lihat studi visual ${SHOWCASE_PLATES[0].title}`}
              className="group block w-full text-left focus-visible:rounded-2xl"
            >
              <div className="overflow-hidden rounded-[22px] bg-[#EFE9DD] aspect-[4/4.6]">
                <img
                  src={SHOWCASE_PLATES[0].image}
                  alt={SHOWCASE_PLATES[0].imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="editorial-image-zoom w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#787066]">
                    {SHOWCASE_PLATES[0].code} · {SHOWCASE_PLATES[0].categoryLabel}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-[28px] text-[#1B1917] group-hover:text-[#7A5E21] transition-colors">
                    {SHOWCASE_PLATES[0].title}
                  </h3>
                  <p className="mt-1.5 max-w-[520px] text-[14px] text-[#5E5850]">
                    {SHOWCASE_PLATES[0].caption}
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#1B1917]/60 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
              </div>
            </button>
          </div>

          {/* Plate 02 & 03 — Offset Right Editorial Stack */}
          <div className="lg:col-span-5 lg:mt-20 flex flex-col gap-12 lg:gap-16 showcase-parallax-fast">
            {SHOWCASE_PLATES.slice(1, 3).map((plate) => (
              <div key={plate.id} className="showcase-plate">
                <button
                  type="button"
                  onClick={() => handleOpenPlate(plate.linkedInvitationId)}
                  aria-label={`Lihat studi visual ${plate.title}`}
                  className="group block w-full text-left focus-visible:rounded-2xl"
                >
                  <div
                    className={`overflow-hidden rounded-[20px] bg-[#EFE9DD] ${
                      plate.size === 'compact' ? 'aspect-[4/4.2]' : 'aspect-[3/4]'
                    }`}
                  >
                    <img
                      src={plate.image}
                      alt={plate.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="editorial-image-zoom w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[11px] tracking-[0.16em] uppercase text-[#787066]">
                        {plate.code} · {plate.categoryLabel}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-[#1B1917] group-hover:text-[#7A5E21] transition-colors">
                        {plate.title}
                      </h3>
                      <p className="mt-1.5 text-[14px] text-[#5E5850]">
                        {plate.caption}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#1B1917]/60 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                  </div>
                </button>
              </div>
            ))}
          </div>

          {/* Plate 04 — Wide Centered Editorial Resting Plate */}
          <div className="lg:col-span-8 lg:col-start-3 mt-4 lg:mt-10 showcase-plate">
            <button
              type="button"
              onClick={() => handleOpenPlate(SHOWCASE_PLATES[3].linkedInvitationId)}
              aria-label={`Lihat studi visual ${SHOWCASE_PLATES[3].title}`}
              className="group block w-full text-left focus-visible:rounded-2xl"
            >
              <div className="overflow-hidden rounded-[22px] bg-[#EFE9DD] aspect-[16/10]">
                <img
                  src={SHOWCASE_PLATES[3].image}
                  alt={SHOWCASE_PLATES[3].imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="editorial-image-zoom w-full h-full object-cover"
                />
              </div>
              <div className="mt-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#787066]">
                    {SHOWCASE_PLATES[3].code} · {SHOWCASE_PLATES[3].categoryLabel}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl sm:text-[28px] text-[#1B1917] group-hover:text-[#7A5E21] transition-colors">
                    {SHOWCASE_PLATES[3].title}
                  </h3>
                </div>
                <p className="text-[14px] text-[#5E5850] max-w-[380px]">
                  {SHOWCASE_PLATES[3].caption}
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

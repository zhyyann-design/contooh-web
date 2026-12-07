import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INVITATION_CATEGORIES, InvitationCategoryId } from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

interface CategoriesSectionProps {
  onSelectCategory: (categoryId: InvitationCategoryId) => void;
  reducedMotion: boolean;
}

export function CategoriesSection({
  onSelectCategory,
  reducedMotion,
}: CategoriesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowOne = [...INVITATION_CATEGORIES, ...INVITATION_CATEGORIES];
  const rowTwo = [...INVITATION_CATEGORIES].reverse();
  const rowTwoLoop = [...rowTwo, ...rowTwo];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Scroll-scrubbed opposing horizontal parallax on the oversized typographic category streams
      gsap.fromTo(
        '.categories-scroll-left',
        { xPercent: 3 },
        {
          xPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );

      gsap.fromTo(
        '.categories-scroll-right',
        { xPercent: -5 },
        {
          xPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        },
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="categories-heading"
      className="relative bg-[#FBF9F2] py-24 sm:py-36 border-t border-[#1B1917]/8 overflow-hidden"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#787066]">
          Ragam Perayaan
        </p>
        <h2
          id="categories-heading"
          className="mt-3 font-serif text-[clamp(2.35rem,4.8vw,3.9rem)] font-light leading-[1.08] text-[#1B1917]"
        >
          Categories
        </h2>
        <p className="mt-3 text-[15px] text-[#5E5850]">
          Pilih kategori perayaan untuk menjelajahi arah desain yang sesuai.
        </p>
      </div>

      {/* Oversized Serene Serif Typographic Bands (adapting InCosmos 'Collections' 00:27–00:28) */}
      <div className="marquee-group mt-14 sm:mt-16 flex flex-col gap-5 sm:gap-7 select-none">
        {/* Row 1 — English Editorial Typography */}
        <div className="categories-scroll-left relative overflow-hidden py-1">
          <div className="marquee-track-left flex items-center w-max gap-8 sm:gap-12">
            {rowOne.map((cat, idx) => (
              <div key={`r1-${cat.id}-${idx}`} className="flex items-center gap-8 sm:gap-12">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="font-serif text-[clamp(2rem,4.2vw,3.5rem)] font-light tracking-[-0.01em] text-[#1B1917]/85 hover:text-[#8A6D29] transition-colors whitespace-nowrap"
                >
                  {cat.titleEn}
                </button>
                <span aria-hidden="true" className="text-lg text-[#1B1917]/25">
                  ·
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Row 2 — Indonesian Editorial Pairings */}
        <div className="categories-scroll-right relative overflow-hidden py-1">
          <div className="marquee-track-right flex items-center w-max gap-8 sm:gap-12">
            {rowTwoLoop.map((cat, idx) => (
              <div key={`r2-${cat.id}-${idx}`} className="flex items-center gap-8 sm:gap-12">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="font-serif italic text-[clamp(1.85rem,3.9vw,3.2rem)] font-normal tracking-[-0.01em] text-[#1B1917]/65 hover:text-[#1B1917] transition-colors whitespace-nowrap"
                >
                  {cat.titleId}
                </button>
                <span aria-hidden="true" className="text-lg text-[#1B1917]/25">
                  ·
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subtle Accessible Category Index Below for Direct Keyboard & Screen-Reader Discovery */}
      <div className="mx-auto max-w-[1060px] px-5 sm:px-8 mt-12 sm:mt-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 pt-8 border-t border-[#1B1917]/10">
          {INVITATION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group text-left py-1 focus-visible:rounded"
            >
              <p className="font-serif text-xl text-[#1B1917] group-hover:text-[#8A6D29] transition-colors">
                {cat.titleId}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#5E5850]">
                {cat.description}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

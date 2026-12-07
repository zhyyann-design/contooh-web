import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  INVITATION_CATEGORIES,
  INVITATION_COLLECTION,
  InvitationItem,
} from '../data/studioData';
import { filterByCategory } from '../utils/studioLogic';
import { InvitationGallery } from './InvitationGallery';

gsap.registerPlugin(ScrollTrigger);

interface CollectionSectionProps {
  activeCategory: string;
  onCategoryChange: (categoryId: string) => void;
  onSelectInvitation: (item: InvitationItem) => void;
  reducedMotion: boolean;
}

export function CollectionSection({
  activeCategory,
  onCategoryChange,
  onSelectInvitation,
  reducedMotion,
}: CollectionSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const filteredItems = filterByCategory(INVITATION_COLLECTION, activeCategory);

  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.collection-header-reveal', {
        opacity: 0,
        y: 34,
        duration: 1.0,
        stagger: 0.11,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 82%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const isTabSwitch = hasInitializedRef.current;
    hasInitializedRef.current = true;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.collection-card', section);

      if (isTabSwitch) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
          },
        );
      } else {
        // Editorial image masking + inner scale settle on each portrait invitation plate
        cards.forEach((card, idx) => {
          const frame = card.querySelector('.rounded-\\[20px\\]');
          const img = card.querySelector('img');

          gsap.from(card, {
            opacity: 0,
            y: 44,
            duration: 1.0,
            delay: (idx % 3) * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              once: true,
            },
          });

          if (frame) {
            gsap.fromTo(
              frame,
              { clipPath: 'inset(12% 0% 0% 0% round 20px)' },
              {
                clipPath: 'inset(0% 0% 0% 0% round 20px)',
                duration: 1.05,
                delay: (idx % 3) * 0.08,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 90%',
                  once: true,
                },
              },
            );
          }

          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.12 },
              {
                scale: 1,
                duration: 1.3,
                delay: (idx % 3) * 0.08,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 90%',
                  once: true,
                },
              },
            );
          }
        });
      }

      // Subtle scrubbed depth parallax on center & right gallery columns (desktop only, using yPercent so it never collides with entrance y)
      mm.add('(min-width: 1024px)', () => {
        cards.forEach((card, idx) => {
          const driftPercent = idx % 3 === 1 ? -5.5 : idx % 3 === 2 ? -2.8 : 2;
          gsap.to(card, {
            yPercent: driftPercent,
            ease: 'none',
            scrollTrigger: {
              trigger: '.collection-gallery-wrap',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          });
        });
      });

      ScrollTrigger.refresh();
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reducedMotion, activeCategory]);

  return (
    <section
      id="collection"
      ref={sectionRef}
      aria-labelledby="collection-heading"
      className="relative -mt-6 rounded-t-[28px] sm:rounded-t-[36px] bg-[#FBF9F2] pt-20 sm:pt-28 pb-24 sm:pb-36 z-10 shadow-[0_-18px_50px_rgba(18,38,58,0.16)]"
    >
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8 lg:px-12">
        {/* Centered Editorial Heading (matching InCosmos 'The collection') */}
        <div className="max-w-[660px] mx-auto text-center">
          <p className="collection-header-reveal text-xs tracking-[0.2em] uppercase text-[#787066]">
            Kurasi Desain · Pratinjau Katalog
          </p>
          <h2
            id="collection-heading"
            className="collection-header-reveal mt-3 font-serif text-[clamp(2.4rem,5vw,4rem)] font-light leading-[1.08] tracking-[-0.01em] text-[#1B1917]"
          >
            An Invitation Collection
          </h2>
          <p className="collection-header-reveal mt-4 text-[15px] sm:text-[16px] leading-[1.7] text-[#5E5850]">
            Setiap perayaan memiliki kisahnya sendiri. Temukan undangan yang terasa seperti milik Anda.
          </p>
        </div>

        {/* Interactive Category Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter kategori koleksi undangan"
          className="collection-header-reveal mt-10 sm:mt-12 flex items-center justify-center flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => onCategoryChange('all')}
            className={`px-4 py-2 text-[13px] rounded-full whitespace-nowrap shrink-0 transition-colors duration-200 ${
              activeCategory === 'all'
                ? 'bg-[#1B1917] text-[#FBF9F2] font-medium'
                : 'text-[#5E5850] hover:text-[#1B1917] hover:bg-[#1B1917]/5'
            }`}
          >
            Semua Seri
          </button>
          {INVITATION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              onClick={() => onCategoryChange(cat.id)}
              className={`px-4 py-2 text-[13px] rounded-full whitespace-nowrap shrink-0 transition-colors duration-200 ${
                activeCategory === cat.id
                  ? 'bg-[#1B1917] text-[#FBF9F2] font-medium'
                  : 'text-[#5E5850] hover:text-[#1B1917] hover:bg-[#1B1917]/5'
              }`}
            >
              {cat.titleId}
            </button>
          ))}
        </div>

        {/* Subtle transparent catalog status note */}
        <p className="mt-5 text-center text-[12px] text-[#787066]">
          Menampilkan pratinjau struktur katalog sementara — desain resmi SENORUPA DIGITAL akan segera diperbarui.
        </p>

        {/* Gallery */}
        <div className="collection-gallery-wrap mt-12 sm:mt-16">
          <InvitationGallery
            items={filteredItems}
            onSelectInvitation={onSelectInvitation}
          />
        </div>
      </div>
    </section>
  );
}

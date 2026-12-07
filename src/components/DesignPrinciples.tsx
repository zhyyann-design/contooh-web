import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DESIGN_PRINCIPLES } from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

interface DesignPrinciplesProps {
  reducedMotion: boolean;
}

export function DesignPrinciples({ reducedMotion }: DesignPrinciplesProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      gsap.from('.principle-heading', {
        opacity: 0,
        y: 30,
        duration: 0.95,
        stagger: 0.11,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          once: true,
        },
      });

      const panels = gsap.utils.toArray<HTMLElement>('.principle-panel', section);
      gsap.from(panels, {
        opacity: 0,
        y: 44,
        duration: 1.0,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.principles-grid',
          start: 'top 82%',
          once: true,
        },
      });

      mm.add('(min-width: 768px)', () => {
        panels.forEach((panel, idx) => {
          const offset = idx === 0 ? 12 : idx === 1 ? -18 : 6;
          gsap.to(panel, {
            y: offset,
            ease: 'none',
            scrollTrigger: {
              trigger: '.principles-grid',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.75,
            },
          });
        });
      });
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="principles-heading"
      className="relative bg-[#FBF9F2] py-20 sm:py-32"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12">
        {/* Centered Header (adapting InCosmos 'Designed around the art') */}
        <div className="max-w-[640px] mx-auto text-center">
          <p className="principle-heading text-xs tracking-[0.2em] uppercase text-[#787066]">
            Pendekatan Kami
          </p>
          <h2
            id="principles-heading"
            className="principle-heading mt-3 font-serif text-[clamp(2.35rem,4.8vw,3.9rem)] font-light leading-[1.08] text-[#1B1917]"
          >
            Designed With Purpose
          </h2>
          <p className="principle-heading mt-4 text-[15px] sm:text-[16px] leading-[1.7] text-[#5E5850]">
            Tiga prinsip utama yang menjaga setiap rancangan tetap hangat, personal, dan tak lekang waktu.
          </p>
        </div>

        {/* Quiet Editorial Limestone Panels (echoing InCosmos 00:23–00:24) */}
        <div className="principles-grid mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {DESIGN_PRINCIPLES.map((item, idx) => (
            <div
              key={item.number}
              className={`principle-panel flex flex-col justify-between p-8 sm:p-10 rounded-[18px] bg-[#F2EDE2] border border-[#1B1917]/6 ${
                idx === 1 ? 'md:translate-y-6' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#1B1917]/10">
                  <span className="text-xs tracking-[0.18em] text-[#787066] tabular-nums">
                    {item.number}
                  </span>
                  <span className="text-xs text-[#787066]">
                    {item.titleId}
                  </span>
                </div>

                <h3 className="mt-7 font-serif text-[28px] sm:text-[30px] font-normal leading-[1.15] text-[#1B1917]">
                  {item.titleEn}
                </h3>

                <p className="mt-4 text-[15px] leading-[1.75] text-[#524C45]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

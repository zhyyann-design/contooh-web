import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_STATISTICS } from '../data/studioData';
import { formatStatValue } from '../utils/studioLogic';

gsap.registerPlugin(ScrollTrigger);

interface StatisticsSectionProps {
  reducedMotion: boolean;
}

export function StatisticsSection({ reducedMotion }: StatisticsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [countProgress, setCountProgress] = useState(reducedMotion ? 1 : 0);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setCountProgress(1);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.stat-item-reveal', {
        opacity: 0,
        y: 26,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            if (animatedOnceRef.current) return;
            animatedOnceRef.current = true;
            const proxy = { progress: 0 };
            gsap.to(proxy, {
              progress: 1,
              duration: 1.4,
              ease: 'power2.out',
              onUpdate: () => setCountProgress(proxy.progress),
            });
          },
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="statistics-heading"
      className="relative bg-[#FBF9F2] py-24 sm:py-36 border-t border-[#1B1917]/8"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-12 text-center">
        <p className="text-xs tracking-[0.2em] uppercase text-[#787066]">
          Rekam Jejak Studio
        </p>
        <h2
          id="statistics-heading"
          className="mt-3 font-serif text-[clamp(2.3rem,4.8vw,3.9rem)] font-light leading-[1.08] text-[#1B1917]"
        >
          SENORUPA DIGITAL in Numbers
        </h2>
        <p className="mt-4 mx-auto max-w-[560px] text-[15px] leading-[1.7] text-[#5E5850]">
          Catatan pertumbuhan studio kami—diperbarui secara berkala berdasarkan proyek nyata yang telah selesai dirancang.
        </p>

        {/* Horizontal 4-Metric Editorial Grid (adapting InCosmos 00:25) */}
        <div className="mt-14 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-y-12 gap-x-6 sm:gap-x-10 border-t border-b border-[#1B1917]/10 py-12 sm:py-16">
          {STUDIO_STATISTICS.map((stat) => {
            const displayVal = formatStatValue(stat, countProgress);
            return (
              <div
                key={stat.id}
                className="stat-item-reveal flex flex-col items-center justify-center"
              >
                <span
                  className="font-sans text-[clamp(2.4rem,4.6vw,3.8rem)] font-semibold tracking-[-0.03em] leading-none text-[#1B1917] tabular-nums"
                  aria-label={`${stat.labelId}: ${
                    stat.value === null ? 'belum dipublikasikan' : displayVal
                  }`}
                >
                  {displayVal}
                </span>
                <span className="mt-4 text-[11px] tracking-[0.18em] uppercase font-medium text-[#1B1917]/85">
                  {stat.label}
                </span>
                <span className="mt-1 text-[13px] text-[#5E5850]">
                  {stat.labelId}
                </span>
                {stat.value === null && stat.note && (
                  <span className="mt-2 text-[11px] text-[#8A8277]">
                    {stat.note}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

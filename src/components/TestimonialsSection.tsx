import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TESTIMONIAL_SLOTS } from '../data/studioData';

gsap.registerPlugin(ScrollTrigger);

interface TestimonialsSectionProps {
  reducedMotion: boolean;
}

export function TestimonialsSection({ reducedMotion }: TestimonialsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.testimonial-slot', {
        opacity: 0,
        y: 28,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.testimonials-grid',
          start: 'top 82%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="testimonials-heading"
      className="relative bg-[#F5F0E6] py-24 sm:py-32 border-t border-[#1B1917]/8"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#1B1917]/12">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#787066]">
              Kesan Klien · Ruang Terkurasi
            </p>
            <h2
              id="testimonials-heading"
              className="mt-3 font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] font-light leading-[1.08] text-[#1B1917]"
            >
              Cerita dari setiap perayaan.
            </h2>
          </div>
          <p className="max-w-[400px] text-[14px] leading-[1.65] text-[#5E5850]">
            Kami hanya menampilkan ulasan asli dari klien SENORUPA DIGITAL. Bagian ini menggunakan slot pengembangan sementara hingga testimoni terverifikasi dipublikasikan.
          </p>
        </div>

        <div className="testimonials-grid mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {TESTIMONIAL_SLOTS.map((item) => (
            <figure
              key={item.id}
              className="testimonial-slot flex flex-col justify-between pt-2"
            >
              <div>
                <p className="text-[11px] tracking-[0.16em] uppercase text-[#787066]">
                  {item.slotLabel}
                </p>
                <blockquote className="mt-5 font-serif italic text-[22px] sm:text-[24px] leading-[1.45] text-[#1B1917]/85">
                  “{item.quote}”
                </blockquote>
              </div>

              <figcaption className="mt-8 pt-5 border-t border-[#1B1917]/10">
                <p className="text-[14px] font-medium text-[#1B1917]">
                  {item.clientLabel}
                </p>
                <p className="mt-0.5 text-[12px] text-[#6E675F]">
                  {item.occasionLabel}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

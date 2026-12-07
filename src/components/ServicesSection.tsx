import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STUDIO_SERVICES } from '../data/studioData';
import {
  buildServiceWhatsAppMessage,
  createWhatsAppLink,
} from '../utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

interface ServicesSectionProps {
  reducedMotion: boolean;
}

export function ServicesSection({ reducedMotion }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.services-lead-reveal', {
        opacity: 0,
        y: 28,
        duration: 0.95,
        stagger: 0.1,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          once: true,
        },
      });

      const rows = gsap.utils.toArray<HTMLElement>('.service-row', section);
      rows.forEach((row) => {
        gsap.from(row, {
          opacity: 0,
          y: 30,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className="relative bg-[#F5F0E6] py-24 sm:py-36 border-t border-[#1B1917]/8"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Editorial Lead */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="services-lead-reveal text-xs tracking-[0.2em] uppercase text-[#787066]">
              Layanan Studio
            </p>
            <h2
              id="services-heading"
              className="services-lead-reveal mt-3 font-serif text-[clamp(2.3rem,4.4vw,3.5rem)] font-light leading-[1.08] text-[#1B1917]"
            >
              Dirancang untuk setiap momen istimewa.
            </h2>
            <p className="services-lead-reveal mt-5 text-[15px] leading-[1.75] text-[#5E5850]">
              Dari perayaan pernikahan yang hangat hingga desain kustom sepenuhnya—setiap kategori layanan kami hadirkan dengan ketelitian visual yang sama.
            </p>
            <p className="services-lead-reveal mt-6 text-xs leading-relaxed text-[#787066]">
              Detail paket, penyesuaian fitur, dan jadwal pengerjaan akan dibahas langsung saat konsultasi agar sesuai dengan kebutuhan acara Anda.
            </p>
          </div>

          {/* Right Hairline-Divided Editorial Service Index */}
          <div className="services-list lg:col-span-8 border-t border-[#1B1917]/15">
            {STUDIO_SERVICES.map((service) => {
              const wa = createWhatsAppLink(
                buildServiceWhatsAppMessage(service.title),
              );

              return (
                <div
                  key={service.id}
                  className="service-row group py-7 sm:py-9 border-b border-[#1B1917]/12 transition-colors duration-200 hover:bg-[#EFE9DC]/60 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-xl"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="text-xs tracking-[0.16em] text-[#787066] tabular-nums shrink-0">
                        {service.index}
                      </span>
                      <div>
                        <h3 className="font-serif text-[26px] sm:text-[31px] font-normal leading-tight text-[#1B1917]">
                          {service.title}
                        </h3>
                        <p className="mt-1 text-xs tracking-[0.12em] uppercase text-[#787066]">
                          {service.subtitleEn} · {service.occasionsNote}
                        </p>
                        <p className="mt-3.5 max-w-[540px] text-[14px] sm:text-[15px] leading-[1.7] text-[#524C45]">
                          {service.description}
                        </p>
                      </div>
                    </div>

                    {wa.configured && wa.href ? (
                      <a
                        href={wa.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Konsultasi ${service.title} melalui WhatsApp`}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1B1917] whitespace-nowrap shrink-0 self-start sm:self-center mt-2 sm:mt-0 border-b border-[#1B1917]/30 pb-0.5 hover:border-[#1B1917] transition-colors"
                      >
                        <span>Konsultasi</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

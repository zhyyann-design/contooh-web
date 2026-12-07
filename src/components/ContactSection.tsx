import { useEffect, useRef } from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createWhatsAppLink } from '../utils/whatsapp';

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  reducedMotion: boolean;
}

export function ContactSection({ reducedMotion }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const whatsapp = createWhatsAppLink();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact-reveal', {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="relative bg-[#FBF9F2] pt-24 sm:pt-36 pb-24 sm:pb-32 rounded-b-[28px] sm:rounded-b-[40px] z-10"
    >
      <div className="mx-auto max-w-[960px] px-5 sm:px-8 text-center">
        <p className="contact-reveal text-xs tracking-[0.22em] uppercase text-[#787066]">
          Mulai Percakapan
        </p>

        <h2
          id="contact-heading"
          className="contact-reveal mt-4 font-serif text-[clamp(2.5rem,5.6vw,4.6rem)] font-light leading-[1.06] tracking-[-0.015em] text-[#1B1917]"
        >
          Mari wujudkan undangan yang terasa seperti{' '}
          <em className="italic font-normal">kisah Anda</em>.
        </h2>

        <p className="contact-reveal mt-6 mx-auto max-w-[580px] text-[15px] sm:text-[17px] leading-[1.7] text-[#5E5850]">
          Ceritakan tanggal, suasana, dan nuansa acara yang Anda bayangkan. Tim SENORUPA DIGITAL siap membantu Anda memilih konsep atau merancang undangan khusus dari awal.
        </p>

        <div className="contact-reveal mt-10 flex flex-wrap items-center justify-center gap-4">
          {whatsapp.configured && whatsapp.href ? (
            <>
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#1B1917] text-[#FBF9F2] text-[14px] font-medium whitespace-nowrap shrink-0 hover:bg-[#35302B] transition-colors duration-200"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Diskusikan Undangan Anda</span>
              </a>
              <a
                href={whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full border border-[#1B1917]/20 text-[#1B1917] text-[14px] font-medium whitespace-nowrap shrink-0 hover:bg-[#1B1917]/5 transition-colors duration-200"
              >
                <span>Pesan via WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </>
          ) : (
            <p className="text-sm text-[#5E5850] px-5 py-3 rounded-xl bg-[#F2EDE2] border border-[#1B1917]/10">
              Konfigurasi nomor WhatsApp bisnis belum diisi di pengaturan studio.
            </p>
          )}
        </div>

        {whatsapp.configured && whatsapp.formattedDisplayNumber && (
          <p className="contact-reveal mt-7 text-xs tracking-[0.14em] text-[#787066] tabular-nums">
            WhatsApp Studio · {whatsapp.formattedDisplayNumber}
          </p>
        )}
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InvitationCategoryId, InvitationItem } from './data/studioData';
import { Navigation } from './components/Navigation';
import { HeroContent } from './components/HeroContent';
import { CollectionSection } from './components/CollectionSection';
import { InvitationPreview } from './components/InvitationPreview';
import { StudioIntroduction } from './components/StudioIntroduction';
import { DesignPrinciples } from './components/DesignPrinciples';
import { ServicesSection } from './components/ServicesSection';
import { StatisticsSection } from './components/StatisticsSection';
import { ShowcaseSection } from './components/ShowcaseSection';
import { CategoriesSection } from './components/CategoriesSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';

gsap.registerPlugin(ScrollTrigger);

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedInvitation, setSelectedInvitation] =
    useState<InvitationItem | null>(null);

  // Coordinated Lenis smooth scroll + GSAP ScrollTrigger sync (cleanly skipped under reduced motion)
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Pause Lenis scrolling while preview modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (selectedInvitation) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [selectedInvitation]);

  const scrollToSection = useCallback(
    (sectionId: string) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -20 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [reducedMotion],
  );

  const handleCategoryFromMarquee = useCallback(
    (categoryId: InvitationCategoryId) => {
      setActiveCategory(categoryId);
      scrollToSection('collection');
    },
    [scrollToSection],
  );

  return (
    <div className="min-h-screen bg-[#FBF9F2] text-[#1B1917] flex flex-col">
      <Navigation onNavigateSection={scrollToSection} />

      <main className="flex-1">
        {/* 1. Cinematic 3D Opening / Hero */}
        <HeroContent
          reducedMotion={reducedMotion}
          onExploreClick={() => scrollToSection('collection')}
        />

        {/* 2. Invitation Collection */}
        <CollectionSection
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onSelectInvitation={setSelectedInvitation}
          reducedMotion={reducedMotion}
        />

        {/* 3. Studio Introduction */}
        <StudioIntroduction
          reducedMotion={reducedMotion}
          onExploreServices={() => scrollToSection('services')}
        />

        {/* 4. Designed With Purpose */}
        <DesignPrinciples reducedMotion={reducedMotion} />

        {/* 5. Services and Benefits */}
        <ServicesSection reducedMotion={reducedMotion} />

        {/* 6. Studio Statistics */}
        <StatisticsSection reducedMotion={reducedMotion} />

        {/* 7. Invitation Design Showcase */}
        <ShowcaseSection
          reducedMotion={reducedMotion}
          onSelectInvitation={setSelectedInvitation}
        />

        {/* 8. Invitation Categories */}
        <CategoriesSection
          onSelectCategory={handleCategoryFromMarquee}
          reducedMotion={reducedMotion}
        />

        {/* 9. Testimonials */}
        <TestimonialsSection reducedMotion={reducedMotion} />

        {/* 10. Contact / WhatsApp CTA */}
        <ContactSection reducedMotion={reducedMotion} />
      </main>

      {/* 11. Oversized Sunlit-Gold Editorial Footer */}
      <Footer
        onNavigateSection={scrollToSection}
        reducedMotion={reducedMotion}
      />

      {/* Floating WhatsApp Action */}
      <WhatsAppButton />

      {/* Invitation Preview Modal */}
      <InvitationPreview
        invitation={selectedInvitation}
        onClose={() => setSelectedInvitation(null)}
      />
    </div>
  );
}

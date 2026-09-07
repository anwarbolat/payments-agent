import { useCallback, useEffect, useId, useRef, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import ConstellationGrid from "../../components/ui/constellation-grid";
import {
  AGENTS_HERO_ROTATION_MS,
  AGENTS_HERO_SLIDES,
} from "../../data/agentsPageData";
import AgentsHeroIllustration from "./AgentsHeroIllustration";

type AgentsHeroCarouselProps = {
  className?: string;
};

export default function AgentsHeroCarousel({ className }: AgentsHeroCarouselProps) {
  const carouselId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    prefersReducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const goToSlide = useCallback((index: number) => {
    setActiveIndex((index + AGENTS_HERO_SLIDES.length) % AGENTS_HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotionRef.current) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % AGENTS_HERO_SLIDES.length);
    }, AGENTS_HERO_ROTATION_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, activeIndex]);

  const activeSlide = AGENTS_HERO_SLIDES[activeIndex];

  return (
    <section
      className={className}
      aria-labelledby={`${carouselId}-title`}
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsPaused(false);
        }
      }}
    >
      <ConstellationGrid />
      <span className="agents-page__hero-wash" aria-hidden />

      <div className="agents-page__hero-layout">
        <div className="agents-page__hero-copy">
          <div className="agents-page__hero-copy-stage">
            {AGENTS_HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeIndex;

              return (
                <div
                  key={slide.id}
                  className={`agents-page__hero-copy-inner${isActive ? " agents-page__hero-copy-inner--active" : ""}`}
                  aria-hidden={!isActive}
                >
                  <Typography
                    id={isActive ? `${carouselId}-title` : undefined}
                    variant="h2"
                    as="h2"
                    mb={0}
                    className="agents-page__hero-title"
                  >
                    {slide.title}
                  </Typography>
                  <Typography variant="p" as="p" m={0} className="agents-page__hero-description">
                    {slide.description}
                  </Typography>
                  <ButtonNext variantType="primary" size="medium" className="agents-page__hero-cta">
                    {slide.ctaLabel}
                  </ButtonNext>
                </div>
              );
            })}
          </div>

          <div className="agents-page__hero-dots" role="tablist" aria-label="Agent examples">
            {AGENTS_HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                id={`${carouselId}-tab-${slide.id}`}
                aria-selected={activeIndex === index}
                aria-controls={`${carouselId}-panel`}
                aria-label={slide.shortLabel}
                className={`agents-page__hero-dot${activeIndex === index ? " agents-page__hero-dot--active" : ""}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        </div>

        <div
          className="agents-page__hero-preview"
          id={`${carouselId}-panel`}
          role="tabpanel"
          aria-labelledby={`${carouselId}-tab-${activeSlide.id}`}
        >
          <div className="agents-page__hero-preview-stage">
            {AGENTS_HERO_SLIDES.map((slide, index) => (
              <AgentsHeroIllustration
                key={slide.id}
                slide={slide}
                isActive={index === activeIndex}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

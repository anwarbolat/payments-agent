import { useCallback, useEffect, useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { EXPERIENCE_BENEFITS } from "../../data/experienceLoadingData";
import ExperienceBenefitPreview from "./ExperienceBenefitPreview";
import ShellIcon from "../product-shell/ShellIcon";
import "./circular-carousel.css";

const BENEFIT_ROTATION_MS = 3_600;

function getRelativePosition(index: number, activeIndex: number) {
  const directOffset = index - activeIndex;
  const half = Math.floor(EXPERIENCE_BENEFITS.length / 2);
  if (directOffset > half) return directOffset - EXPERIENCE_BENEFITS.length;
  if (directOffset < -half) return directOffset + EXPERIENCE_BENEFITS.length;
  return directOffset;
}

function getPositionClass(position: number) {
  const direction = position < 0 ? "before" : "after";
  return position === 0
    ? "circular-carousel__card--position-0"
    : `circular-carousel__card--${direction}-${Math.abs(position)}`;
}

export default function ExperienceBenefitCarousel() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [isFocused, setIsFocused] = useState(false);
  const showBenefit = useCallback((index: number) => {
    const total = EXPERIENCE_BENEFITS.length;
    setActiveIndex(((index % total) + total) % total);
  }, []);

  useEffect(() => {
    if (isFocused) return;
    const timer = window.setInterval(
      () => setActiveIndex((current) => (current + 1) % EXPERIENCE_BENEFITS.length),
      BENEFIT_ROTATION_MS,
    );
    return () => window.clearInterval(timer);
  }, [isFocused]);

  return (
    <div
      className="circular-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Sage Copilot benefits"
      tabIndex={0}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showBenefit(activeIndex - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          showBenefit(activeIndex + 1);
        }
      }}
    >
      <div className="circular-carousel__track" role="listbox">
        <div className="circular-carousel__frame" aria-hidden />
        <p className="circular-carousel__loading" aria-live="polite">
          Loading your experience…
        </p>

        {EXPERIENCE_BENEFITS.map((benefit, index) => {
          const position = getRelativePosition(index, activeIndex);
          const isActive = position === 0;
          return (
            <button
              key={benefit.id}
              type="button"
              role="option"
              aria-selected={isActive}
              aria-label={`${benefit.eyebrow}: ${benefit.title}`}
              className={`circular-carousel__card ${getPositionClass(position)} circular-carousel__card--distance-${Math.abs(position)}${isActive ? " circular-carousel__card--active" : ""}`}
              onClick={() => showBenefit(index)}
            >
              <span className="circular-carousel__tag">
                <span className="circular-carousel__tag-dot" aria-hidden />
                <span>{benefit.eyebrow}</span>
              </span>
              <span className="circular-carousel__copy"><strong>{benefit.title}</strong></span>
              <ExperienceBenefitPreview type={benefit.preview} />
            </button>
          );
        })}
      </div>

      <div className="circular-carousel__controls">
        <button type="button" aria-label="Previous benefit" onClick={() => showBenefit(activeIndex - 1)}>
          <ShellIcon icon={IconChevronLeft} size={16} />
        </button>
        <div className="circular-carousel__tabs" role="tablist" aria-label="Choose a benefit">
          {EXPERIENCE_BENEFITS.map((benefit, index) => (
            <button
              key={benefit.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show ${benefit.title}`}
              onClick={() => showBenefit(index)}
            />
          ))}
        </div>
        <button type="button" aria-label="Next benefit" onClick={() => showBenefit(activeIndex + 1)}>
          <ShellIcon icon={IconChevronRight} size={16} />
        </button>
      </div>
    </div>
  );
}

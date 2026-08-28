import { useCallback, useEffect, useRef, useState } from "react";
import "./liquid-text.css";

const MORPH_TIME_SECONDS = 1.5;
const COOLDOWN_TIME_SECONDS = 0.5;

type LiquidTextProps = {
  texts: readonly string[];
  ariaLabel?: string;
  className?: string;
  playOnce?: boolean;
  startDelayMs?: number;
};

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

function useMorphingText(
  texts: readonly string[],
  reducedMotion: boolean,
  playOnce: boolean,
  startDelayMs: number,
) {
  const textIndexRef = useRef(0);
  const morphRef = useRef(0);
  const cooldownRef = useRef(0);
  const timeRef = useRef(0);
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);

  const setStyles = useCallback(
    (fraction: number) => {
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (!current1 || !current2 || texts.length === 0) return;

      const safeFraction = Math.max(0.001, Math.min(1, fraction));
      const invertedFraction = 1 - safeFraction;

      current2.style.filter = `blur(${Math.min(8 / safeFraction - 8, 100)}px)`;
      current2.style.opacity = `${Math.pow(safeFraction, 0.4)}`;
      current1.style.filter = `blur(${Math.min(8 / Math.max(0.001, invertedFraction) - 8, 100)}px)`;
      current1.style.opacity = `${Math.pow(invertedFraction, 0.4)}`;
      current1.textContent = texts[textIndexRef.current % texts.length] ?? "";
      current2.textContent = texts[(textIndexRef.current + 1) % texts.length] ?? "";
    },
    [texts],
  );

  useEffect(() => {
    if (reducedMotion || texts.length < 2) return;

    let animationFrameId = 0;
    let startTimer = 0;

    const animate = (now: number) => {
      const deltaSeconds = (now - timeRef.current) / 1000;
      timeRef.current = now;
      cooldownRef.current -= deltaSeconds;

      if (cooldownRef.current <= 0) {
        morphRef.current -= cooldownRef.current;
        cooldownRef.current = 0;
        let fraction = morphRef.current / MORPH_TIME_SECONDS;

        if (fraction >= 1) {
          fraction = 1;
          cooldownRef.current = COOLDOWN_TIME_SECONDS;
        }

        setStyles(fraction);

        if (fraction === 1) {
          if (playOnce) return;
          textIndexRef.current += 1;
        }
      } else {
        morphRef.current = 0;
        if (text1Ref.current && text2Ref.current) {
          text2Ref.current.style.filter = "none";
          text2Ref.current.style.opacity = "1";
          text1Ref.current.style.filter = "none";
          text1Ref.current.style.opacity = "0";
        }
      }

      animationFrameId = window.requestAnimationFrame(animate);
    };

    startTimer = window.setTimeout(() => {
      timeRef.current = performance.now();
      animationFrameId = window.requestAnimationFrame(animate);
    }, startDelayMs);

    return () => {
      window.clearTimeout(startTimer);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [playOnce, reducedMotion, setStyles, startDelayMs, texts.length]);

  return { text1Ref, text2Ref };
}

export function LiquidText({
  texts,
  ariaLabel,
  className = "",
  playOnce = false,
  startDelayMs = 0,
}: LiquidTextProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { text1Ref, text2Ref } = useMorphingText(
    texts,
    reducedMotion,
    playOnce,
    startDelayMs,
  );
  const accessibleLabel = ariaLabel ?? texts.join(" ");

  return (
    <span
      className={["liquid-text", className].filter(Boolean).join(" ")}
      aria-label={accessibleLabel}
    >
      <span className="liquid-text__layers" aria-hidden="true">
        <span ref={text1Ref}>{texts[0] ?? ""}</span>
        <span ref={text2Ref}>{texts[1] ?? texts[0] ?? ""}</span>
      </span>
      <span className="liquid-text__static" aria-hidden="true">
        {texts.at(-1) ?? ""}
      </span>
      <svg className="liquid-text__filters" aria-hidden="true" focusable="false">
        <defs>
          <filter id="liquid-text-threshold">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </span>
  );
}

export default LiquidText;

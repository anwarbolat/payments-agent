import { useId } from "react";
import {
  IconSparkle,
  IconSparkles,
  IconSparklesFilled,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import type { BankCategoryConfidenceLevel } from "../../data/bankAccountsData";

/** Sage Copilot AI accent — green → teal → violet (Fusion mode tokens via TokensWrapper). */
const COPILOT_GRADIENT_STOPS = [
  { offset: "0%", color: "var(--mode-color-ai-stop-1)" },
  { offset: "50%", color: "var(--mode-color-ai-stop-2)" },
  { offset: "100%", color: "var(--mode-color-ai-stop-3)" },
] as const;

type CopilotSparklesVariant = "filled" | "outline" | "single";

type CopilotGradientSparklesProps = {
  variant?: CopilotSparklesVariant;
  size?: number;
};

const VARIANT_ICON: Record<CopilotSparklesVariant, TablerIcon> = {
  filled: IconSparklesFilled,
  outline: IconSparkles,
  single: IconSparkle,
};

/** Shared Copilot sparkles with the AI gradient on fill and/or stroke. */
export function CopilotGradientSparkles({
  variant = "filled",
  size = 16,
}: CopilotGradientSparklesProps) {
  const gradientId = useId().replace(/:/g, "");
  const IconComponent = VARIANT_ICON[variant];
  const paint = `url(#${gradientId})`;
  // Outline stays stroke-only so it reads lighter than the filled mark.
  const fill = variant === "outline" ? "none" : paint;

  return (
    <IconComponent
      size={size}
      stroke={1.75}
      color={paint}
      fill={fill}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          {COPILOT_GRADIENT_STOPS.map((stop) => (
            <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
          ))}
        </linearGradient>
      </defs>
    </IconComponent>
  );
}

type BankCategoryConfidenceIconProps = {
  level: BankCategoryConfidenceLevel;
  size?: number;
};

function confidenceVariant(level: BankCategoryConfidenceLevel): CopilotSparklesVariant {
  switch (level) {
    case "High":
      return "filled";
    case "Medium":
      return "outline";
    case "Low":
    default:
      return "single";
  }
}

/** Sparkle intensity maps Copilot category-match confidence. */
export default function BankCategoryConfidenceIcon({
  level,
  size = 16,
}: BankCategoryConfidenceIconProps) {
  return <CopilotGradientSparkles variant={confidenceVariant(level)} size={size} />;
}

import type { LucideIcon, LucideProps } from "lucide-react";

const DEFAULT_SIZE = 16;
/** Slightly lighter than Lucide’s default 2 — closer to modern product nav. */
const DEFAULT_STROKE = 1.75;

type ShellIconProps = {
  icon: LucideIcon;
  size?: number;
  strokeWidth?: number;
  className?: string;
} & Omit<LucideProps, "ref" | "size" | "strokeWidth" | "className">;

/**
 * Shared Lucide wrapper so the shell keeps one stroke weight and size.
 * Colour comes from CSS `currentColor` (parent text / token colour).
 */
export default function ShellIcon({
  icon: Icon,
  size = DEFAULT_SIZE,
  strokeWidth = DEFAULT_STROKE,
  className,
  ...rest
}: ShellIconProps) {
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      absoluteStrokeWidth
      className={className}
      aria-hidden
      {...rest}
    />
  );
}

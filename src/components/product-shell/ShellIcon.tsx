import type { Icon, IconProps } from "@tabler/icons-react";

const DEFAULT_SIZE = 16;
/** Slightly lighter than Tabler’s default 2 — closer to modern product nav. */
const DEFAULT_STROKE = 1.75;

type ShellIconProps = {
  icon: Icon;
  size?: number;
  /** Maps to Tabler’s `stroke` prop (kept as strokeWidth for call-site familiarity). */
  strokeWidth?: number;
  className?: string;
} & Omit<IconProps, "ref" | "size" | "stroke" | "className">;

/**
 * Shared Tabler wrapper so the shell keeps one stroke weight and size.
 * Colour comes from CSS `currentColor` (parent text / token colour).
 */
export default function ShellIcon({
  icon: IconComponent,
  size = DEFAULT_SIZE,
  strokeWidth = DEFAULT_STROKE,
  className,
  ...rest
}: ShellIconProps) {
  return (
    <IconComponent
      size={size}
      stroke={strokeWidth}
      className={className}
      aria-hidden
      {...rest}
    />
  );
}

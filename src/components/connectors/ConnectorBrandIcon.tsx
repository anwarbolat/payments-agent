import type { Icon } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { getSimpleIconBySlug } from "../../utils/simpleIconCatalogue";

type ConnectorBrandIconProps = {
  brandSlug?: string;
  fallbackIcon?: Icon;
  size?: number;
  color: string;
  title?: string;
};

/** Simple Icons brand mark for the connectors catalogue — connectors page only. */
export default function ConnectorBrandIcon({
  brandSlug,
  fallbackIcon,
  size = 28,
  color,
  title,
}: ConnectorBrandIconProps) {
  const icon = brandSlug ? getSimpleIconBySlug(brandSlug) : undefined;

  if (!icon) {
    if (!fallbackIcon) return null;
    return <ShellIcon icon={fallbackIcon} size={size} color={color} />;
  }

  return (
    <svg
      role="img"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="connector-brand-icon"
    >
      {title ? <title>{title}</title> : null}
      <path d={icon.path} fill={color} />
    </svg>
  );
}

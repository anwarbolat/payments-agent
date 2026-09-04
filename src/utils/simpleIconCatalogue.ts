import type { SimpleIcon } from "simple-icons";
import * as simpleIcons from "simple-icons";

const SIMPLE_ICON_BY_SLUG = new Map<string, SimpleIcon>();

for (const value of Object.values(simpleIcons)) {
  if (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    "path" in value &&
    "hex" in value
  ) {
    SIMPLE_ICON_BY_SLUG.set((value as SimpleIcon).slug, value as SimpleIcon);
  }
}

export function getSimpleIconBySlug(slug: string): SimpleIcon | undefined {
  return SIMPLE_ICON_BY_SLUG.get(slug);
}

import { useEffect, useState } from "react";

export type PreferredColorScheme = "light" | "dark";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function readPreferredColorScheme(): PreferredColorScheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/**
 * Follows the OS / browser colour scheme preference.
 * Like switching Figma between light and dark UI — updates live when the user changes it.
 */
export default function usePreferredColorScheme(): PreferredColorScheme {
  const [scheme, setScheme] = useState<PreferredColorScheme>(readPreferredColorScheme);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => setScheme(media.matches ? "dark" : "light");

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return scheme;
}

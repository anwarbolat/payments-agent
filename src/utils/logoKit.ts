/**
 * PROTOTYPE: Local brand marks for merchants and institutions.
 * PNGs live in public/logos/ (sourced from LogoKit for offline use).
 * Replace with an approved brand-asset pipeline in production.
 */
const LOCAL_LOGO_ASSET_VERSIONS: Record<string, string> = {
  "aldi.co.uk": "2026-08-18",
  "amazon.co.uk": "2026-08-18",
  "barclays.co.uk": "2026-08-18",
  "ee.co.uk": "2026-08-18",
  "experian.co.uk": "2026-08-26b",
  "gov.uk": "2026-08-18",
  "roseryebakery.co.uk": "2026-08-26c",
  "starlingbank.com": "2026-08-18",
};

export function getLogoKitUrl(domain: string, _size?: number) {
  // Retained for compatibility with callers that specify their rendered logo size.
  void _size;
  if (!domain) return null;
  const assetVersion = LOCAL_LOGO_ASSET_VERSIONS[domain];
  const cacheKey = assetVersion ? `?v=${assetVersion}` : "";
  return `/logos/${domain}.png${cacheKey}`;
}

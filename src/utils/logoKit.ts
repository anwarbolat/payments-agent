/**
 * PROTOTYPE: Local brand marks for merchants and institutions.
 * PNGs live in public/logos/ (sourced from LogoKit for offline use).
 * Replace with an approved brand-asset pipeline in production.
 */
export function getLogoKitUrl(domain: string, _size?: number) {
  if (!domain) return null;
  return `/logos/${domain}.png`;
}

/**
 * PROTOTYPE: LogoKit brand marks for merchants and institutions.
 * Replace with an approved brand-asset pipeline in production.
 */
export function getLogoKitUrl(domain: string, size: number) {
  const token = import.meta.env.VITE_LOGOKIT_TOKEN;
  if (!token) return null;

  const query = new URLSearchParams({
    size: String(size),
    fallback: "404",
    token,
  });

  return `https://img.logokit.com/${domain}?${query.toString()}`;
}

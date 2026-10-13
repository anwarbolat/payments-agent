import { usePagePrototypeBannerActive } from "../../context/PagePrototypeBannerContext";
import { PrototypeFormBannerContent } from "./PrototypeFormBanner";

/** Shell slot: prototype disclaimer above breadcrumbs and page chrome. */
export default function ProductShellPrototypeBanner() {
  const active = usePagePrototypeBannerActive();
  if (!active) {
    return null;
  }
  return <PrototypeFormBannerContent />;
}

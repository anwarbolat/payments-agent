import { useLayoutEffect } from "react";
import Message from "carbon-react/lib/components/message";
import { useRegisterPrototypeFormBanner } from "../../context/PagePrototypeBannerContext";
import "./prototype-form-banner.css";

/** Info banner markup — rendered at the top of the product shell route stack. */
export function PrototypeFormBannerContent() {
  return (
    <div className="prototype-form-banner" role="note">
      <Message variant="info" width="100%">
        This is a simple mock-up of an example page. It is not a suggestion for how
        this page should be designed in the product.
      </Message>
    </div>
  );
}

/**
 * Prototype disclaimer for create/edit form screens that are intentionally
 * simplified field layouts — not proposals for production page design.
 */
export default function PrototypeFormBanner() {
  const register = useRegisterPrototypeFormBanner();

  useLayoutEffect(() => register(), [register]);

  return null;
}

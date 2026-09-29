import Message from "carbon-react/lib/components/message";
import "./prototype-form-banner.css";

/**
 * Prototype disclaimer for create/edit form screens that are intentionally
 * simplified field layouts — not proposals for production page design.
 */
export default function PrototypeFormBanner() {
  return (
    <div className="prototype-form-banner" role="note">
      <Message variant="info" width="100%">
        This is a simple mock-up of an example form. It is not a suggestion for how
        this page should be designed in the product.
      </Message>
    </div>
  );
}

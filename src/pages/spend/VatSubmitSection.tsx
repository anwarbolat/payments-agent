import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import { IconSend } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";

type VatSubmitSectionProps = {
  onSubmit: () => void;
};

export default function VatSubmitSection({ onSubmit }: VatSubmitSectionProps) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <section className="vat-submit" aria-label="Submit VAT return">
      <Checkbox
        id="vat-return-confirmation"
        name="vat-return-confirmation"
        label="I confirm the information is complete and correct to the best of my knowledge."
        checked={confirmed}
        onChange={() => setConfirmed((current) => !current)}
      />
      <ButtonNext
        className="vat-submit__button"
        variantType="primary"
        size="medium"
        disabled={!confirmed}
        onClick={onSubmit}
      >
        <span className="vat-submit__button-label">
          Submit online to HMRC
          <ShellIcon icon={IconSend} size={14} />
        </span>
      </ButtonNext>
    </section>
  );
}

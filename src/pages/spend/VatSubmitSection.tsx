import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import { IconSend } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";

export default function VatSubmitSection() {
  const [confirmed, setConfirmed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="vat-submit" aria-label="Submit VAT return">
      <Checkbox
        id="vat-return-confirmation"
        name="vat-return-confirmation"
        label="I confirm the information is complete and correct to the best of my knowledge."
        checked={confirmed}
        disabled={submitted}
        onChange={() => setConfirmed((current) => !current)}
      />
      <ButtonNext
        className="vat-submit__button"
        variantType="primary"
        size="medium"
        disabled={!confirmed || submitted}
        onClick={() => setSubmitted(true)}
      >
        <span className="vat-submit__button-label">
          {submitted ? "Submitted to HMRC" : "Submit online to HMRC"}
          <ShellIcon icon={IconSend} size={14} />
        </span>
      </ButtonNext>
      {submitted ? <p className="vat-submit__success" role="status">Your Q2 VAT return has been submitted.</p> : null}
    </section>
  );
}

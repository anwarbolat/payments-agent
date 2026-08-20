import { useState } from "react";
import { IconCalculator, IconCheck, IconSparkles } from "@tabler/icons-react";
import Divider from "carbon-react/lib/components/divider";
import Link from "carbon-react/lib/components/link";
import { Option, Select } from "carbon-react/lib/components/select";
import Typography from "carbon-react/lib/components/typography";
import {
  OUTSTANDING_VAT_ACTIONS_FIRST,
  REVERSE_CHARGE_ACTION_DETAILS,
  REVERSE_CHARGE_PURCHASES,
  REVERSE_CHARGE_REVIEW_SUMMARY,
  REVERSE_CHARGE_TREATMENT_OPTIONS,
  UNASSIGNED_PAYMENT_DETAILS,
  VAT_TREATMENT_OPTIONS,
  type OutstandingVatActionsDocument,
  type VatTreatmentOption,
} from "../../data/outstandingVatActionsData";
import ShellIcon from "../product-shell/ShellIcon";

type OutstandingVatActionsCanvasContentProps = {
  action: OutstandingVatActionsDocument;
  selectedVatTreatment: string;
  onVatTreatmentChange: (value: string) => void;
  vatTreatmentSuggestion?: VatTreatmentOption;
};

export function OutstandingVatActionsCanvasContent({
  action,
  selectedVatTreatment,
  onVatTreatmentChange,
  vatTreatmentSuggestion,
}: OutstandingVatActionsCanvasContentProps) {
  const isUnassignedPayment =
    action.currentAction === OUTSTANDING_VAT_ACTIONS_FIRST.currentAction;
  const isReverseChargeApplied = action.reverseChargeApplied === true;
  const isSuggestedVatTreatment =
    vatTreatmentSuggestion != null &&
    (selectedVatTreatment === "" || vatTreatmentSuggestion.label === selectedVatTreatment);
  const [reverseChargeTreatments, setReverseChargeTreatments] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        REVERSE_CHARGE_PURCHASES.map((purchase) => [purchase.id, purchase.treatment]),
      ),
  );

  if (!isUnassignedPayment) {
    return (
      <article
        className="sage-copilot-vat-actions sage-copilot-vat-actions--next"
        aria-label={REVERSE_CHARGE_ACTION_DETAILS.title}
      >
        <div className="sage-copilot-vat-actions__table-scroll">
          <table className="sage-copilot-vat-actions__reverse-table">
            <caption className="sage-copilot-vat-actions__sr-only">
              Overseas purchases awaiting reverse-charge VAT treatment
            </caption>
            <thead>
              <tr>
                <th scope="col">Transaction</th>
                <th scope="col" className="sage-copilot-vat-actions__numeric">Qty</th>
                <th scope="col" className="sage-copilot-vat-actions__numeric">Unit price</th>
                <th scope="col" className="sage-copilot-vat-actions__numeric">VAT</th>
                <th scope="col">Country</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {REVERSE_CHARGE_PURCHASES.map((purchase) => (
                <tr key={purchase.id}>
                  <th scope="row"><Link href={`#${purchase.id}`}>{purchase.transaction}</Link></th>
                  <td className="sage-copilot-vat-actions__numeric">{purchase.quantity}</td>
                  <td className="sage-copilot-vat-actions__numeric">{purchase.unitPrice}</td>
                  <td className="sage-copilot-vat-actions__numeric">{purchase.vat}</td>
                  <td>{purchase.country}</td>
                  <td>
                    <div className="sage-copilot-vat-actions__reverse-action-control">
                      <ShellIcon icon={IconSparkles} size={16} />
                      {isReverseChargeApplied ? (
                        <span className="sage-copilot-vat-actions__reverse-action-fixed">
                          {reverseChargeTreatments[purchase.id] ?? purchase.treatment}
                        </span>
                      ) : (
                        <Select
                          id={`reverse-charge-treatment-${purchase.id}`}
                          name={`reverse-charge-treatment-${purchase.id}`}
                          aria-label={`VAT treatment for ${purchase.transaction}`}
                          inputWidth={100}
                          value={reverseChargeTreatments[purchase.id] ?? purchase.treatment}
                          onChange={(event) =>
                            setReverseChargeTreatments((current) => ({
                              ...current,
                              [purchase.id]: event.target.value,
                            }))
                          }
                        >
                          {REVERSE_CHARGE_TREATMENT_OPTIONS.map((option) => (
                            <Option key={option.id} text={option.label} value={option.label} />
                          ))}
                        </Select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="sage-copilot-vat-actions__reverse-summary">
          <section className="sage-copilot-vat-actions__summary-card" aria-label="Estimated tax impact">
            <span className="sage-copilot-vat-actions__summary-icon" aria-hidden="true">
              <ShellIcon icon={IconCalculator} size={18} />
            </span>
            <div>
              <Typography variant="small" as="p" margin={0}>Estimated tax impact</Typography>
              <Typography variant="b" as="p" margin={0}>
                {REVERSE_CHARGE_REVIEW_SUMMARY.estimatedTaxImpact}
              </Typography>
            </div>
          </section>
          <section className="sage-copilot-vat-actions__summary-card" aria-label="Confidence score">
            <span className="sage-copilot-vat-actions__summary-icon" aria-hidden="true">
              <ShellIcon icon={IconCheck} size={18} />
            </span>
            <div>
              <Typography variant="small" as="p" margin={0}>Confidence score</Typography>
              <Typography variant="b" as="p" margin={0}>
                {REVERSE_CHARGE_REVIEW_SUMMARY.confidence}
              </Typography>
            </div>
          </section>
        </div>
      </article>
    );
  }

  return (
    <article
      className="sage-copilot-vat-actions"
      aria-label={`${UNASSIGNED_PAYMENT_DETAILS.title}, ${action.remainingCount} actions remaining`}
    >
      <section className="sage-copilot-vat-actions__hero" aria-label="Payment details">
        <div className="sage-copilot-vat-actions__hero-main">
          <Typography variant="h1" as="h3" margin={0}>
            {UNASSIGNED_PAYMENT_DETAILS.businessName}
          </Typography>
          <Typography variant="p" as="p" margin={0} className="sage-copilot-vat-actions__muted">
            {UNASSIGNED_PAYMENT_DETAILS.date}
          </Typography>
          <Link href="#payment-reference">{UNASSIGNED_PAYMENT_DETAILS.paymentReference}</Link>
        </div>
        <div className="sage-copilot-vat-actions__amount-block">
          <Typography variant="small" as="p" margin={0}>Net amount</Typography>
          <Typography variant="h1" as="p" margin={0}>{UNASSIGNED_PAYMENT_DETAILS.amount}</Typography>
          <Typography variant="b" as="p" margin={0} className="sage-copilot-vat-actions__muted">
            VAT impact {UNASSIGNED_PAYMENT_DETAILS.vatImpact}
          </Typography>
        </div>
      </section>

      <Divider type="horizontal" variant="typical" mt={0} mb={0} />

      <div className="sage-copilot-vat-actions__cards">
        <section className="sage-copilot-vat-actions__card" aria-labelledby="vat-treatment-title">
          <Typography id="vat-treatment-title" variant="h2" as="h3" margin={0}>
            VAT treatment
          </Typography>
          <div
            className={`sage-copilot-vat-actions__treatment-select${
              isSuggestedVatTreatment
                ? " sage-copilot-vat-actions__treatment-select--suggested"
                : ""
            }`}
          >
            {isSuggestedVatTreatment ? (
              <span className="sage-copilot-vat-actions__treatment-suggestion" title="Suggested by Copilot">
                <ShellIcon icon={IconSparkles} size={16} />
              </span>
            ) : null}
            <Select
              id="outstanding-vat-treatment"
              name="outstanding-vat-treatment"
              label="Classification"
              value={selectedVatTreatment}
              onChange={(event) => onVatTreatmentChange(event.target.value)}
            >
              <Option text="Select" value="" />
              {VAT_TREATMENT_OPTIONS.map((option) => (
                <Option key={option.id} text={option.label} value={option.label} />
              ))}
            </Select>
          </div>
          <dl className="sage-copilot-vat-actions__totals">
            <div><dt>Subtotal</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.subtotal}</dd></div>
            <div><dt>VAT (20%)</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.vatAmount}</dd></div>
            <div className="sage-copilot-vat-actions__total">
              <dt>Total</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.total}</dd>
            </div>
          </dl>
        </section>

        <section className="sage-copilot-vat-actions__card" aria-labelledby="vat-evidence-title">
          <Typography id="vat-evidence-title" variant="h2" as="h3" margin={0}>
            Supporting evidence
          </Typography>
          <dl className="sage-copilot-vat-actions__evidence">
            <div><dt>Quote</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.quote}</dd></div>
            <div><dt>Bank statement</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.bankStatement}</dd></div>
            <div><dt>Previous payments</dt><dd>{UNASSIGNED_PAYMENT_DETAILS.previousPayments}</dd></div>
          </dl>
        </section>
      </div>
    </article>
  );
}

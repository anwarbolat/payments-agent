import { IconPlus, IconTrash } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Textbox from "carbon-react/lib/components/textbox";
import ShellIcon from "../../../components/product-shell/ShellIcon";
import {
  emptyNewInvoiceLineItem,
  formatInvoiceGbp,
  getLineItemTotal,
  type NewInvoiceLineItem,
} from "../../../data/newInvoiceFormData";

type NewInvoiceLineItemsProps = {
  lineItems: NewInvoiceLineItem[];
  subtotal: number;
  onChange: (lineItems: NewInvoiceLineItem[]) => void;
};

/**
 * Editable line item rows for New invoice — description, quantity, unit price,
 * and a calculated line total. Carbon has no line-item editor, so this is a
 * candidate pattern (closest existing reference: bank split lines).
 */
export default function NewInvoiceLineItems({
  lineItems,
  subtotal,
  onChange,
}: NewInvoiceLineItemsProps) {
  const updateLine = (index: number, patch: Partial<NewInvoiceLineItem>) => {
    onChange(lineItems.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeLine = (index: number) => {
    const next = lineItems.filter((_, i) => i !== index);
    onChange(next.length > 0 ? next : [emptyNewInvoiceLineItem()]);
  };

  return (
    <div className="new-invoice-card__body">
      <ol className="new-invoice-lines" aria-label="Line items">
        {lineItems.map((item, index) => {
          const lineNumber = index + 1;
          return (
            <li key={index} className="new-invoice-line">
              <div className="new-invoice-line__description">
                <Textbox
                  label="Description"
                  value={item.description}
                  onChange={(event) => updateLine(index, { description: event.target.value })}
                />
              </div>
              <div className="new-invoice-line__number">
                <Textbox
                  label="Quantity"
                  value={item.quantity}
                  inputMode="decimal"
                  onChange={(event) => updateLine(index, { quantity: event.target.value })}
                />
              </div>
              <div className="new-invoice-line__number">
                <Textbox
                  label="Unit price"
                  prefix="£"
                  value={item.unitPrice}
                  inputMode="decimal"
                  onChange={(event) => updateLine(index, { unitPrice: event.target.value })}
                />
              </div>
              <div className="new-invoice-line__total">
                <span className="new-invoice-line__total-label">Amount</span>
                <span className="new-invoice-line__total-value">
                  {formatInvoiceGbp(getLineItemTotal(item))}
                </span>
              </div>
              <div className="new-invoice-line__remove">
                <ButtonNext
                  variantType="tertiary"
                  size="small"
                  aria-label={`Remove line ${lineNumber}`}
                  disabled={lineItems.length <= 1}
                  onClick={() => removeLine(index)}
                >
                  <ShellIcon icon={IconTrash} size={16} />
                </ButtonNext>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="new-invoice-lines__footer">
        <ButtonNext
          variantType="tertiary"
          size="small"
          onClick={() => onChange([...lineItems, emptyNewInvoiceLineItem()])}
        >
          <ShellIcon icon={IconPlus} size={16} />
          Add line item
        </ButtonNext>
        <dl className="new-invoice-lines__subtotal">
          <dt>Subtotal</dt>
          <dd aria-live="polite">{formatInvoiceGbp(subtotal)}</dd>
        </dl>
      </div>
    </div>
  );
}

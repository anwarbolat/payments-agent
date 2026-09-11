import { IconPaperclip } from "@tabler/icons-react";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";

/** Attachment count for a transaction row — shared by every table variant. */
export default function BankTransactionAttachments({
  transaction,
}: {
  transaction: BankAccountTransaction;
}) {
  const count = transaction.attachmentCount ?? 0;

  if (count === 0) {
    return (
      <button
        type="button"
        className="bank-transaction-row__attachments-add"
        aria-label={`Add file for ${transaction.description ?? transaction.merchantName}`}
        // PROTOTYPE: upload not wired — placeholder for the intended add-attachment action.
        onClick={() => undefined}
      >
        Add file
      </button>
    );
  }

  return (
    <span className="bank-transaction-row__attachments">
      <ShellIcon icon={IconPaperclip} size={14} />
      {count}
    </span>
  );
}

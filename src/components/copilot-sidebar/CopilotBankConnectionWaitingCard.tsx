import { IconCheck } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import type { SuggestedBusinessBankAccount } from "../../data/companiesHouseData";
import "./barclays-connect-browser-mock.css";

export type BankConnectionStatusTone = "waiting" | "progress" | "success";

type CopilotBankConnectionStatusCardProps = {
  account: SuggestedBusinessBankAccount;
  tone: BankConnectionStatusTone;
  title: string;
  detail: string;
};

export function CopilotBankConnectionStatusCard({
  account,
  tone,
  title,
  detail,
}: CopilotBankConnectionStatusCardProps) {
  const label = `${title} for ${account.institution}`;

  return (
    <div
      className={`sage-copilot-bank-status sage-copilot-bank-status--${tone}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      {tone === "success" ? (
        <span className="sage-copilot-bank-status__icon" aria-hidden>
          <ShellIcon icon={IconCheck} size={18} />
        </span>
      ) : (
        // Soft activity pulse (same idea as welcome “live” status) — quieter than Carbon’s spin loaders.
        <span className="sage-copilot-bank-status__pulse" aria-hidden />
      )}
      <div className="sage-copilot-bank-status__copy">
        <p className="sage-copilot-bank-status__title">{title}</p>
        <p className="sage-copilot-bank-status__detail">{detail}</p>
      </div>
    </div>
  );
}

/** @deprecated Prefer CopilotBankConnectionStatusCard — kept as a thin waiting alias. */
export function CopilotBankConnectionWaitingCard({
  account,
}: {
  account: SuggestedBusinessBankAccount;
}) {
  return (
    <CopilotBankConnectionStatusCard
      account={account}
      tone="waiting"
      title={`Waiting for ${account.institution} connection`}
      detail={`Complete the secure connection in the ${account.institution} window to continue.`}
    />
  );
}

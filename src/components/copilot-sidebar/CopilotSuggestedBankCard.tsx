import Typography from "carbon-react/lib/components/typography";
import BankInstitutionLogo from "../bank-account/BankInstitutionLogo";
import type { SuggestedBusinessBankAccount } from "../../data/companiesHouseData";
import "../../pages/spend/bank-accounts.css";

type CopilotSuggestedBankCardProps = {
  account: SuggestedBusinessBankAccount;
};

export function CopilotSuggestedBankCard({ account }: CopilotSuggestedBankCardProps) {
  const subtitle = [
    account.accountNumber ? `Account ${account.accountNumber}` : null,
    account.sortCode ? `Sort code ${account.sortCode}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className="sage-copilot-suggested-bank"
      role="region"
      aria-label={`Suggested bank account: ${account.accountName}`}
    >
      <div className="sage-copilot-suggested-bank__header bank-accounts-page__heading">
        <BankInstitutionLogo institutionDomains={[account.logoDomain]} />
        <div className="bank-accounts-page__header-copy">
          <Typography
            variant="h3"
            as="h3"
            mb={0}
            className="agent-hub-priority-pod__title sage-copilot-suggested-bank__title"
          >
            {account.accountName}
          </Typography>
          {subtitle ? (
            <p className="bank-accounts-page__subtitle">{subtitle}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

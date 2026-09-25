import ButtonNext from "carbon-react/lib/components/button/__next__";
import Message from "carbon-react/lib/components/message";
import {
  Option,
  OptionGroupHeader,
  Select,
} from "carbon-react/lib/components/select";
import {
  IconFilePlus,
  IconSend,
} from "@tabler/icons-react";
import { BANK_ACCOUNTS } from "../../data/bankAccountsData";
import type { PeriodReviewPeriodId } from "../../data/periodReviewTransactions";
import BankAccountHeaderLogoStack from "../bank-account/BankAccountHeaderLogoStack";
import ListPageStatusControl, {
  type ListPageStatusOption,
} from "../list-page/ListPageStatusControl";
import ListPageToolbar from "../list-page/ListPageToolbar";
import SubtleMultiActionButton from "../list-page/SubtleMultiActionButton";
import ShellIcon from "../product-shell/ShellIcon";

export type PeriodReviewTab = "requires-review" | "reviewed";

const PERIOD_REVIEW_BANK_DOMAINS = BANK_ACCOUNTS.map(
  ({ institutionDomain }) => institutionDomain,
);

const EXPORT_ACTIONS = [
  { label: "Trial Balance", onClick: () => undefined },
  { label: "Quarterly Summary", onClick: () => undefined },
  { label: "Profit & Loss", onClick: () => undefined },
  { label: "Balance Sheet", onClick: () => undefined },
] as const;

type PeriodReviewChromeProps = {
  activeTab: PeriodReviewTab;
  searchQuery: string;
  receiptsOnly: boolean;
  selectedPeriod: PeriodReviewPeriodId;
  selectedCount: number;
  requiresReviewCount: number;
  reviewedCount: number;
  reviewFeedback: string | null;
  onTabChange: (tab: PeriodReviewTab) => void;
  onSearchChange: (query: string) => void;
  onReceiptsOnlyChange: (active: boolean) => void;
  onPeriodChange: (period: PeriodReviewPeriodId) => void;
  onReviewSelection: () => void;
  onFlagSelection: () => void;
  onDismissReviewFeedback: () => void;
};

export default function PeriodReviewChrome({
  activeTab,
  searchQuery,
  receiptsOnly,
  selectedPeriod,
  selectedCount,
  requiresReviewCount,
  reviewedCount,
  reviewFeedback,
  onTabChange,
  onSearchChange,
  onReceiptsOnlyChange,
  onPeriodChange,
  onReviewSelection,
  onFlagSelection,
  onDismissReviewFeedback,
}: PeriodReviewChromeProps) {
  const reviewOptions: readonly ListPageStatusOption<PeriodReviewTab>[] = [
    {
      id: "requires-review",
      label: `Requires review (${requiresReviewCount})`,
      panelId: "period-review-table-panel",
    },
    {
      id: "reviewed",
      label: `Reviewed (${reviewedCount})`,
      panelId: "period-review-table-panel",
    },
  ];

  return (
    <>
      <header className="period-review-page__header">
        <div className="period-review-page__identity">
          <div className="period-review-page__title-row">
            <BankAccountHeaderLogoStack domains={PERIOD_REVIEW_BANK_DOMAINS} />
            <h1>Period Review</h1>
          </div>
          <div className="period-review-page__metadata">
            <p>Multiple sources connected • Last synced at: 10:10am</p>
          </div>
        </div>
        <div className="period-review-page__header-actions">
          {reviewFeedback ? (
            <div className="period-review-page__success-message" role="status">
              <Message
                variant="success-subtle"
                size="medium"
                onDismiss={onDismissReviewFeedback}
              >
                {reviewFeedback}
              </Message>
            </div>
          ) : null}
          <SubtleMultiActionButton
            text="Export"
            ariaLabel="Export period review"
            actions={EXPORT_ACTIONS}
          />
          <ButtonNext variantType="secondary" size="medium">
            <ShellIcon icon={IconFilePlus} size={16} /> Add journal
          </ButtonNext>
          <ButtonNext variantType="primary" size="medium">
            <ShellIcon icon={IconSend} size={16} /> Preview and send to HMRC
          </ButtonNext>
        </div>
      </header>

      <section className="period-review-page__controls" aria-label="Transaction controls">
        <div className="period-review-page__filter-row">
          <ListPageStatusControl
            activeId={activeTab}
            ariaLabel="Review state"
            options={reviewOptions}
            onChange={onTabChange}
          />
          <ListPageToolbar
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            searchAriaLabel="Search period review transactions"
            searchExpandDirection="right"
            filterAriaLabel={receiptsOnly ? "Show all transactions" : "Show transactions with receipts"}
            settingsAriaLabel="Period review table settings"
            filterPressed={receiptsOnly}
            onFilterClick={() => onReceiptsOnlyChange(!receiptsOnly)}
          />
          <div className="period-review-page__period-select">
            <Select
              id="period-review-period"
              name="period-review-period"
              aria-label="Displaying transactions from"
              value={selectedPeriod}
              size="medium"
              onChange={(event) => onPeriodChange(event.target.value as PeriodReviewPeriodId)}
            >
              <OptionGroupHeader label="Calendar year 2026" />
              <Option value="calendar-2026-q1" text="Calendar Year 2026 (Q1) 1 Apr – 30 Jun">
                Q1 • 1 Apr – 30 Jun
              </Option>
              <Option value="calendar-2026-q2" text="Calendar Year 2026 (Q2) 1 Jul – 30 Sep">
                Q2 • 1 Jul – 30 Sep
              </Option>
              <OptionGroupHeader label="Tax year 26/27" />
              <Option value="tax-2026-ytd" text="Tax Year 26/27 (Year to date) from 6 Apr">
                Year to date • from 6 Apr
              </Option>
              <Option value="2026-q1" text="Tax Year 26/27 (Q1) 6 Apr – 5 Jul">
                Q1 • 6 Apr – 5 Jul
              </Option>
              <Option value="tax-2026-q2" text="Tax Year 26/27 (Q2) 1 Jul – 30 Sep">
                Q2 • 1 Jul – 30 Sep
              </Option>
            </Select>
          </div>
        </div>

        <div className="period-review-page__bulk-row">
          <span className="period-review-page__selection-count">
            ({selectedCount}) Item{selectedCount === 1 ? "" : "s"} selected
          </span>
          <span className="period-review-page__bulk-divider" aria-hidden="true" />
          <ButtonNext
            variantType="subtle"
            size="small"
            aria-disabled={selectedCount === 0}
            onClick={() => {
              if (selectedCount > 0) onReviewSelection();
            }}
          >
            {activeTab === "reviewed" ? "Mark as requires review" : "Mark as reviewed"}
          </ButtonNext>
          <ButtonNext
            variantType="subtle"
            size="small"
            aria-disabled={selectedCount === 0}
            onClick={() => {
              if (selectedCount > 0) onFlagSelection();
            }}
          >
            Flag
          </ButtonNext>
          {activeTab === "requires-review" ? (
            <>
              <ButtonNext variantType="subtle" size="small">Add or edit category</ButtonNext>
              <ButtonNext variantType="subtle" size="small">Set allowability</ButtonNext>
            </>
          ) : null}
        </div>
      </section>
    </>
  );
}

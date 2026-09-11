import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconChevronDown,
  IconChevronRight,
  IconFiles,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import { Accordion } from "carbon-react/lib/components/accordion";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Search from "carbon-react/lib/components/search";
import Textbox from "carbon-react/lib/components/textbox";
import { Option, Select } from "carbon-react/lib/components/select";
import {
  formatBankAmount,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import { getMatchInvoiceNumber } from "../../data/journalLedgerData";
import { MONEY_OUT_CATEGORIES } from "../../data/transactionCategoriesData";
import {
  BANK_MATCH_RECORD_TYPE_OPTIONS,
  getBankTransactionMatchCandidates,
  getInvoiceMatchTransactionCandidates,
  type BankMatchRecordType,
  type BankTransactionMatchCandidate,
} from "../../data/bankTransactionMatchesData";
import ShellIcon from "../product-shell/ShellIcon";
import MerchantIdentity from "./MerchantIdentity";
import BankTransactionSplitWorkspace from "./BankTransactionSplitWorkspace";
import type { BankTransactionSplitPost } from "./BankTransactionSplitWorkspace";
import "../copilot-sidebar/copilot-sidebar.css";
import "../../pages/spend/ask-sage-copilot.css";

type BankTransactionMatchWorkspaceProps = {
  transaction: BankAccountTransaction;
  onCancel: () => void;
  onMatch?: (references: string[]) => void;
  onSplitPost?: (split: BankTransactionSplitPost) => void;
  variant?: "match" | "split";
  /** Names the supplier the invoice is with, in place of the bank merchant. */
  invoiceContact?: string;
  /**
   * Which side of the match the row is. Working from a bank line, the screen
   * looks for the documents that explain it; working from an invoice, it looks
   * for the transaction that paid it.
   */
  subject?: "transaction" | "invoice";
  /**
   * Whether the selected records have to add up to the bank line. Books kept on
   * the Create / Match workflow reconcile to the penny; a client who simply
   * ties invoices to a payment picks the documents and no more.
   */
  requireAmountMatch?: boolean;
};

type RecordTypeFilter = BankMatchRecordType | "All record types";

/** What a leftover on a match is usually posted to, in the books' own words. */
const FEE_CATEGORY_VALUES = [
  "bank-credit-card-finance-costs",
  "accountancy-professional-fees",
  "interest-charged-on-loans",
  "other-business-expenses",
] as const;

const FEE_CATEGORIES = FEE_CATEGORY_VALUES.map(
  (value) => MONEY_OUT_CATEGORIES.find((category) => category.value === value)!.label,
);

type MatchFee = { pence: number; category: string };

function formatMatchAmount(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

function MatchCandidateLabel({ candidate }: { candidate: BankTransactionMatchCandidate }) {
  return (
    <span className="bank-match-dialog__record-label">
      <span className="bank-match-dialog__record-copy">
        <span className="bank-match-dialog__record-heading">
          <strong>{candidate.reference}</strong>
        </span>
        <span className="bank-match-dialog__record-contact">
          {candidate.contact} · {candidate.recordType}
        </span>
        <span className="bank-match-dialog__record-reason">{candidate.reason}</span>
      </span>
      <span className="bank-match-dialog__record-values">
        <strong>{formatMatchAmount(candidate.outstandingGbp)}</strong>
        <span>{candidate.date}</span>
      </span>
    </span>
  );
}

export default function BankTransactionMatchWorkspace({
  transaction,
  onCancel,
  onMatch,
  onSplitPost,
  variant = "match",
  invoiceContact,
  subject = "transaction",
  requireAmountMatch = true,
}: BankTransactionMatchWorkspaceProps) {
  const fromInvoice = subject === "invoice";
  const headingId = useId();
  const checkboxIdPrefix = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const candidates = useMemo(
    () => (subject === "invoice"
      ? getInvoiceMatchTransactionCandidates(transaction)
      : getBankTransactionMatchCandidates(transaction)),
    [subject, transaction],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [recordType, setRecordType] = useState<RecordTypeFilter>("All record types");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [differenceExpanded, setDifferenceExpanded] = useState(false);
  const [fee, setFee] = useState<MatchFee | null>(null);
  const [feeFormOpen, setFeeFormOpen] = useState(false);
  const [feeAmount, setFeeAmount] = useState("");
  const [feeCategory, setFeeCategory] = useState(FEE_CATEGORIES[0]);

  useEffect(() => {
    const workspace = closeButtonRef.current?.closest<HTMLElement>(".bank-match-workspace");
    const workspaceHost = workspace?.parentElement;
    const backgroundChildren = workspaceHost
      ? Array.from(workspaceHost.children).filter(
        (child): child is HTMLElement => child instanceof HTMLElement && child !== workspace,
      )
      : [];
    const previousInertStates = backgroundChildren.map((child) => child.inert);

    backgroundChildren.forEach((child) => {
      child.inert = true;
    });
    closeButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onCancel();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      backgroundChildren.forEach((child, index) => {
        child.inert = previousInertStates[index];
      });
    };
  }, [onCancel]);

  const visibleCandidates = candidates.filter((candidate) => {
    const matchesType = recordType === "All record types"
      || candidate.recordType === recordType;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery = !query || [
      candidate.reference,
      candidate.contact,
      candidate.recordType,
      candidate.reason,
    ].some((value) => value.toLowerCase().includes(query));
    return matchesType && matchesQuery;
  });
  const selectedCandidates = selectedIds.flatMap((selectedId) => {
    const candidate = candidates.find(({ id }) => id === selectedId);
    return candidate ? [candidate] : [];
  });
  const bankTransactionAmountPence = Math.round(Math.abs(transaction.amount) * 100);
  const selectedAmountPence = selectedCandidates.reduce((totalPence, candidate) => {
    const candidateAmountPence = Math.round(candidate.outstandingGbp * 100);
    return totalPence + (candidate.recordType === "Credit note"
      ? -candidateAmountPence
      : candidateAmountPence);
  }, 0);
  const outstandingPence = bankTransactionAmountPence - selectedAmountPence;
  // A fee closes the gap from whichever side it was left on.
  const differencePence = outstandingPence - (fee?.pence ?? 0);
  const amountsMatch = selectedCandidates.length > 0
    && (!requireAmountMatch || differencePence === 0);

  const openFeeForm = () => {
    setFeeAmount(Math.abs(outstandingPence / 100).toFixed(2));
    setFeeFormOpen(true);
  };

  const addFee = () => {
    const entered = Math.round(Number(feeAmount.replace(/[^0-9.-]/g, "")) * 100);
    if (!Number.isFinite(entered) || entered === 0) return;
    setFee({ pence: outstandingPence < 0 ? -entered : entered, category: feeCategory });
    setFeeFormOpen(false);
  };
  const differenceGuidance = differencePence === 0
    ? "The selected records match the bank transaction amount."
    : differencePence > 0
      ? `${formatMatchAmount(differencePence / 100)} remains. Select another record or adjust your selection to balance the match.`
      : `The selected amount is ${formatMatchAmount(Math.abs(differencePence) / 100)} over. Remove a record or adjust your selection to balance the match.`;
  const toggleCandidate = (candidateId: string) => {
    setSelectedIds((currentIds) => currentIds.includes(candidateId)
      ? currentIds.filter((id) => id !== candidateId)
      : [...currentIds, candidateId]);
  };
  const moneyReceived = transaction.amount >= 0;
  const workspaceHost = typeof document === "undefined"
    ? null
    : document.querySelector<HTMLElement>(".product-shell__panel");

  if (!workspaceHost) return null;

  return createPortal(
    <div
      className={variant === "split"
        ? "ask-sage ask-sage--feed-v2 bank-match-workspace bank-match-workspace--split"
        : "ask-sage ask-sage--feed-v2 bank-match-workspace"}
    >
      <section className="ask-sage__workspace" aria-labelledby={headingId}>
        <div className="ask-sage__chat-panel">
          <header className="ask-sage__task-header">
            <div className="ask-sage__task-header-leading">
              <h2 id={headingId} className="ask-sage__task-header-title">
                {variant === "split" ? "Split transaction" : "Find a match"}
              </h2>
            </div>
            <div className="ask-sage__task-header-actions">
              <button
                ref={closeButtonRef}
                type="button"
                className="ask-sage__task-header-close"
                aria-label={variant === "split"
                  ? "Close split transaction workspace"
                  : "Close matching workspace"}
                onClick={onCancel}
              >
                <ShellIcon icon={IconX} size={18} />
              </button>
            </div>
          </header>

          <div className="ask-sage__chat-row bank-match-workspace__body">
            <section
              className="bank-match-dialog__transaction bank-match-workspace__transaction"
              aria-label="Transaction to match"
            >
              <div className="bank-match-dialog__transaction-main">
                <div className="bank-match-dialog__merchant">
                  <MerchantIdentity
                    transaction={transaction}
                    contactName={invoiceContact}
                    secondaryLine={(fromInvoice
                      ? [getMatchInvoiceNumber(transaction), transaction.date]
                      : [
                        transaction.date,
                        transaction.description,
                        transaction.sourceAccountName,
                      ]).filter(Boolean).join(" · ")}
                  />
                </div>
              </div>
              <div className="bank-match-dialog__transaction-amount">
                <span>
                  <ShellIcon
                    icon={moneyReceived ? IconArrowDownLeft : IconArrowUpRight}
                    size={18}
                  />
                  {fromInvoice ? "Invoice" : moneyReceived ? "Received" : "Spent"}
                </span>
                <strong>{formatBankAmount(Math.abs(transaction.amount))}</strong>
              </div>
            </section>

            {variant === "split" ? (
              <BankTransactionSplitWorkspace
                transaction={transaction}
                onCancel={onCancel}
                onPost={(split) => onSplitPost?.(split)}
              />
            ) : (
              <>
                <div className="bank-match-workspace__content bank-match-workspace__content--with-selection">
              <section className="bank-match-workspace__panel bank-match-workspace__matching-panel">
                <div className="bank-match-workspace__panel-scroll">
                  <div className="sage-copilot-data-canvas__content bank-match-dialog__workspace">
                    <h2 className="bank-match-workspace__section-heading">
                      {fromInvoice ? "Matching transactions" : "Matching records"}
                    </h2>
                    <div className="bank-match-dialog__intro">
                      <p>
                        {fromInvoice
                          ? "Search and select the bank transaction that paid this invoice."
                          : requireAmountMatch
                            ? "Search and select one or more records to match with this transaction."
                            : "Search and select the invoices this payment covers."}
                      </p>
                    </div>

                    <div className="bank-match-dialog__controls" role="search">
                      <Search
                        label="Search"
                        size="medium"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        searchButtonAriaLabel="Search matching records"
                        maxWidth="100%"
                        mb={0}
                      />
                      {fromInvoice ? null : (
                        <Select
                          label="Record type"
                          value={recordType}
                          onChange={(event) =>
                            setRecordType(event.target.value as RecordTypeFilter)}
                          size="medium"
                        >
                          {BANK_MATCH_RECORD_TYPE_OPTIONS.map((option) => (
                            <Option key={option} text={option} value={option} />
                          ))}
                        </Select>
                      )}
                    </div>

                    {visibleCandidates.length > 0 ? (
                      <div className="bank-match-dialog__results">
                        <fieldset>
                          <legend>
                            {fromInvoice
                              ? "Suggested transactions found by Copilot"
                              : "Suggested records found by Copilot"}
                          </legend>
                          {visibleCandidates.map((candidate) => (
                            <div
                              key={candidate.id}
                              className="bank-match-dialog__record"
                              data-selected={selectedIds.includes(candidate.id) ? "true" : "false"}
                            >
                              <Checkbox
                                id={`${checkboxIdPrefix}-${candidate.id}`}
                                name={`bank-match-${transaction.id}`}
                                value={candidate.id}
                                size="small"
                                labelSpacing={2}
                                labelWidth={100}
                                checked={selectedIds.includes(candidate.id)}
                                onChange={() => toggleCandidate(candidate.id)}
                                label={<MatchCandidateLabel candidate={candidate} />}
                              />
                            </div>
                          ))}
                        </fieldset>
                      </div>
                    ) : (
                      <div className="bank-match-dialog__empty" role="status">
                        <span aria-hidden="true"><ShellIcon icon={IconSearch} size={24} /></span>
                        <h3>No matching records</h3>
                        <p>Try a different search or show all record types.</p>
                        <ButtonNext
                          type="button"
                          size="medium"
                          variant="default"
                          variantType="subtle"
                          onClick={() => {
                            setSearchQuery("");
                            setRecordType("All record types");
                          }}
                        >
                          Clear search and filters
                        </ButtonNext>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <aside
                className="bank-match-workspace__panel bank-match-workspace__selection-panel"
                aria-label={fromInvoice ? "Selected transactions" : "Selected records"}
              >
                <div className="bank-match-workspace__panel-scroll">
                  <section className="bank-match-workspace__selection" aria-live="polite">
                    {selectedCandidates.length > 0 ? (
                      <>
                        <h2 className="bank-match-workspace__section-heading">
                          {fromInvoice ? "Selected transactions" : "Selected records"}
                        </h2>
                        <div className="bank-match-workspace__selected-records">
                          {selectedCandidates.map((candidate) => (
                            <div key={candidate.id} className="bank-match-workspace__selected-record">
                              <span>
                                <strong>{candidate.reference}</strong>
                                <small>{candidate.contact} · {candidate.recordType}</small>
                              </span>
                              <strong>{formatMatchAmount(candidate.outstandingGbp)}</strong>
                            </div>
                          ))}
                        </div>
                        {requireAmountMatch ? (
                        <div className="bank-match-workspace__difference-accordion">
                          <Accordion
                            title={(
                              <span className="bank-match-workspace__difference-accordion-title">
                                <ShellIcon
                                  icon={differenceExpanded ? IconChevronDown : IconChevronRight}
                                  size={18}
                                />
                                If needed, resolve the difference
                              </span>
                            )}
                            size="small"
                            borders="none"
                            expanded={differenceExpanded}
                            onChange={(_event, isExpanded) => {
                              setDifferenceExpanded(isExpanded);
                            }}
                          >
                            <p>{differenceGuidance}</p>
                          </Accordion>
                        </div>
                        ) : null}
                        {requireAmountMatch ? (
                        <dl className="bank-match-workspace__match-summary">
                          <div>
                            <dt>{fromInvoice ? "Invoice amount:" : "Bank transaction amount:"}</dt>
                            <dd>{formatMatchAmount(bankTransactionAmountPence / 100)}</dd>
                          </div>
                          <div>
                            <dt>
                              {fromInvoice ? "Selected transactions:" : "Selected amount:"}
                            </dt>
                            <dd>{formatMatchAmount(selectedAmountPence / 100)}</dd>
                          </div>
                          {fee ? (
                            <div className="bank-match-workspace__match-summary-fee">
                              <dt>
                                Fees or charges:
                                <small>{fee.category}</small>
                              </dt>
                              <dd>
                                {formatMatchAmount(fee.pence / 100)}
                                <button
                                  type="button"
                                  className="bank-match-workspace__fee-remove"
                                  onClick={() => setFee(null)}
                                >
                                  Remove
                                </button>
                              </dd>
                            </div>
                          ) : null}
                          <div>
                            <dt>Difference:</dt>
                            <dd>{formatMatchAmount(differencePence / 100)}</dd>
                          </div>
                        </dl>
                        ) : null}
                        {requireAmountMatch && !fee ? (
                          feeFormOpen ? (
                            <div className="bank-match-workspace__fee-form">
                              <Textbox
                                label="Fees or charges"
                                value={feeAmount}
                                onChange={(event) => setFeeAmount(event.target.value)}
                                prefix="£"
                                size="small"
                                mb={0}
                              />
                              <Select
                                label="Post to"
                                value={feeCategory}
                                onChange={(event) => setFeeCategory(event.target.value)}
                                size="small"
                                listPlacement="bottom-start"
                                mb={0}
                              >
                                {FEE_CATEGORIES.map((option) => (
                                  <Option key={option} text={option} value={option} />
                                ))}
                              </Select>
                              <div className="bank-match-workspace__fee-form-actions">
                                <ButtonNext
                                  type="button"
                                  size="small"
                                  variantType="primary"
                                  onClick={addFee}
                                >
                                  Add
                                </ButtonNext>
                                <ButtonNext
                                  type="button"
                                  size="small"
                                  variant="default"
                                  variantType="subtle"
                                  onClick={() => setFeeFormOpen(false)}
                                >
                                  Cancel
                                </ButtonNext>
                              </div>
                            </div>
                          ) : (
                            <div className="bank-match-workspace__fee-action">
                              <ButtonNext
                                type="button"
                                size="small"
                                variant="default"
                                variantType="tertiary"
                                onClick={openFeeForm}
                              >
                                Add fees or charges
                              </ButtonNext>
                            </div>
                          )
                        ) : null}
                      </>
                    ) : (
                      <div
                        className="bank-match-dialog__empty bank-match-workspace__selection-empty"
                        role="status"
                      >
                        <span aria-hidden="true"><ShellIcon icon={IconFiles} size={24} /></span>
                        <h3>
                          {fromInvoice ? "No transaction selected" : "No records selected"}
                        </h3>
                        <p>
                          {fromInvoice
                            ? "Select the transaction that paid this invoice to add it here."
                            : "Select one or more matching records to add them here."}
                        </p>
                      </div>
                    )}
                  </section>
                </div>
              </aside>
                </div>

                <footer className="bank-match-dialog__footer">
                  <div className="bank-match-dialog__footer-actions">
                    <ButtonNext
                      type="button"
                      size="medium"
                      variant="default"
                      variantType="subtle"
                      onClick={onCancel}
                    >
                      Cancel
                    </ButtonNext>
                    <ButtonNext
                      type="button"
                      size="medium"
                      variantType="primary"
                      disabled={!amountsMatch}
                      onClick={() => {
                        if (!amountsMatch) return;
                        onMatch?.(selectedCandidates.map((candidate) => (fromInvoice
                          ? [
                            candidate.reference,
                            candidate.date,
                            formatMatchAmount(candidate.outstandingGbp),
                          ].join(" · ")
                          : candidate.reference)));
                      }}
                    >
                      {fromInvoice ? "Match invoice" : "Match transaction"}
                    </ButtonNext>
                  </div>
                </footer>
              </>
            )}
          </div>
        </div>
      </section>
    </div>,
    workspaceHost,
  );
}

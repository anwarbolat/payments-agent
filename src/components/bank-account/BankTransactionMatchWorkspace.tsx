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
import { Option, Select } from "carbon-react/lib/components/select";
import {
  formatBankAmount,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import {
  BANK_MATCH_RECORD_TYPE_OPTIONS,
  getBankTransactionMatchCandidates,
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
};

type RecordTypeFilter = BankMatchRecordType | "All record types";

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
}: BankTransactionMatchWorkspaceProps) {
  const headingId = useId();
  const checkboxIdPrefix = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const candidates = useMemo(
    () => getBankTransactionMatchCandidates(transaction),
    [transaction],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [recordType, setRecordType] = useState<RecordTypeFilter>("All record types");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [differenceExpanded, setDifferenceExpanded] = useState(false);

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
  const differencePence = bankTransactionAmountPence - selectedAmountPence;
  const amountsMatch = selectedCandidates.length > 0 && differencePence === 0;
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
                    secondaryLine={[
                      transaction.date,
                      transaction.description,
                      transaction.sourceAccountName,
                    ].filter(Boolean).join(" · ")}
                  />
                </div>
              </div>
              <div className="bank-match-dialog__transaction-amount">
                <span>
                  <ShellIcon
                    icon={moneyReceived ? IconArrowDownLeft : IconArrowUpRight}
                    size={18}
                  />
                  {moneyReceived ? "Received" : "Spent"}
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
                    <h2 className="bank-match-workspace__section-heading">Matching records</h2>
                    <div className="bank-match-dialog__intro">
                      <p>Search and select one or more records to match with this transaction.</p>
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
                      <Select
                        label="Record type"
                        value={recordType}
                        onChange={(event) => setRecordType(event.target.value as RecordTypeFilter)}
                        size="medium"
                      >
                        {BANK_MATCH_RECORD_TYPE_OPTIONS.map((option) => (
                          <Option key={option} text={option} value={option} />
                        ))}
                      </Select>
                    </div>

                    {visibleCandidates.length > 0 ? (
                      <div className="bank-match-dialog__results">
                        <fieldset>
                          <legend>Suggested records found by Copilot</legend>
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
                aria-label="Selected records"
              >
                <div className="bank-match-workspace__panel-scroll">
                  <section className="bank-match-workspace__selection" aria-live="polite">
                    {selectedCandidates.length > 0 ? (
                      <>
                        <h2 className="bank-match-workspace__section-heading">Selected records</h2>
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
                        <dl className="bank-match-workspace__match-summary">
                          <div>
                            <dt>Bank transaction amount:</dt>
                            <dd>{formatMatchAmount(bankTransactionAmountPence / 100)}</dd>
                          </div>
                          <div>
                            <dt>Selected amount:</dt>
                            <dd>{formatMatchAmount(selectedAmountPence / 100)}</dd>
                          </div>
                          <div>
                            <dt>Difference:</dt>
                            <dd>{formatMatchAmount(differencePence / 100)}</dd>
                          </div>
                        </dl>
                      </>
                    ) : (
                      <div
                        className="bank-match-dialog__empty bank-match-workspace__selection-empty"
                        role="status"
                      >
                        <span aria-hidden="true"><ShellIcon icon={IconFiles} size={24} /></span>
                        <h3>No records selected</h3>
                        <p>Select one or more matching records to add them here.</p>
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
                        onMatch?.(selectedCandidates.map(({ reference }) => reference));
                      }}
                    >
                      Match transaction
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

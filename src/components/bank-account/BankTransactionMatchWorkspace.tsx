import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBuildingBank,
  IconCalendar,
  IconSearch,
  IconSparkles,
  IconX,
} from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { RadioButton, RadioButtonGroup } from "carbon-react/lib/components/radio-button";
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
import "../copilot-sidebar/copilot-sidebar.css";
import "../../pages/spend/ask-sage-copilot.css";

type BankTransactionMatchWorkspaceProps = {
  transaction: BankAccountTransaction;
  onCancel: () => void;
  onMatch: (reference: string) => void;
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
          {candidate.suggested ? (
            <span className="bank-match-dialog__suggested-pill">
              <ShellIcon icon={IconSparkles} size={14} />
              Suggested
            </span>
          ) : null}
        </span>
        <span className="bank-match-dialog__record-contact">
          {candidate.contact} · {candidate.recordType}
        </span>
        <span className="bank-match-dialog__record-reason">{candidate.reason}</span>
      </span>
      <span className="bank-match-dialog__record-values">
        <strong>{formatMatchAmount(candidate.outstandingGbp)}</strong>
        <span>{candidate.date} · {formatMatchAmount(candidate.totalGbp)} total</span>
      </span>
    </span>
  );
}

export default function BankTransactionMatchWorkspace({
  transaction,
  onCancel,
  onMatch,
}: BankTransactionMatchWorkspaceProps) {
  const headingId = useId();
  const radioIdPrefix = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const candidates = useMemo(
    () => getBankTransactionMatchCandidates(transaction),
    [transaction],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [recordType, setRecordType] = useState<RecordTypeFilter>("All record types");
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    closeButtonRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onCancel();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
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
  const selectedCandidate = candidates.find(({ id }) => id === selectedId);
  const moneyReceived = transaction.amount >= 0;
  const workspaceHost = typeof document === "undefined"
    ? null
    : document.querySelector<HTMLElement>(".product-shell__panel");

  if (!workspaceHost) return null;

  return createPortal(
    <div className="ask-sage ask-sage--feed-v2 bank-match-workspace">
      <section className="ask-sage__workspace" aria-labelledby={headingId}>
        <div className="ask-sage__chat-panel">
          <header className="ask-sage__task-header">
            <div className="ask-sage__task-header-leading">
              <h2 id={headingId} className="ask-sage__task-header-title">
                Find a match for {transaction.merchantName}
              </h2>
            </div>
            <div className="ask-sage__task-header-actions">
              <button
                ref={closeButtonRef}
                type="button"
                className="ask-sage__task-header-close"
                aria-label="Close matching workspace"
                onClick={onCancel}
              >
                <ShellIcon icon={IconX} size={18} />
              </button>
            </div>
          </header>

          <div className="ask-sage__chat-row ask-sage__chat-row--with-canvas">
            <aside
              className="sage-copilot-chat-column sage-copilot-chat-column--canvas-open bank-match-workspace__context"
              aria-label="Transaction context"
            >
              <div className="bank-match-workspace__context-scroll">
                <section className="bank-match-dialog__transaction" aria-label="Transaction to match">
                  <div className="bank-match-dialog__transaction-main">
                    <div className="bank-match-dialog__merchant">
                      <MerchantIdentity transaction={transaction} />
                    </div>
                    <div className="bank-match-dialog__transaction-meta">
                      <span>
                        <ShellIcon icon={IconCalendar} size={16} />
                        {transaction.date}
                      </span>
                      {transaction.sourceAccountName ? (
                        <span>
                          <ShellIcon icon={IconBuildingBank} size={16} />
                          {transaction.sourceAccountName}
                        </span>
                      ) : null}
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

                <div className="bank-match-workspace__guidance">
                  <h3>Match this transaction</h3>
                  <p>
                    Choose the record that belongs with this bank transaction. Suggested records
                    are ranked using the contact, amount and transaction date.
                  </p>
                </div>

                <section className="bank-match-workspace__selection" aria-live="polite">
                  <h3>Selected record</h3>
                  {selectedCandidate ? (
                    <div className="bank-match-workspace__selected-record">
                      <span>
                        <strong>{selectedCandidate.reference}</strong>
                        <small>{selectedCandidate.contact} · {selectedCandidate.recordType}</small>
                      </span>
                      <strong>{formatMatchAmount(selectedCandidate.outstandingGbp)}</strong>
                    </div>
                  ) : (
                    <p>No record selected yet. Select one from the matching canvas.</p>
                  )}
                </section>
              </div>
            </aside>

            <div
              className="sage-copilot-invoice-canvas sage-copilot-data-canvas bank-match-workspace__canvas"
              data-mobile="false"
            >
              <div
                className="sage-copilot-canvas sage-copilot-invoice-canvas__panel bank-match-workspace__canvas-panel"
                data-mobile="false"
                data-fullscreen="true"
              >
                <header className="sage-copilot-invoice-canvas__header">
                  <div className="sage-copilot-canvas__header-row bank-match-workspace__canvas-header-row">
                    <h2 className="sage-copilot-canvas__title">Matching records</h2>
                  </div>
                </header>

                <div className="sage-copilot-invoice-canvas__body bank-match-workspace__canvas-body">
                  <main className="sage-copilot-data-canvas__content bank-match-dialog__workspace">
                    <div className="bank-match-dialog__intro">
                      <p>Search and select one record to match with this transaction.</p>
                    </div>

                    <div className="bank-match-dialog__controls" role="search">
                      <Search
                        label="Search"
                        size="small"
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
                        size="small"
                      >
                        {BANK_MATCH_RECORD_TYPE_OPTIONS.map((option) => (
                          <Option key={option} text={option} value={option} />
                        ))}
                      </Select>
                    </div>

                    {visibleCandidates.length > 0 ? (
                      <div className="bank-match-dialog__results">
                        <RadioButtonGroup
                          name={`bank-match-${transaction.id}`}
                          legend={`Matching records (${visibleCandidates.length})`}
                          value={selectedId}
                          size="small"
                          onChange={(event) => setSelectedId(event.target.value)}
                        >
                          {visibleCandidates.map((candidate) => (
                            <div
                              key={candidate.id}
                              className="bank-match-dialog__record"
                              data-selected={selectedId === candidate.id ? "true" : "false"}
                            >
                              <RadioButton
                                id={`${radioIdPrefix}-${candidate.id}`}
                                value={candidate.id}
                                label={<MatchCandidateLabel candidate={candidate} />}
                              />
                            </div>
                          ))}
                        </RadioButtonGroup>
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
                  </main>
                </div>

                <footer className="bank-match-dialog__footer">
                  <span className="bank-match-dialog__selection-summary" aria-live="polite">
                    {selectedCandidate
                      ? `${selectedCandidate.reference} selected`
                      : "Select a record to continue"}
                  </span>
                  <div className="bank-match-dialog__footer-actions">
                    <ButtonNext
                      type="button"
                      size="medium"
                      variantType="primary"
                      disabled={!selectedCandidate}
                      onClick={() => selectedCandidate && onMatch(selectedCandidate.reference)}
                    >
                      Match transaction
                    </ButtonNext>
                  </div>
                </footer>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>,
    workspaceHost,
  );
}

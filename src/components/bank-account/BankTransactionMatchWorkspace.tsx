import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  IconArrowLeft,
  IconChevronLeft,
  IconChevronRight,
  IconListCheck,
  IconSearch,
  IconX,
} from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Textbox from "carbon-react/lib/components/textbox";
import { Option, Select } from "carbon-react/lib/components/select";
import {
  formatBankAmount,
  type BankAccountTransaction,
} from "../../data/bankAccountsData";
import {
  BANK_MATCH_RECORD_TYPE_OPTIONS,
  getBankSuggestedMatchCount,
  getBankTransactionMatchCandidates,
  getBankTransactionMatchDocument,
  type BankMatchRecordType,
  type BankTransactionMatchCandidate,
} from "../../data/bankTransactionMatchesData";
import InvoiceDocumentView from "../invoice-document/InvoiceDocumentView";
import ShellIcon from "../product-shell/ShellIcon";
import MerchantIdentity from "./MerchantIdentity";
import BankTransactionSplitWorkspace from "./BankTransactionSplitWorkspace";
import type { BankTransactionSplitPost } from "./BankTransactionSplitWorkspace";
import "../copilot-sidebar/copilot-sidebar.css";
import "../../pages/spend/ask-sage-copilot.css";

type BankTransactionMatchWorkspaceProps = {
  transaction: BankAccountTransaction;
  onCancel: () => void;
  onPostMatch?: (match: BankTransactionMatchPost) => void;
  onSplitPost?: (split: BankTransactionSplitPost) => void;
  variant?: "match" | "split";
};

type RecordTypeFilter = BankMatchRecordType | "All record types";

export type BankMatchResolution = "part-payment" | "payment-on-account" | "adjustment";

export type BankTransactionMatchPost = {
  references: string[];
  contact: string;
  resolution?: BankMatchResolution;
};

const MATCH_RESOLUTION_LABELS: Record<BankMatchResolution, string> = {
  "part-payment": "Part payment",
  "payment-on-account": "Payment on account",
  adjustment: "Fee or adjustment",
};

function formatMatchAmount(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);
}

function MatchCandidateLabel({ candidate }: { candidate: BankTransactionMatchCandidate }) {
  return (
    <span className="bank-match-dialog__record-label">
      <strong className="bank-match-dialog__record-reference">
        {candidate.reference}
      </strong>
      <strong className="bank-match-dialog__record-amount">
        {formatMatchAmount(candidate.outstandingGbp)}
      </strong>
      <span className="bank-match-dialog__record-contact">
        {candidate.contact} · {candidate.recordType}
      </span>
      <span className="bank-match-dialog__record-date">{candidate.date}</span>
      {candidate.suggested ? (
        <span className="bank-match-dialog__record-reason">
          <span>{candidate.reason}</span>
        </span>
      ) : null}
    </span>
  );
}

export default function BankTransactionMatchWorkspace({
  transaction,
  onCancel,
  onPostMatch,
  onSplitPost,
  variant = "match",
}: BankTransactionMatchWorkspaceProps) {
  const headingId = useId();
  const checkboxIdPrefix = useId();
  const previewDocumentId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previewBackButtonRef = useRef<HTMLButtonElement>(null);
  const previewTriggerRef = useRef<HTMLButtonElement | null>(null);
  const matchingPanelScrollRef = useRef<HTMLDivElement>(null);
  const matchingPanelScrollTopRef = useRef(0);
  const candidates = useMemo(
    () => getBankTransactionMatchCandidates(transaction),
    [transaction],
  );
  const suggestedMatchCount = getBankSuggestedMatchCount(transaction);
  const suggestedCandidates = candidates.filter(({ suggested }) => suggested);
  const [searchQuery, setSearchQuery] = useState("");
  const [recordType, setRecordType] = useState<RecordTypeFilter>("All record types");
  const [selectedIds, setSelectedIds] = useState<string[]>(() => (
    suggestedCandidates.length === 1 ? [suggestedCandidates[0].id] : []
  ));
  const [previewCandidateId, setPreviewCandidateId] = useState<string | null>(null);
  const [resolutionOverride, setResolutionOverride] = useState<BankMatchResolution | null>(null);

  const closeDocumentPreview = useCallback(() => {
    setPreviewCandidateId(null);
    window.requestAnimationFrame(() => {
      if (matchingPanelScrollRef.current) {
        matchingPanelScrollRef.current.scrollTop = matchingPanelScrollTopRef.current;
      }
      previewTriggerRef.current?.focus();
    });
  }, []);

  const openDocumentPreview = (
    candidateId: string,
    trigger: HTMLButtonElement,
  ) => {
    matchingPanelScrollTopRef.current = matchingPanelScrollRef.current?.scrollTop ?? 0;
    previewTriggerRef.current = trigger;
    setPreviewCandidateId(candidateId);
  };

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

    return () => {
      backgroundChildren.forEach((child, index) => {
        child.inert = previousInertStates[index];
      });
    };
  }, [onCancel]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (previewCandidateId) {
        closeDocumentPreview();
        return;
      }
      onCancel();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [closeDocumentPreview, onCancel, previewCandidateId]);

  useEffect(() => {
    if (previewCandidateId) previewBackButtonRef.current?.focus();
  }, [previewCandidateId]);

  const isManualSearch = Boolean(searchQuery.trim()) || recordType !== "All record types";
  const visibleCandidates = candidates.filter((candidate) => {
    const matchesType = recordType === "All record types"
      || candidate.recordType === recordType;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery = !query || [
      candidate.reference,
      candidate.contact,
      candidate.recordType,
      candidate.reason,
      candidate.outstandingGbp.toFixed(2),
      formatMatchAmount(candidate.outstandingGbp),
    ].some((value) => value.toLowerCase().includes(query));
    return matchesType && matchesQuery && (isManualSearch || candidate.suggested);
  });
  const selectedCandidates = selectedIds.flatMap((selectedId) => {
    const candidate = candidates.find(({ id }) => id === selectedId);
    return candidate ? [candidate] : [];
  });
  const previewCandidate = candidates.find(({ id }) => id === previewCandidateId) ?? null;
  const previewCandidateIndex = previewCandidate
    ? visibleCandidates.findIndex(({ id }) => id === previewCandidate.id)
    : -1;
  const previousPreviewCandidate = previewCandidateIndex > 0
    ? visibleCandidates[previewCandidateIndex - 1]
    : null;
  const nextPreviewCandidate = previewCandidateIndex >= 0
    && previewCandidateIndex < visibleCandidates.length - 1
    ? visibleCandidates[previewCandidateIndex + 1]
    : null;
  const previewDocument = previewCandidate
    ? getBankTransactionMatchDocument(transaction, previewCandidate)
    : null;
  const bankTransactionAmountPence = Math.round(Math.abs(transaction.amount) * 100);
  const selectedAmountPence = selectedCandidates.reduce((totalPence, candidate) => {
    const candidateAmountPence = Math.round(candidate.outstandingGbp * 100);
    return totalPence + (candidate.recordType === "Credit note"
      ? -candidateAmountPence
      : candidateAmountPence);
  }, 0);
  const differencePence = bankTransactionAmountPence - selectedAmountPence;
  const absoluteDifferencePence = Math.abs(differencePence);
  const suggestedResolution: BankMatchResolution | "" = differencePence === 0
    ? ""
    : absoluteDifferencePence <= 500
      ? "adjustment"
      : differencePence > 0
        ? "payment-on-account"
        : "part-payment";
  const resolution = differencePence === 0
    ? ""
    : resolutionOverride ?? suggestedResolution;
  const resolutionOptions: BankMatchResolution[] = differencePence > 0
    ? ["payment-on-account", "adjustment"]
    : ["part-payment", "adjustment"];
  const canPost = selectedCandidates.length > 0
    && (differencePence === 0 || Boolean(resolution));
  const differenceLabel = differencePence > 0
    ? `${formatMatchAmount(differencePence / 100)} left to match`
    : `Selected records are ${formatMatchAmount(absoluteDifferencePence / 100)} over`;

  const toggleCandidate = (candidateId: string) => {
    setResolutionOverride(null);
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
                {variant === "split"
                  ? "Split transaction"
                  : suggestedMatchCount > 0
                    ? "Review match"
                    : "Find match"}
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
                  <MerchantIdentity transaction={transaction} />
                </div>
              </div>
              <div className="bank-match-dialog__transaction-amount">
                <strong>{formatBankAmount(Math.abs(transaction.amount))}</strong>
                <span>
                  {moneyReceived ? "Received" : "Spent"} on {transaction.date}
                </span>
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
                <div
                  className={previewCandidate && previewDocument
                    ? "bank-match-workspace__content bank-match-workspace__content--with-selection bank-match-workspace__content--document-open"
                    : "bank-match-workspace__content bank-match-workspace__content--with-selection"}
                >
              <section className="bank-match-workspace__panel bank-match-workspace__matching-panel">
                <div ref={matchingPanelScrollRef} className="bank-match-workspace__panel-scroll">
                  {previewCandidate && previewDocument ? (
                    <section
                      className="bank-match-workspace__document-preview"
                      aria-label={`${previewCandidate.reference} document preview`}
                    >
                      <header className="bank-match-workspace__document-toolbar">
                        <button
                          ref={previewBackButtonRef}
                          type="button"
                          className="bank-match-workspace__document-back"
                          onClick={closeDocumentPreview}
                        >
                          <ShellIcon icon={IconArrowLeft} size={16} />
                          <span>Back to records</span>
                        </button>
                        <span
                          className="bank-match-workspace__document-title"
                          aria-live="polite"
                        >
                          <strong className="bank-match-dialog__record-reference">
                            {previewCandidate.reference}
                          </strong>
                          <span>{previewCandidate.recordType}</span>
                        </span>
                        <span className="bank-match-workspace__document-actions">
                          {visibleCandidates.length > 1 ? (
                            <span
                              className="bank-match-workspace__document-navigation"
                              aria-label="Document preview navigation"
                            >
                              <button
                                type="button"
                                aria-label={previousPreviewCandidate
                                  ? `View previous record, ${previousPreviewCandidate.reference}`
                                  : "No previous record"}
                                aria-controls={previewDocumentId}
                                disabled={!previousPreviewCandidate}
                                onClick={() => {
                                  if (previousPreviewCandidate) {
                                    setPreviewCandidateId(previousPreviewCandidate.id);
                                  }
                                }}
                              >
                                <ShellIcon icon={IconChevronLeft} size={16} />
                              </button>
                              <span aria-label={`Record ${previewCandidateIndex + 1} of ${visibleCandidates.length}`}>
                                {previewCandidateIndex + 1} of {visibleCandidates.length}
                              </span>
                              <button
                                type="button"
                                aria-label={nextPreviewCandidate
                                  ? `View next record, ${nextPreviewCandidate.reference}`
                                  : "No next record"}
                                aria-controls={previewDocumentId}
                                disabled={!nextPreviewCandidate}
                                onClick={() => {
                                  if (nextPreviewCandidate) {
                                    setPreviewCandidateId(nextPreviewCandidate.id);
                                  }
                                }}
                              >
                                <ShellIcon icon={IconChevronRight} size={16} />
                              </button>
                            </span>
                          ) : null}
                          <span className="bank-match-workspace__document-select">
                            <Checkbox
                              id={`${checkboxIdPrefix}-${previewCandidate.id}-preview`}
                              name={`bank-match-${transaction.id}`}
                              value={previewCandidate.id}
                              size="small"
                              labelSpacing={1}
                              checked={selectedIds.includes(previewCandidate.id)}
                              onChange={() => toggleCandidate(previewCandidate.id)}
                              label="Select record"
                            />
                          </span>
                        </span>
                      </header>
                      <div
                        id={previewDocumentId}
                        className="bank-match-workspace__document-body"
                      >
                        <InvoiceDocumentView invoice={previewDocument} />
                      </div>
                    </section>
                  ) : (
                    <div className="sage-copilot-data-canvas__content bank-match-dialog__workspace">
                      <h2 className="bank-match-workspace__section-heading">
                        {suggestedMatchCount > 0 ? "Select one or more records" : "Find a record"}
                      </h2>
                      {suggestedMatchCount === 0 ? (
                        <div className="bank-match-dialog__intro">
                          <p>Search for a record to match.</p>
                        </div>
                      ) : null}

                      <div className="bank-match-dialog__controls" role="search">
                        <Textbox
                          label="Search records"
                          size="medium"
                          value={searchQuery}
                          onChange={(event) => setSearchQuery(event.target.value)}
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
                            <legend>
                              {isManualSearch ? "Matching records" : "Suggested by Copilot"}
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
                                <button
                                  className="bank-match-workspace__view-record bank-match-dialog__view-record"
                                  type="button"
                                  aria-label={`View ${candidate.reference} document`}
                                  onClick={(event) => {
                                    openDocumentPreview(candidate.id, event.currentTarget);
                                  }}
                                >
                                  View
                                </button>
                              </div>
                            ))}
                          </fieldset>
                        </div>
                      ) : (
                        <div className="bank-match-dialog__empty" role="status">
                          <span aria-hidden="true"><ShellIcon icon={IconSearch} size={24} /></span>
                          <h3>{isManualSearch ? "No matching records" : "No suggested match"}</h3>
                          <p>
                            {isManualSearch
                              ? "Try a different search or show all record types."
                              : "Search by contact, reference or amount to find a record."}
                          </p>
                          {isManualSearch ? (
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
                          ) : null}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {previewCandidate && previewDocument ? null : (
                <aside
                  className="bank-match-workspace__panel bank-match-workspace__selection-panel"
                  aria-label="Selected records"
                >
                <div className="bank-match-workspace__panel-scroll">
                  <section className="bank-match-workspace__selection" aria-live="polite">
                    {selectedCandidates.length > 0 ? (
                      <>
                        <h2 className="bank-match-workspace__section-heading">
                          Selected records ({selectedCandidates.length})
                        </h2>
                        <div className="bank-match-workspace__selected-records">
                          {selectedCandidates.map((candidate) => (
                            <div key={candidate.id} className="bank-match-workspace__selected-record-group">
                              <div className="bank-match-workspace__selected-record">
                                <button
                                  type="button"
                                  className="bank-match-workspace__remove-record"
                                  aria-label={`Remove ${candidate.reference} from selected records`}
                                  onClick={() => toggleCandidate(candidate.id)}
                                >
                                  <ShellIcon icon={IconX} size={16} />
                                </button>
                                <span className="bank-match-workspace__selected-copy">
                                  <span className="bank-match-workspace__selected-heading">
                                    <strong>{candidate.reference}</strong>
                                    <strong>{formatMatchAmount(candidate.outstandingGbp)}</strong>
                                  </span>
                                  <small>{candidate.contact} · {candidate.recordType}</small>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        {(selectedCandidates.length > 1 || differencePence !== 0) ? (
                          <dl className="bank-match-workspace__match-summary">
                            <div>
                              <dt>Selected total</dt>
                              <dd>{formatMatchAmount(selectedAmountPence / 100)}</dd>
                            </div>
                            <div>
                              <dt>Transaction amount</dt>
                              <dd>{formatMatchAmount(bankTransactionAmountPence / 100)}</dd>
                            </div>
                          </dl>
                        ) : null}
                        {differencePence !== 0 ? (
                          <section className="bank-match-workspace__difference" aria-live="polite">
                            <h3>{differenceLabel}</h3>
                            <Select
                              label="Record as"
                              value={resolution}
                              onChange={(event) => {
                                setResolutionOverride(event.target.value as BankMatchResolution);
                              }}
                              size="medium"
                            >
                              {resolutionOptions.map((option) => (
                                <Option
                                  key={option}
                                  text={MATCH_RESOLUTION_LABELS[option]}
                                  value={option}
                                />
                              ))}
                            </Select>
                          </section>
                        ) : null}
                      </>
                    ) : (
                      <div
                        className="bank-match-dialog__empty bank-match-workspace__selection-empty"
                        role="status"
                      >
                        <span aria-hidden="true"><ShellIcon icon={IconListCheck} size={24} /></span>
                        <p>Select records to continue</p>
                      </div>
                    )}
                  </section>
                </div>
                </aside>
              )}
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
                      variantType="secondary"
                      disabled={!canPost}
                      onClick={() => {
                        if (!canPost) return;
                        onPostMatch?.({
                          references: selectedCandidates.map(({ reference }) => reference),
                          contact: selectedCandidates[0]?.contact ?? transaction.contact ?? "",
                          resolution: resolution || undefined,
                        });
                      }}
                    >
                      Post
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

import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ActionPopover,
  ActionPopoverDivider,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import {
  FlatTableCell,
  FlatTableCheckbox,
  FlatTableRow,
} from "carbon-react/lib/components/flat-table";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Button from "carbon-react/lib/components/button";
import { FilterableSelect, Option } from "carbon-react/lib/components/select";
import Tooltip from "carbon-react/lib/components/tooltip";
import {
  IconArrowsSplit,
  IconChevronDown,
  IconCornerDownLeft,
  IconEye,
  IconEyeOff,
  IconMessage,
  IconPaperclip,
  IconSparkles,
  IconUnlink,
  IconUser,
  IconX,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import {
  BANK_CATEGORY_OPTIONS,
  BANK_CONTACT_OPTIONS,
  BANK_VAT_RATE_OPTIONS,
  CATEGORY_SUGGESTION_PROMPT,
  CATEGORY_SUGGESTION_SUBMIT_LABEL,
  SUGGEST_CATEGORY_OPTION_LABEL,
  formatBankAmount,
  getBankCategoryConfidence,
  getBankInvoiceReference,
  getRememberedCategoryForMerchant,
  rememberBankCategorySuggestion,
  suggestCategoryFromDescription,
  type BankAccountTransaction,
  type BankTransactionPostUpdates,
  type BankTransactionProcessingMode,
  type BankTransactionVatRate,
} from "../../data/bankAccountsData";
import { buildBankTransactionAskCopilotSeed } from "../../data/bankTransactionAskCopilot";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import ShellIcon from "../product-shell/ShellIcon";
import { useBankSettings } from "../../hooks/useBankSettings";
import BankCategoryConfidenceIcon, {
  CopilotGradientSparkles,
} from "./BankCategoryConfidenceIcon";
import MerchantIdentity from "./MerchantIdentity";
import BankTransactionMatchWorkspace from "./BankTransactionMatchWorkspace";
import BankTransactionMatchResult from "./BankTransactionMatchResult";
import type { BankTransactionSplitPost } from "./BankTransactionSplitWorkspace";
import {
  EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
  HIDDEN_BANK_TRANSACTION_COLUMN_ROLE,
  type BankTransactionColumnId,
} from "./bankTransactionColumns";

type CategoryFeedbackStatus = "idle" | "acknowledging" | "closing";
type BankTransactionWorkspace = "match" | "split";
/** Describe-to-categorise coaching states — like a mini wizard under the row. */
type CategoryDescribeStatus =
  | "idle"
  | "open"
  | "suggesting"
  | "acknowledging"
  | "closing";

const CATEGORY_ACKNOWLEDGEMENT_HOLD_MS = 4000;
const CATEGORY_FOLLOW_UP_EXIT_MS = 280;
/** PROTOTYPE: fake thinking delay so the AI suggestion feels considered. */
const CATEGORY_DESCRIBE_THINKING_MS = 900;
const CATEGORY_COMMENT_PLACEHOLDER =
  "Explain like you’re training someone new, so we’ll get it right next time";
const CATEGORY_COMMENT_ACKNOWLEDGEMENT =
  "Thank you for the response. We'll take this into account the next time this transaction lands in your bank.";
const PROCESSING_MODE_OPTIONS: { id: BankTransactionProcessingMode; label: string }[] = [
  { id: "create", label: "Create" },
  { id: "match", label: "Match" },
];

type BankTransactionEditorRowProps = {
  transaction: BankAccountTransaction;
  selected: boolean;
  onSelectedChange: (selected: boolean) => void;
  onExcluded: () => void;
  onPosted: (updates: BankTransactionPostUpdates) => void;
  showAction?: boolean;
  showSelection?: boolean;
  hiddenColumns?: ReadonlySet<BankTransactionColumnId>;
};

function uniqueOptions(current: string, options: readonly string[]) {
  return current && !options.includes(current) ? [current, ...options] : [...options];
}

/** Carbon types the label as a string; runtime supports the established icon + label pattern. */
function menuItemLabel(icon: TablerIcon, label: string, destructive = false) {
  return (
    <span className={destructive
      ? "bank-transaction-row__menu-item bank-transaction-row__menu-item--destructive"
      : "bank-transaction-row__menu-item"}
    >
      <ShellIcon icon={icon} size={16} />
      {label}
    </span>
  ) as unknown as string;
}

export default function BankTransactionEditorRow({
  transaction,
  selected,
  onSelectedChange,
  onExcluded,
  onPosted,
  showAction = true,
  showSelection = true,
  hiddenColumns = EMPTY_HIDDEN_BANK_TRANSACTION_COLUMNS,
}: BankTransactionEditorRowProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();
  const {
    suggestCategoryEnabled,
    categoryChangeFeedbackEnabled,
    copilotAutomationLevel,
  } = useBankSettings();
  const categoryChangeFeedbackActive =
    categoryChangeFeedbackEnabled && copilotAutomationLevel !== 0;
  const [mode, setMode] = useState<BankTransactionProcessingMode>(
    transaction.defaultProcessingMode
      ?? (transaction.matchingStatus === "Full match" ? "match" : "create"),
  );
  const [contact, setContact] = useState(transaction.contact ?? "");
  const [category, setCategory] = useState(
    () => getRememberedCategoryForMerchant(transaction.merchantName) ?? transaction.category ?? "",
  );
  /** Distinguishes a manual override from a Copilot suggestion for the row icon. */
  const [categorySource, setCategorySource] = useState<"copilot" | "user">("copilot");
  const [categoryChange, setCategoryChange] = useState<{ from: string; to: string } | null>(null);
  const [categoryCommentOpen, setCategoryCommentOpen] = useState(false);
  const [categoryComment, setCategoryComment] = useState("");
  const [submittedCategoryComment, setSubmittedCategoryComment] = useState("");
  const [categoryFeedbackStatus, setCategoryFeedbackStatus] =
    useState<CategoryFeedbackStatus>("idle");
  const [categoryDescribeStatus, setCategoryDescribeStatus] =
    useState<CategoryDescribeStatus>("idle");
  const [categoryDescribeText, setCategoryDescribeText] = useState("");
  const [categoryDescribeResult, setCategoryDescribeResult] = useState<{
    category: string;
    fromMemory: boolean;
  } | null>(null);
  const [vatRate, setVatRate] = useState<BankTransactionVatRate | "">(
    transaction.vatRate ?? "",
  );
  const [, setAttachmentCount] = useState(transaction.attachmentCount ?? 0);
  const [, setSaved] = useState(false);
  const [rowMessage, setRowMessage] = useState("");
  const [matchedInvoiceReferences, setMatchedInvoiceReferences] = useState<string[]>(
    transaction.matchingStatus === "Full match" ? [getBankInvoiceReference(transaction)] : [],
  );
  const [activeWorkspace, setActiveWorkspace] = useState<BankTransactionWorkspace | null>(null);
  const workspaceTriggerRef = useRef<HTMLElement | null>(null);

  const contactOptions = useMemo(
    () => uniqueOptions(contact, BANK_CONTACT_OPTIONS),
    [contact],
  );
  const categoryOptions = useMemo(
    () => uniqueOptions(category, BANK_CATEGORY_OPTIONS),
    [category],
  );
  const categoryConfidence = useMemo(
    () => getBankCategoryConfidence(transaction),
    [transaction],
  );
  const categoryConfidenceId = `bank-category-confidence-${transaction.id}`;
  const hasMatchedInvoice = mode === "match" && matchedInvoiceReferences.length > 0;
  const isDescribeFollowUpOpen = categoryDescribeStatus !== "idle";
  const isCategoryFollowUpClosing = categoryFeedbackStatus === "closing"
    || categoryDescribeStatus === "closing";
  const visibleMatchDetailColumnCount = (["contact", "category", "vatRate"] as const)
    .filter((columnId) => !hiddenColumns.has(columnId)).length;
  const pendingTableColumnCount = 3 + ([
    "amount",
    "date",
    "matchOrCreate",
    "contact",
    "category",
    "vatRate",
  ] as const).filter((columnId) => !hiddenColumns.has(columnId)).length;

  useEffect(() => {
    if (categoryFeedbackStatus === "acknowledging") {
      const acknowledgementTimer = window.setTimeout(
        () => setCategoryFeedbackStatus("closing"),
        CATEGORY_ACKNOWLEDGEMENT_HOLD_MS,
      );

      return () => window.clearTimeout(acknowledgementTimer);
    }

    if (categoryFeedbackStatus === "closing") {
      const exitTimer = window.setTimeout(() => {
        setCategoryChange(null);
        setCategoryComment("");
        setSubmittedCategoryComment("");
        setCategoryFeedbackStatus("idle");
      }, CATEGORY_FOLLOW_UP_EXIT_MS);

      return () => window.clearTimeout(exitTimer);
    }

    return undefined;
  }, [categoryFeedbackStatus]);

  useEffect(() => {
    if (!suggestCategoryEnabled && categoryDescribeStatus !== "idle") {
      setCategoryDescribeText("");
      setCategoryDescribeResult(null);
      setCategoryDescribeStatus("idle");
    }
  }, [categoryDescribeStatus, suggestCategoryEnabled]);

  useEffect(() => {
    if (!categoryChangeFeedbackActive && categoryChange) {
      setCategoryChange(null);
      setCategoryComment("");
      setSubmittedCategoryComment("");
      setCategoryCommentOpen(false);
      setCategoryFeedbackStatus("idle");
    }
  }, [categoryChange, categoryChangeFeedbackActive]);

  useEffect(() => {
    if (categoryDescribeStatus === "suggesting") {
      const thinkingTimer = window.setTimeout(() => {
        const suggestion = suggestCategoryFromDescription(categoryDescribeText, {
          amount: transaction.amount,
          merchantName: transaction.merchantName,
        });
        rememberBankCategorySuggestion(
          transaction.merchantName,
          categoryDescribeText,
          suggestion.category,
        );
        setCategory(suggestion.category);
        setCategorySource("copilot");
        setCategoryDescribeResult(suggestion);
        setCategoryChange(null);
        setCategoryDescribeStatus("acknowledging");
        setSaved(false);
        setRowMessage("");
      }, CATEGORY_DESCRIBE_THINKING_MS);

      return () => window.clearTimeout(thinkingTimer);
    }

    if (categoryDescribeStatus === "acknowledging") {
      const acknowledgementTimer = window.setTimeout(
        () => setCategoryDescribeStatus("closing"),
        CATEGORY_ACKNOWLEDGEMENT_HOLD_MS,
      );

      return () => window.clearTimeout(acknowledgementTimer);
    }

    if (categoryDescribeStatus === "closing") {
      const exitTimer = window.setTimeout(() => {
        setCategoryDescribeText("");
        setCategoryDescribeResult(null);
        setCategoryDescribeStatus("idle");
      }, CATEGORY_FOLLOW_UP_EXIT_MS);

      return () => window.clearTimeout(exitTimer);
    }

    return undefined;
  }, [
    categoryDescribeStatus,
    categoryDescribeText,
    transaction.amount,
    transaction.merchantName,
  ]);

  const openCategoryDescribe = () => {
    if (!suggestCategoryEnabled) return;
    setCategoryChange(null);
    setCategoryCommentOpen(false);
    setCategoryComment("");
    setSubmittedCategoryComment("");
    setCategoryFeedbackStatus("idle");
    setCategoryDescribeResult(null);
    setCategoryDescribeText("");
    setCategoryDescribeStatus("open");
  };

  const submitCategoryDescribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoryDescribeText.trim() || categoryDescribeStatus !== "open") return;
    setCategoryDescribeStatus("suggesting");
  };

  const dismissCategoryFollowUp = () => {
    if (isDescribeFollowUpOpen) {
      setCategoryDescribeText("");
      setCategoryDescribeResult(null);
      setCategoryDescribeStatus("closing");
      return;
    }

    if (categoryChange) {
      setCategoryComment("");
      setSubmittedCategoryComment("");
      setCategoryCommentOpen(false);
      setCategoryFeedbackStatus("closing");
    }
  };

  const markChanged = () => {
    setSaved(false);
    setRowMessage("");
  };
  const changeMode = (nextMode: BankTransactionProcessingMode) => {
    if (nextMode === "match" && mode !== "match") {
      setMatchedInvoiceReferences([]);
    }

    setMode(nextMode);
    markChanged();
  };
  const canSave = mode === "match"
    ? matchedInvoiceReferences.length > 0
    : Boolean(category && vatRate);
  const openWorkspace = (workspace: BankTransactionWorkspace) => {
    workspaceTriggerRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    setActiveWorkspace(workspace);
  };
  const closeWorkspace = () => {
    setActiveWorkspace(null);
    window.requestAnimationFrame(() => workspaceTriggerRef.current?.focus());
  };
  const confirmMatch = (invoiceReferences: string[]) => {
    setMatchedInvoiceReferences(invoiceReferences);
    setActiveWorkspace(null);
    setSaved(false);
    setRowMessage(invoiceReferences.length === 1
      ? `Matched to ${invoiceReferences[0]}`
      : `Matched to ${invoiceReferences.length} records`);
  };
  const postSplit = ({ contact: splitContact, lines }: BankTransactionSplitPost) => {
    const primaryLine = lines[0];
    if (!primaryLine?.category || !primaryLine.vatRate) return;

    setActiveWorkspace(null);
    // PROTOTYPE: the posted-row model stores one accounting summary. The split
    // workspace still preserves the intended multi-line entry and balancing flow.
    onPosted({
      defaultProcessingMode: "create",
      contact: splitContact,
      category: primaryLine.category,
      vatRate: primaryLine.vatRate,
    });
  };
  const undoMatch = () => {
    setMatchedInvoiceReferences([]);
    setSaved(false);
    setRowMessage("Match removed");
  };
  const viewMatch = () => {
    const firstInvoiceReference = matchedInvoiceReferences[0];
    if (!firstInvoiceReference) return;
    navigate(`${PRODUCT_SHELL_ROUTES.invoices}/${firstInvoiceReference}`);
  };
  const askCopilot = () => {
    const amount = formatBankAmount(transaction.amount);
    // Same path as invoice Ask Copilot: seed chat + bank canvas, then open Business feed.
    startAgentHubTask(
      {
        id: `bank-transaction-${transaction.id}`,
        title: `${transaction.merchantName} — ${amount}`,
        timestamp: formatClockTime(new Date().getHours(), new Date().getMinutes()),
        lastMessage: `Bank transaction on ${transaction.date}.`,
        status: "completed",
        workflowPrompt: `Help me with this bank transaction: ${transaction.description}`,
        seededState: buildBankTransactionAskCopilotSeed(transaction),
      },
      { returnPath: `${location.pathname}${location.search}` },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };
  const postRow = () => {
    setSaved(true);
    setRowMessage("Transaction posted");
    onPosted({
      defaultProcessingMode: mode,
      contact,
      category,
      vatRate: vatRate || undefined,
    });
  };
  const submitCategoryComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextComment = categoryComment.trim();
    if (!nextComment) return;
    setSubmittedCategoryComment(nextComment);
    setCategoryComment(nextComment);
    setCategoryCommentOpen(false);
    setCategoryFeedbackStatus("acknowledging");
  };

  return (
    <>
      <FlatTableRow selected={showSelection ? selected : undefined}>
      {showSelection ? (
        <FlatTableCheckbox
          checked={selected}
          onChange={(event) => onSelectedChange(event.target.checked)}
          ariaLabelledBy={`bank-transaction-${transaction.id}-label`}
          id={`bank-transaction-${transaction.id}-checkbox`}
        />
      ) : (
        <FlatTableCell data-role="bank-transaction-selection-column" aria-hidden="true" />
      )}
      <FlatTableCell id={`bank-transaction-${transaction.id}-label`}>
        <MerchantIdentity transaction={transaction} message={rowMessage} />
      </FlatTableCell>
      <FlatTableCell
        align="right"
        data-role={hiddenColumns.has("amount")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className={transaction.amount > 0
          ? "bank-transaction-row__amount bank-transaction-row__amount--credit"
          : "bank-transaction-row__amount"}
        >
          {formatBankAmount(transaction.amount)}
        </span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("date")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <span className="bank-transaction-row__date">{transaction.date}</span>
      </FlatTableCell>
      <FlatTableCell
        data-role={hiddenColumns.has("matchOrCreate")
          ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
          : undefined}
      >
        <div
          className={`bank-transaction-row__mode bank-transaction-row__mode--animated bank-transaction-row__mode--${mode}`}
          role="group"
          aria-label={`Bookkeeping action for ${transaction.description}`}
        >
          {PROCESSING_MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={mode === option.id}
              onClick={() => changeMode(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </FlatTableCell>
      {mode === "match" ? (
        visibleMatchDetailColumnCount > 0 ? (
          <FlatTableCell colspan={visibleMatchDetailColumnCount}>
            <BankTransactionMatchResult
              invoiceReferences={matchedInvoiceReferences}
              onFindMatch={() => openWorkspace("match")}
            />
          </FlatTableCell>
        ) : null
      ) : (
        <>
          <FlatTableCell
            data-role={hiddenColumns.has("contact")
              ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
              : undefined}
          >
            <FilterableSelect
              aria-label={`Contact for ${transaction.description}`}
              size="small"
              value={contact}
              onChange={(event) => {
                setContact(event.target.value);
                markChanged();
              }}
            >
              {contactOptions.map((option) => (
                <Option key={option} text={option} value={option} />
              ))}
            </FilterableSelect>
          </FlatTableCell>
          <FlatTableCell
            data-role={hiddenColumns.has("category")
              ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
              : undefined}
          >
            <div className="bank-transaction-row__ai-select">
              {categorySource === "user" ? (
                <span
                  key="user"
                  className="bank-transaction-row__ai-select-icon"
                  aria-hidden="true"
                >
                  <ShellIcon icon={IconUser} size={16} />
                </span>
              ) : (
                <Tooltip
                  id={categoryConfidenceId}
                  position="left"
                  bgColor="var(--colorsUtilityYang100)"
                  fontColor="var(--colorsUtilityYin090)"
                  message={(
                    <div className="bank-transaction-row__confidence-card">
                      <div className="bank-transaction-row__confidence-heading">
                        <span
                          className="bank-transaction-row__confidence-badge"
                          data-confidence={categoryConfidence.level.toLowerCase()}
                        >
                          <BankCategoryConfidenceIcon level={categoryConfidence.level} />
                          {categoryConfidence.level} confidence
                        </span>
                      </div>
                      <p>{categoryConfidence.explanation}</p>
                    </div>
                  )}
                >
                  <button
                    type="button"
                    className="bank-transaction-row__ai-select-icon bank-transaction-row__confidence-trigger"
                    data-confidence={categoryConfidence.level.toLowerCase()}
                    aria-describedby={categoryConfidenceId}
                    aria-label={`Why Copilot suggested ${category || "this category"}: ${categoryConfidence.level} confidence`}
                  >
                    <BankCategoryConfidenceIcon level={categoryConfidence.level} />
                  </button>
                </Tooltip>
              )}
              <FilterableSelect
                aria-label={`${categorySource === "user" ? "User-selected" : "AI-suggested"} category for ${transaction.description}`}
                size="small"
                value={category}
                listActionButton={suggestCategoryEnabled ? (
                  <Button
                    buttonType="tertiary"
                    size="small"
                    className="bank-transaction-row__describe-list-action"
                    aria-label={`Ask Copilot to suggest a category for ${transaction.merchantName}`}
                  >
                    {SUGGEST_CATEGORY_OPTION_LABEL}
                  </Button>
                ) : undefined}
                onListAction={suggestCategoryEnabled ? openCategoryDescribe : undefined}
                onChange={(event) => {
                  const nextCategory = event.target.value;
                  const suggestedCategory = getRememberedCategoryForMerchant(transaction.merchantName)
                    ?? transaction.category
                    ?? "";
                  const matchesSuggestion = nextCategory === suggestedCategory;
                  setCategory(nextCategory);
                  setCategorySource(matchesSuggestion ? "copilot" : "user");
                  setCategoryDescribeStatus("idle");
                  setCategoryDescribeText("");
                  setCategoryDescribeResult(null);
                  setCategoryChange(
                    !categoryChangeFeedbackActive || matchesSuggestion
                      ? null
                      : {
                          from: suggestedCategory || "Uncategorised",
                          to: nextCategory || "Uncategorised",
                        },
                  );
                  setCategoryCommentOpen(false);
                  setCategoryComment("");
                  setSubmittedCategoryComment("");
                  setCategoryFeedbackStatus("idle");
                  markChanged();
                }}
              >
                {categoryOptions.map((option) => (
                  <Option key={option} text={option} value={option} />
                ))}
              </FilterableSelect>
            </div>
          </FlatTableCell>
          <FlatTableCell
            data-role={hiddenColumns.has("vatRate")
              ? HIDDEN_BANK_TRANSACTION_COLUMN_ROLE
              : undefined}
          >
            <FilterableSelect
              aria-label={`VAT rate for ${transaction.description}`}
              size="small"
              value={vatRate}
              onChange={(event) => {
                setVatRate(event.target.value as BankTransactionVatRate);
                markChanged();
              }}
            >
              {BANK_VAT_RATE_OPTIONS.map((option) => (
                <Option key={option} text={option} value={option} />
              ))}
            </FilterableSelect>
          </FlatTableCell>
        </>
      )}
      {showAction ? (
        <FlatTableCell
          align="right"
          data-role="bank-transaction-action-column"
        >
        <div className="bank-transaction-row__actions">
          <ButtonNext
            type="button"
            className="bank-transaction-row__save-button"
            size="small"
            variant="default"
            variantType="subtle"
            disabled={!canSave}
            onClick={postRow}
          >
            Post
          </ButtonNext>
          <ActionPopover
            aria-label={`More actions for ${transaction.description}`}
            rightAlignMenu
            renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
              const {
                "aria-expanded": ariaExpanded,
                "aria-haspopup": ariaHasPopup,
                ...restAria
              } = ariaAttributes;

              return (
                <button
                  type="button"
                  className="bank-transaction-row__menu-button"
                  tabIndex={tabIndex}
                  data-element={dataElement}
                  aria-haspopup={ariaHasPopup as "true"}
                  aria-expanded={ariaExpanded === "true"}
                  {...restAria}
                >
                  <ShellIcon icon={IconChevronDown} size={16} />
                </button>
              );
            }}
          >
            {hasMatchedInvoice ? (
              <ActionPopoverItem onClick={viewMatch}>
                {menuItemLabel(
                  IconEye,
                  matchedInvoiceReferences.length > 1 ? "View first match" : "View match",
                )}
              </ActionPopoverItem>
            ) : null}
            {hasMatchedInvoice ? (
              <ActionPopoverItem onClick={undoMatch}>
                {menuItemLabel(IconUnlink, "Undo match")}
              </ActionPopoverItem>
            ) : null}
            {hasMatchedInvoice ? <ActionPopoverDivider /> : null}
            {mode === "create" ? (
              <ActionPopoverItem onClick={() => openWorkspace("split")}>
                {menuItemLabel(IconArrowsSplit, "Split")}
              </ActionPopoverItem>
            ) : null}
            {mode === "create" ? <ActionPopoverDivider /> : null}
            <ActionPopoverItem onClick={askCopilot}>
              {menuItemLabel(IconSparkles, "Ask Copilot")}
            </ActionPopoverItem>
            <ActionPopoverDivider />
            <ActionPopoverItem onClick={() => {
              setAttachmentCount((current) => current + 1);
              setRowMessage("Attachment added");
              setSaved(false);
            }}>
              {menuItemLabel(IconPaperclip, "Add attachment")}
            </ActionPopoverItem>
            <ActionPopoverItem onClick={() => setRowMessage("Comment added")}>
              {menuItemLabel(IconMessage, "Add comment")}
            </ActionPopoverItem>
            <ActionPopoverDivider />
            <ActionPopoverItem onClick={onExcluded}>
              {menuItemLabel(IconEyeOff, "Exclude")}
            </ActionPopoverItem>
          </ActionPopover>
        </div>
        </FlatTableCell>
      ) : (
        <FlatTableCell
          data-role="bank-transaction-action-column-placeholder"
          aria-hidden="true"
        />
      )}
      </FlatTableRow>
      {((categoryChange && categoryChangeFeedbackActive) || isDescribeFollowUpOpen)
        && mode !== "match" ? (
        <FlatTableRow data-role="category-change-follow-up">
          <FlatTableCell colspan={pendingTableColumnCount}>
            <div
              className={isCategoryFollowUpClosing
                ? "bank-transaction-row__category-collapse bank-transaction-row__category-collapse--closing"
                : "bank-transaction-row__category-collapse"}
            >
            <div className="bank-transaction-row__category-collapse-content">
              <div
                className={isCategoryFollowUpClosing
                  ? "bank-transaction-row__category-follow-up bank-transaction-row__category-follow-up--closing"
                  : "bank-transaction-row__category-follow-up"}
              >
              <CopilotGradientSparkles variant="filled" size={16} />
              <div className="bank-transaction-row__category-follow-up-body">
              {isDescribeFollowUpOpen ? (
                categoryDescribeStatus === "suggesting" ? (
                  <span
                    className="bank-transaction-row__category-acknowledgement"
                    role="status"
                    aria-live="polite"
                  >
                    Finding the best category…
                  </span>
                ) : categoryDescribeStatus === "acknowledging"
                  || categoryDescribeStatus === "closing" ? (
                  <span
                    className="bank-transaction-row__category-acknowledgement"
                    role="status"
                  >
                    {categoryDescribeResult?.fromMemory ? (
                      <>
                        Based on what you told me last time, Copilot suggested{` `}
                        <strong>{categoryDescribeResult.category}</strong>.
                      </>
                    ) : (
                      <>
                        Copilot suggested{` `}
                        <strong>{categoryDescribeResult?.category}</strong>.
                        I’ll remember for similar {transaction.merchantName} transactions.
                      </>
                    )}
                  </span>
                ) : (
                  <form
                    className="bank-transaction-row__category-comment-form"
                    onSubmit={submitCategoryDescribe}
                  >
                    <div
                      className="bank-transaction-row__category-comment-field"
                      data-has-value={Boolean(categoryDescribeText)}
                      data-replicated-value={
                        categoryDescribeText
                        || CATEGORY_SUGGESTION_PROMPT
                      }
                    >
                      <textarea
                        aria-label={`Describe this transaction for Copilot to suggest a category for ${transaction.merchantName}`}
                        autoFocus
                        placeholder={CATEGORY_SUGGESTION_PROMPT}
                        rows={1}
                        value={categoryDescribeText}
                        onChange={(event) => setCategoryDescribeText(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            event.currentTarget.form?.requestSubmit();
                          }
                          if (event.key === "Escape") {
                            event.preventDefault();
                            dismissCategoryFollowUp();
                          }
                        }}
                      />
                    </div>
                    {categoryDescribeText.trim() ? (
                      <ButtonNext
                        className="bank-transaction-row__category-comment-submit"
                        size="small"
                        type="submit"
                        variant="default"
                        variantType="subtle"
                      >
                        <span className="bank-transaction-row__category-comment-submit-label">
                          {CATEGORY_SUGGESTION_SUBMIT_LABEL}
                          <ShellIcon icon={IconCornerDownLeft} size={16} />
                        </span>
                      </ButtonNext>
                    ) : null}
                  </form>
                )
              ) : categoryFeedbackStatus !== "idle" ? (
                <span
                  className="bank-transaction-row__category-acknowledgement"
                  role="status"
                >
                  {CATEGORY_COMMENT_ACKNOWLEDGEMENT}
                </span>
              ) : categoryCommentOpen ? (
                <form
                  className="bank-transaction-row__category-comment-form"
                  onSubmit={submitCategoryComment}
                >
                  <div
                    className="bank-transaction-row__category-comment-field"
                    data-has-value={Boolean(categoryComment)}
                    data-replicated-value={categoryComment || CATEGORY_COMMENT_PLACEHOLDER}
                  >
                    <textarea
                      aria-label={`Reason for changing category from ${categoryChange?.from} to ${categoryChange?.to}`}
                      autoFocus
                      placeholder={CATEGORY_COMMENT_PLACEHOLDER}
                      rows={1}
                      value={categoryComment}
                      onChange={(event) => setCategoryComment(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        }
                        if (event.key === "Escape") {
                          event.preventDefault();
                          dismissCategoryFollowUp();
                        }
                      }}
                    />
                  </div>
                  {categoryComment.trim() ? (
                    <ButtonNext
                      className="bank-transaction-row__category-comment-submit"
                      size="small"
                      type="submit"
                      variant="default"
                      variantType="subtle"
                    >
                      <span className="bank-transaction-row__category-comment-submit-label">
                        Submit
                        <ShellIcon icon={IconCornerDownLeft} size={16} />
                      </span>
                    </ButtonNext>
                  ) : null}
                </form>
              ) : submittedCategoryComment ? (
                <button
                  type="button"
                  className="bank-transaction-row__category-comment-trigger"
                  aria-label="Edit category change comment"
                  onClick={() => setCategoryCommentOpen(true)}
                >
                  <span role="status">{submittedCategoryComment}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="bank-transaction-row__category-comment-trigger"
                  aria-live="polite"
                  onClick={() => setCategoryCommentOpen(true)}
                >
                  Why did you change the category from <strong>{categoryChange?.from}</strong> to{` `}
                  <strong>{categoryChange?.to}</strong>?
                </button>
              )}
              </div>
              {!isCategoryFollowUpClosing ? (
                <button
                  type="button"
                  className="bank-transaction-row__category-follow-up-close"
                  aria-label="Dismiss category coaching"
                  onClick={dismissCategoryFollowUp}
                >
                  <ShellIcon icon={IconX} size={16} />
                </button>
              ) : null}
              </div>
            </div>
            </div>
          </FlatTableCell>
        </FlatTableRow>
      ) : null}
      {activeWorkspace ? (
        <BankTransactionMatchWorkspace
          transaction={transaction}
          variant={activeWorkspace}
          onCancel={closeWorkspace}
          onMatch={confirmMatch}
          onSplitPost={postSplit}
        />
      ) : null}
    </>
  );
}

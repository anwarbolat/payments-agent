import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconCornerDownLeft, IconX } from "@tabler/icons-react";
import Button from "carbon-react/lib/components/button";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { FilterableSelect, Option } from "carbon-react/lib/components/select";
import {
  BANK_CATEGORY_OPTIONS,
  CATEGORY_SUGGESTION_PROMPT,
  CATEGORY_SUGGESTION_SUBMIT_LABEL,
  SUGGEST_CATEGORY_OPTION_LABEL,
  rememberBankCategorySuggestion,
  suggestCategoryFromDescription,
  type BankCategorySuggestion,
} from "../../data/bankAccountsData";
import ShellIcon from "../product-shell/ShellIcon";
import { useBankSettings } from "../../hooks/useBankSettings";
import { CopilotGradientSparkles } from "./BankCategoryConfidenceIcon";

type DescribeStatus = "idle" | "open" | "suggesting" | "acknowledging" | "closing";

type BankTransactionSplitCategoryFieldProps = {
  lineNumber: number;
  merchantName: string;
  transactionAmount: number;
  value: string;
  onChange: (category: string) => void;
  children: (content: {
    field: ReactNode;
    followUp: ReactNode | null;
  }) => ReactNode;
};

const CATEGORY_SUGGESTION_DELAY_MS = 900;
const CATEGORY_ACKNOWLEDGEMENT_DELAY_MS = 4000;
const CATEGORY_EXIT_DELAY_MS = 280;

function uniqueOptions(current: string) {
  return current && !BANK_CATEGORY_OPTIONS.includes(
    current as (typeof BANK_CATEGORY_OPTIONS)[number],
  )
    ? [current, ...BANK_CATEGORY_OPTIONS]
    : [...BANK_CATEGORY_OPTIONS];
}

export default function BankTransactionSplitCategoryField({
  lineNumber,
  merchantName,
  transactionAmount,
  value,
  onChange,
  children,
}: BankTransactionSplitCategoryFieldProps) {
  const onChangeRef = useRef(onChange);
  const { suggestCategoryEnabled } = useBankSettings();
  const [describeStatus, setDescribeStatus] = useState<DescribeStatus>("idle");
  const [description, setDescription] = useState("");
  const [suggestion, setSuggestion] = useState<BankCategorySuggestion | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!suggestCategoryEnabled && describeStatus !== "idle") {
      setDescribeStatus("idle");
      setDescription("");
      setSuggestion(null);
    }
  }, [describeStatus, suggestCategoryEnabled]);

  useEffect(() => {
    if (describeStatus === "suggesting") {
      const suggestionTimer = window.setTimeout(() => {
        const nextSuggestion = suggestCategoryFromDescription(description, {
          amount: transactionAmount,
          merchantName,
        });
        rememberBankCategorySuggestion(merchantName, description, nextSuggestion.category);
        onChangeRef.current(nextSuggestion.category);
        setSuggestion(nextSuggestion);
        setDescribeStatus("acknowledging");
      }, CATEGORY_SUGGESTION_DELAY_MS);

      return () => window.clearTimeout(suggestionTimer);
    }

    if (describeStatus === "acknowledging") {
      const acknowledgementTimer = window.setTimeout(() => {
        setDescribeStatus("closing");
      }, CATEGORY_ACKNOWLEDGEMENT_DELAY_MS);

      return () => window.clearTimeout(acknowledgementTimer);
    }

    if (describeStatus === "closing") {
      const exitTimer = window.setTimeout(() => {
        setDescribeStatus("idle");
        setDescription("");
        setSuggestion(null);
      }, CATEGORY_EXIT_DELAY_MS);

      return () => window.clearTimeout(exitTimer);
    }

    return undefined;
  }, [describeStatus, description, merchantName, transactionAmount]);

  const closeDescribe = () => {
    setDescribeStatus("closing");
  };

  const resetDescribe = () => {
    setDescribeStatus("idle");
    setDescription("");
    setSuggestion(null);
  };

  const field = (
    <div className="bank-transaction-row__ai-select">
      <FilterableSelect
        aria-label={`Category for split line ${lineNumber}`}
        size="small"
        placeholder="Select category"
        value={value}
        leftChildren={(
          <span className="bank-transaction-row__ai-select-icon" aria-hidden="true">
            <CopilotGradientSparkles variant="filled" size={16} />
          </span>
        )}
        listActionButton={suggestCategoryEnabled ? (
          <Button
            buttonType="tertiary"
            size="small"
            className="bank-transaction-row__describe-list-action"
            aria-label={`Ask Copilot to suggest a category for split line ${lineNumber}`}
          >
            {SUGGEST_CATEGORY_OPTION_LABEL}
          </Button>
        ) : undefined}
        onListAction={suggestCategoryEnabled ? () => {
          setDescription("");
          setSuggestion(null);
          setDescribeStatus("open");
        } : undefined}
        onChange={(event) => {
          resetDescribe();
          onChange(event.target.value);
        }}
      >
        {uniqueOptions(value).map((option) => (
          <Option key={option} text={option} value={option} />
        ))}
      </FilterableSelect>
    </div>
  );
  const describePrompt = CATEGORY_SUGGESTION_PROMPT;
  const isClosing = describeStatus === "closing";
  const followUp = describeStatus !== "idle" ? (
        <div className={isClosing
          ? "bank-transaction-row__category-collapse bank-transaction-row__category-collapse--closing"
          : "bank-transaction-row__category-collapse"}
        >
          <div className="bank-transaction-row__category-collapse-content">
            <div className={isClosing
              ? "bank-transaction-row__category-follow-up bank-transaction-row__category-follow-up--closing"
              : "bank-transaction-row__category-follow-up"}
            >
              <CopilotGradientSparkles variant="filled" size={16} />
              <div className="bank-transaction-row__category-follow-up-body">
                {describeStatus === "suggesting" ? (
                  <span
                    className="bank-transaction-row__category-acknowledgement"
                    role="status"
                    aria-live="polite"
                  >
                    Finding the best category…
                  </span>
                ) : describeStatus === "acknowledging" || isClosing ? (
                  <span className="bank-transaction-row__category-acknowledgement" role="status">
                    {suggestion?.fromMemory ? (
                      <>Based on what you told me last time, Copilot suggested{` `}</>
                    ) : (
                      <>Copilot suggested{` `}</>
                    )}
                    <strong>{suggestion?.category}</strong>.
                    {!suggestion?.fromMemory
                      ? ` I’ll remember for similar ${merchantName} transactions.`
                      : null}
                  </span>
                ) : (
                  <div className="bank-transaction-row__category-comment-form">
                    <div
                      className="bank-transaction-row__category-comment-field"
                      data-has-value={Boolean(description)}
                      data-replicated-value={description || describePrompt}
                    >
                      <textarea
                        aria-label={`Describe this transaction for Copilot to suggest a category for ${merchantName}, split line ${lineNumber}`}
                        autoFocus
                        placeholder={describePrompt}
                        rows={1}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            if (description.trim()) setDescribeStatus("suggesting");
                          }
                          if (event.key === "Escape") {
                            event.preventDefault();
                            closeDescribe();
                          }
                        }}
                      />
                    </div>
                    {description.trim() ? (
                      <ButtonNext
                        className="bank-transaction-row__category-comment-submit"
                        type="button"
                        size="small"
                        variant="default"
                        variantType="subtle"
                        onClick={() => setDescribeStatus("suggesting")}
                      >
                        <span className="bank-transaction-row__category-comment-submit-label">
                          {CATEGORY_SUGGESTION_SUBMIT_LABEL}
                          <ShellIcon icon={IconCornerDownLeft} size={16} />
                        </span>
                      </ButtonNext>
                    ) : null}
                  </div>
                )}
              </div>
              {!isClosing ? (
                <button
                  type="button"
                  className="bank-transaction-row__category-follow-up-close"
                  aria-label={`Close category suggestion for split line ${lineNumber}`}
                  onClick={closeDescribe}
                >
                  <ShellIcon icon={IconX} size={16} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null;

  return children({ field, followUp });
}

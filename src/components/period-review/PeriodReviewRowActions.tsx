import ButtonNext, { type ButtonProps } from "carbon-react/lib/components/button/__next__";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconDotsVertical } from "@tabler/icons-react";
import type {
  PeriodReviewState,
  PeriodReviewTransaction,
} from "../../data/periodReviewTransactions";
import ShellIcon from "../product-shell/ShellIcon";

type PeriodReviewRowActionsProps = {
  transaction: PeriodReviewTransaction;
  readOnly?: boolean;
  onReviewStateChange: (transactionId: string, reviewState: PeriodReviewState) => void;
  onFlagToggle: (transactionId: string) => void;
  onMakeDisallowable: (transactionId: string) => void;
};

type ActionTriggerButtonProps = ButtonProps & {
  tabIndex: number;
  "data-element": string;
  "aria-haspopup": string;
  "aria-controls": string;
  "aria-expanded": string;
};

/** Row overflow menu — Carbon subtle trigger + Tabler vertical dots. */
export default function PeriodReviewRowActions({
  transaction,
  readOnly = false,
  onReviewStateChange,
  onFlagToggle,
  onMakeDisallowable,
}: PeriodReviewRowActionsProps) {
  const reviewed = transaction.reviewState === "reviewed";
  const nextReviewState = reviewed ? "requires-review" : "reviewed";

  const actions = reviewed
    ? [
        {
          label: transaction.flagged ? "Remove flag" : "Flag",
          onClick: () => onFlagToggle(transaction.id),
        },
        {
          label: "Mark as requires review",
          onClick: () => onReviewStateChange(transaction.id, nextReviewState),
        },
        {
          label: "Add attachment",
          onClick: () => undefined,
        },
      ]
    : [
        {
          label: "Mark as reviewed",
          onClick: () => onReviewStateChange(transaction.id, nextReviewState),
        },
        {
          label: transaction.flagged ? "Remove flag" : "Flag",
          onClick: () => onFlagToggle(transaction.id),
        },
        {
          label: "Add or edit category",
          onClick: () => undefined,
        },
        {
          label: "Split",
          onClick: () => undefined,
        },
        {
          label: "Make disallowable",
          onClick: () => onMakeDisallowable(transaction.id),
        },
        {
          label: "Allowability",
          onClick: () => undefined,
        },
      ];

  return (
    <ActionPopover
      aria-label={`Actions for ${transaction.description}`}
      rightAlignMenu
      renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
        const triggerProps = {
          tabIndex,
          "data-element": dataElement,
          ...ariaAttributes,
        } as ActionTriggerButtonProps;

        return (
          <ButtonNext
            {...triggerProps}
            variantType="subtle"
            size="small"
            disabled={readOnly}
            aria-label={`Actions for ${transaction.description}`}
          >
            <ShellIcon icon={IconDotsVertical} size={16} />
          </ButtonNext>
        );
      }}
    >
      {actions.map((action) => (
        <ActionPopoverItem key={action.label} onClick={action.onClick}>
          {action.label}
        </ActionPopoverItem>
      ))}
    </ActionPopover>
  );
}

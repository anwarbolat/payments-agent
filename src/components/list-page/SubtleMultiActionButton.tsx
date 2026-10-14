import ButtonNext, { type ButtonProps } from "carbon-react/lib/components/button/__next__";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconChevronDown } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

type SubtleMultiAction = {
  label: string;
  onClick: () => void;
};

type SubtleMultiActionButtonProps = {
  text: string;
  ariaLabel: string;
  actions: readonly SubtleMultiAction[];
  variantType?: ButtonProps["variantType"];
};

type ActionTriggerButtonProps = ButtonProps & {
  tabIndex: number;
  "data-element": string;
  "aria-haspopup": string;
  "aria-controls": string;
  "aria-expanded": string;
};

/**
 * Forward-compatible Carbon subtle button paired with Carbon's accessible
 * action menu. This replaces the legacy MultiActionButton visual treatment.
 */
export default function SubtleMultiActionButton({
  text,
  ariaLabel,
  actions,
  variantType = "subtle",
}: SubtleMultiActionButtonProps) {
  return (
    <ActionPopover
      aria-label={ariaLabel}
      rightAlignMenu
      renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
        const triggerProps = {
          tabIndex,
          "data-element": dataElement,
          ...ariaAttributes,
        } as ActionTriggerButtonProps;

        return (
          <ButtonNext {...triggerProps} variantType={variantType} size="medium">
            {text} <ShellIcon icon={IconChevronDown} size={16} />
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

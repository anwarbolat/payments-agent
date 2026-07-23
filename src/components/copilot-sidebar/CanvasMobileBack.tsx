import { IconChevronLeft } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";
import { CANVAS_ACTION_ICON_SIZE } from "./CanvasPanelHeader";

type CanvasMobileBackProps = {
  onBackToChat: () => void;
};

export function CanvasMobileBack({ onBackToChat }: CanvasMobileBackProps) {
  return (
    <div className="sage-copilot-invoice-canvas__mobile-back">
      <ButtonNext
        variant="default"
        variantType="subtle"
        size="small"
        onClick={onBackToChat}
        aria-label="Back to chat"
      >
        <ShellIcon icon={IconChevronLeft} size={CANVAS_ACTION_ICON_SIZE} />
        Back to chat
      </ButtonNext>
    </div>
  );
}

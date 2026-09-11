import { useLocation, useNavigate } from "react-router-dom";
import { IconSparkles } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { createBankCopilotReviewWalkthroughTask } from "../../utils/bankCopilotReviewWalkthrough";
import ShellIcon from "../product-shell/ShellIcon";

type ReviewWithCopilotButtonProps = {
  /** Pending lines still waiting in the bank feed table. */
  remainingCount: number;
  /** Lines currently in Posted for this account view. */
  processedCount: number;
  /** PROTOTYPE: show the action without launching Copilot (e.g. Period review). */
  prototypeOnly?: boolean;
};

/** Secondary action that opens the seeded bank-review Copilot walkthrough. */
export default function ReviewWithCopilotButton({
  remainingCount,
  processedCount,
  prototypeOnly = false,
}: ReviewWithCopilotButtonProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { startAgentHubTask } = useAskSageCopilot();

  const handleClick = () => {
    if (prototypeOnly) return;

    startAgentHubTask(
      createBankCopilotReviewWalkthroughTask(remainingCount, processedCount),
      { returnPath: `${location.pathname}${location.search}` },
    );
    navigate(PRODUCT_SHELL_ROUTES.businessFeed);
  };

  return (
    <ButtonNext
      className="bank-review-with-copilot-button"
      size="medium"
      variant="default"
      variantType="secondary"
      onClick={handleClick}
      type="button"
    >
      <ShellIcon icon={IconSparkles} size={16} />
      Review with Copilot
    </ButtonNext>
  );
}

import { NavLink } from "react-router-dom";
import { IconCircleCheck } from "@tabler/icons-react";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_SETUP } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import ShellIcon from "./ShellIcon";

type ProductShellSetupGuideLinkProps = {
  className?: string;
};

export default function ProductShellSetupGuideLink({
  className,
}: ProductShellSetupGuideLinkProps) {
  const { dismissChatIfOpen } = useAskSageCopilot();

  return (
    <NavLink
      to={PRODUCT_SHELL_ROUTES.setupGuide}
      end
      className={({ isActive }) =>
        `product-shell-sidebar__setup${
          isActive ? " product-shell-sidebar__setup--active" : ""
        }${className ? ` ${className}` : ""}`
      }
      onClick={() => dismissChatIfOpen()}
    >
      <span className="product-shell-sidebar__setup-label">
        <ShellIcon icon={IconCircleCheck} size={14} />
        {PRODUCT_SHELL_SETUP.label}
      </span>
      <p className="product-shell-sidebar__setup-next">{PRODUCT_SHELL_SETUP.nextStep}</p>
      <span
        className="product-shell-sidebar__progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={PRODUCT_SHELL_SETUP.progress}
        aria-label="Setup progress"
      >
        <span
          className="product-shell-sidebar__progress-fill"
          style={{ width: `${PRODUCT_SHELL_SETUP.progress}%` }}
        />
      </span>
    </NavLink>
  );
}

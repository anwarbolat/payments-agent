import { IconClipboardList } from "@tabler/icons-react";
import { NavLink } from "react-router-dom";
import { PRODUCT_SHELL_ROUTES, PRODUCT_SHELL_SETUP } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCompactNavLabel } from "../../hooks/useCompactNavLabel";
import ShellIcon from "./ShellIcon";

type ProductShellSetupGuideLinkProps = {
  className?: string;
};

export default function ProductShellSetupGuideLink({
  className,
}: ProductShellSetupGuideLinkProps) {
  const { dismissChatIfOpen } = useAskSageCopilot();
  const compactLabel = useCompactNavLabel(PRODUCT_SHELL_SETUP.label, {
    path: PRODUCT_SHELL_ROUTES.setupGuide,
  });

  return (
    <NavLink
      to={PRODUCT_SHELL_ROUTES.setupGuide}
      end
      aria-label={`${PRODUCT_SHELL_SETUP.label}. ${PRODUCT_SHELL_SETUP.nextStep}`}
      className={({ isActive }) =>
        `product-shell-sidebar__setup${
          isActive ? " product-shell-sidebar__setup--active" : ""
        }${className ? ` ${className}` : ""}`
      }
      onClick={() => dismissChatIfOpen()}
    >
      <div className="product-shell-sidebar__setup-body">
        <span
          className="product-shell-sidebar__setup-icon"
          data-compact-label={compactLabel}
          aria-hidden
        >
          <ShellIcon icon={IconClipboardList} size={17} />
        </span>
        <div className="product-shell-sidebar__setup-copy">
          <p className="product-shell-sidebar__setup-next">{PRODUCT_SHELL_SETUP.nextStep}</p>
          <span className="product-shell-sidebar__setup-label">
            {PRODUCT_SHELL_SETUP.label}
          </span>
        </div>
      </div>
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

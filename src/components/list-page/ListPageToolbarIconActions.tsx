import { IconDownload } from "@tabler/icons-react";
import type { ReactNode } from "react";
import CompactHoverLabel from "../product-shell/CompactHoverLabel";
import ShellIcon from "../product-shell/ShellIcon";

type ListPageToolbarIconActionsProps = {
  exportTooltipLabel: string;
  exportAriaLabel: string;
  onExportClick: () => void;
  settings: ReactNode;
};

/** Export + table settings on the right of list toolbars (Invoices, Customers, …). */
export default function ListPageToolbarIconActions({
  exportTooltipLabel,
  exportAriaLabel,
  onExportClick,
  settings,
}: ListPageToolbarIconActionsProps) {
  return (
    <>
      <div className="list-page-toolbar__spacer" aria-hidden="true" />
      <div className="list-page-toolbar__icon-actions">
        <div className="list-page-toolbar__icon-action">
          <CompactHoverLabel label={exportTooltipLabel} placement="bottom">
            <button
              type="button"
              className="list-page-toolbar__icon-button"
              aria-label={exportAriaLabel}
              onClick={onExportClick}
            >
              <ShellIcon icon={IconDownload} size={16} />
            </button>
          </CompactHoverLabel>
        </div>
        {settings}
      </div>
    </>
  );
}

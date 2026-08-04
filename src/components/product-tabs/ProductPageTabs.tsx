import type { ReactNode } from "react";
import {
  Tab,
  TabList,
  Tabs,
} from "carbon-react/lib/components/tabs/__next__";
import "./product-page-tabs.css";

export type ProductPageTab<TabId extends string> = {
  id: TabId;
  label: string;
  panelId: string;
};

type ProductPageTabsProps<TabId extends string> = {
  ariaLabel: string;
  children: ReactNode;
  onTabChange: (tabId: TabId) => void;
  selectedTabId: TabId;
  tabs: readonly ProductPageTab<TabId>[];
  variant?: "default" | "underline";
};

/**
 * Shared page-level Carbon tabs.
 * The wrapper preserves Carbon's outward focus ring without shifting the tabs
 * away from the page-content edge.
 */
export default function ProductPageTabs<TabId extends string>({
  ariaLabel,
  children,
  onTabChange,
  selectedTabId,
  tabs,
  variant = "default",
}: ProductPageTabsProps<TabId>) {
  return (
    <div
      className={`product-page-tabs product-page-tabs--${variant}`}
      data-component="product-page-tabs"
      data-variant={variant}
    >
      <Tabs selectedTabId={selectedTabId} size="medium">
        <TabList
          ariaLabel={ariaLabel}
          onTabChange={(tabId) => onTabChange(tabId as TabId)}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.id}
              id={tab.id}
              controls={tab.panelId}
              label={tab.label}
            />
          ))}
        </TabList>

        {children}
      </Tabs>
    </div>
  );
}

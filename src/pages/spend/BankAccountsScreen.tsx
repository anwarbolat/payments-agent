import { useState } from "react";
import {
  Tabs,
  Tab,
  TabList,
  TabPanel,
} from "carbon-react/lib/components/tabs/__next__";
import {
  BANK_ACCOUNT_TABS,
  type BankAccountTabId,
} from "../../data/bankAccountsData";
import "./bank-accounts.css";

type BankAccountsScreenProps = {
  /** Page heading — “Bank Accounts” or a specific account name. */
  title: string;
};

/**
 * Shared Bank Accounts chrome: title + To review / Suggested / Complete tabs.
 * Tab panels are empty placeholders for now.
 */
export default function BankAccountsScreen({ title }: BankAccountsScreenProps) {
  const [activeTab, setActiveTab] = useState<BankAccountTabId>("to-review");

  return (
    <div className="bank-accounts-page" aria-label={title}>
      <header className="bank-accounts-page__header">
        <h1 className="bank-accounts-page__title">{title}</h1>
      </header>

      <div className="bank-accounts-page__tabs product-shell-tabs">
        <Tabs selectedTabId={activeTab} size="medium">
          <TabList
            ariaLabel="Bank account sections"
            onTabChange={(tabId) => setActiveTab(tabId as BankAccountTabId)}
          >
            {BANK_ACCOUNT_TABS.map((tab) => (
              <Tab key={tab.id} id={tab.id} controls={tab.panelId} label={tab.label} />
            ))}
          </TabList>

          {BANK_ACCOUNT_TABS.map((tab) => (
            <TabPanel key={tab.panelId} id={tab.panelId} tabId={tab.id}>
              {/* PROTOTYPE: tab content TBD — panels intentionally empty */}
              <div className="bank-accounts-page__panel" />
            </TabPanel>
          ))}
        </Tabs>
      </div>
    </div>
  );
}

import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Message from "carbon-react/lib/components/message";
import Sidebar from "carbon-react/lib/components/sidebar";
import {
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "carbon-react/lib/components/tabs/__next__";
import {
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconFileDescription,
  IconMinus,
  IconPlus,
} from "@tabler/icons-react";
import type { PeriodReviewTransaction } from "../../data/periodReviewTransactions";
import { formatPeriodReviewAmount } from "../../data/periodReviewTransactions";
import ShellIcon from "../product-shell/ShellIcon";

type PeriodReviewSidebarProps = {
  transaction: PeriodReviewTransaction | null;
  onClose: () => void;
};

type DetailsTab = "details" | "comments" | "history";

const ZOOM_LEVELS = ["100", "125", "150"] as const;

function calculateAllowability(transaction: PeriodReviewTransaction) {
  const total = Math.abs(transaction.amount);
  const partialMatch = transaction.adjustments.match(/£([\d,]+(?:\.\d{1,2})?) Allowable/i);
  const allowable = partialMatch
    ? Number(partialMatch[1].replaceAll(",", ""))
    : total;
  const nonAllowable = Math.max(0, total - allowable);
  const allowablePercentage = total ? Math.round((allowable / total) * 100) : 0;
  const nonAllowablePercentage = 100 - allowablePercentage;

  return {
    allowable: `${formatPeriodReviewAmount(allowable)} (${allowablePercentage}%)`,
    nonAllowable: `${formatPeriodReviewAmount(nonAllowable)} (${nonAllowablePercentage}%)`,
  };
}

export default function PeriodReviewSidebar({
  transaction,
  onClose,
}: PeriodReviewSidebarProps) {
  const [activeTab, setActiveTab] = useState<DetailsTab>("details");
  const [zoomIndex, setZoomIndex] = useState(0);

  const downloadReceipt = () => {
    if (!transaction?.receipt) return;
    const link = document.createElement("a");
    link.href = transaction.receipt.imageSrc;
    link.download = transaction.receipt.fileName;
    link.click();
  };

  const allowability = transaction ? calculateAllowability(transaction) : null;
  const hasReceipt = Boolean(transaction?.receipt);

  return (
    <Sidebar
      open={transaction !== null}
      onCancel={onClose}
      position="right"
      size={hasReceipt ? "extra-large" : "medium-small"}
      width={hasReceipt ? "min(calc(var(--spacing1000) * 16), 100vw)" : undefined}
      p={0}
      header={(
        <h2 className="period-review-sidebar__title" id="period-review-sidebar-title">
          Transaction details
        </h2>
      )}
      aria-labelledby="period-review-sidebar-title"
    >
      {transaction && allowability ? (
        <div className={`period-review-sidebar__layout${hasReceipt ? " period-review-sidebar__layout--with-receipt" : ""}`}>
          {transaction.receipt ? (
            <section className="period-review-receipt" aria-label="Attachment preview">
              <div className="period-review-receipt__frame">
                <div className="period-review-receipt__pagination" aria-label="Attachment pages">
                  <span><strong>1</strong> of 1 pages</span>
                  <div className="period-review-receipt__pagination-actions">
                    <ButtonNext variantType="subtle" size="small" disabled aria-label="Previous page">
                      <ShellIcon icon={IconChevronLeft} size={16} />
                    </ButtonNext>
                    <ButtonNext variantType="subtle" size="small" disabled aria-label="Next page">
                      <ShellIcon icon={IconChevronRight} size={16} />
                    </ButtonNext>
                  </div>
                </div>
                <div className="period-review-receipt__canvas">
                  <img
                    className={`period-review-receipt__image period-review-receipt__image--zoom-${ZOOM_LEVELS[zoomIndex]}`}
                    src={transaction.receipt.imageSrc}
                    alt={`${transaction.receipt.note} for ${transaction.description}`}
                  />
                </div>
                <div className="period-review-receipt__actions">
                  <ButtonNext
                    variantType="secondary"
                    size="medium"
                    disabled={zoomIndex === 0}
                    onClick={() => setZoomIndex((current) => Math.max(0, current - 1))}
                  >
                    <ShellIcon icon={IconMinus} size={16} /> Zoom out
                  </ButtonNext>
                  <ButtonNext
                    variantType="secondary"
                    size="medium"
                    disabled={zoomIndex === ZOOM_LEVELS.length - 1}
                    onClick={() => setZoomIndex((current) => Math.min(ZOOM_LEVELS.length - 1, current + 1))}
                  >
                    <ShellIcon icon={IconPlus} size={16} /> Zoom in
                  </ButtonNext>
                  <ButtonNext variantType="secondary" size="medium" onClick={downloadReceipt}>
                    <ShellIcon icon={IconDownload} size={16} /> Download
                  </ButtonNext>
                </div>
              </div>
            </section>
          ) : null}

          <section className="period-review-sidebar__details-pane" aria-label="Transaction information">
            <div className="period-review-sidebar__summary">
              <h3>{transaction.description}</h3>
              <strong className={transaction.amount < 0 ? "period-review-amount--out" : undefined}>
                {formatPeriodReviewAmount(transaction.amount)}
              </strong>
            </div>

            <Tabs selectedTabId={activeTab} size="medium">
              <TabList
                ariaLabel="Transaction detail sections"
                onTabChange={(tabId) => setActiveTab(tabId as DetailsTab)}
              >
                <Tab id="details" controls="period-review-details-panel" label="Details" />
                <Tab id="comments" controls="period-review-comments-panel" label="Comments" />
                <Tab id="history" controls="period-review-history-panel" label="History" />
              </TabList>

              <TabPanel id="period-review-details-panel" tabId="details">
                <div className="period-review-sidebar__tab-content">
                  <Message variant="ai-subtle" size="medium">
                    This transaction was auto-categorised with Sage Copilot.
                  </Message>
                  <dl className="period-review-sidebar__field-grid">
                    <div><dt>Transaction date</dt><dd>{transaction.date}</dd></div>
                    <div><dt>Transaction type</dt><dd>{transaction.transactionType}</dd></div>
                    <div><dt>Allowable</dt><dd>{allowability.allowable}</dd></div>
                    <div><dt>Non-allowable</dt><dd>{allowability.nonAllowable}</dd></div>
                    <div><dt>Category</dt><dd>{transaction.category}</dd></div>
                    <div><dt>Source</dt><dd>{transaction.sourceBank}</dd></div>
                    <div><dt>Transaction</dt><dd>{transaction.transaction}</dd></div>
                    <div className="period-review-sidebar__field--wide">
                      <dt>Attachments</dt>
                      <dd>
                        {transaction.receipt ? (
                          <span className="period-review-sidebar__attachment-name">
                            <ShellIcon icon={IconFileDescription} size={16} />
                            {transaction.receipt.fileName}
                          </span>
                        ) : "—"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </TabPanel>

              <TabPanel id="period-review-comments-panel" tabId="comments">
                <div className="period-review-sidebar__empty-tab">
                  <h4>No comments yet</h4>
                  <p>Comments about this transaction will appear here.</p>
                </div>
              </TabPanel>

              <TabPanel id="period-review-history-panel" tabId="history">
                <div className="period-review-sidebar__empty-tab">
                  <h4>No history to show</h4>
                  <p>Changes to this transaction will appear here.</p>
                </div>
              </TabPanel>
            </Tabs>

            <footer className="period-review-sidebar__footer">
              <ButtonNext variantType="primary" size="medium" onClick={onClose}>Close</ButtonNext>
            </footer>
          </section>
        </div>
      ) : null}
    </Sidebar>
  );
}

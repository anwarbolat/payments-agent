import Preview from "carbon-react/lib/components/preview";

const KPI_SKELETON_COUNT = 4;
const ACCOUNT_SKELETON_COUNT = 3;
const SALES_BAR_SKELETON_COUNT = 7;
const OVERDUE_SKELETON_COUNT = 3;
const BILL_SKELETON_COUNT = 2;
const ACTION_SKELETON_COUNT = 3;

/**
 * Skeleton for the daily health brief — mirrors the loaded layout structure
 * (header actions, intro, KPIs, cash, sales, overdue, bills, VAT, next steps)
 * so the content can settle in without a layout jump.
 */
export function CopilotBusinessHealthCanvasSkeleton() {
  return (
    <>
      <div className="sage-copilot-invoice-canvas__header">
        <div className="sage-copilot-health-skeleton__header">
          <Preview loading width="260px" height="24px" shape="text" />
          <div className="sage-copilot-health-skeleton__header-actions">
            <span className="sage-copilot-health-skeleton__btn" />
            <span className="sage-copilot-health-skeleton__btn sage-copilot-health-skeleton__btn--icon" />
            <span className="sage-copilot-health-skeleton__btn sage-copilot-health-skeleton__btn--icon" />
          </div>
        </div>
      </div>

      <div
        className="sage-copilot-invoice-canvas__body sage-copilot-health-canvas__body"
        role="status"
        aria-live="polite"
        aria-label="Loading daily health brief"
      >
        <article
          className="sage-copilot-health sage-copilot-health--skeleton"
          aria-busy="true"
          aria-hidden="true"
        >
          <header className="sage-copilot-health__intro">
            <p className="sage-copilot-health-skeleton__summary">
              <Preview loading width="100%" height="16px" shape="text" />
              <Preview loading width="68%" height="16px" shape="text" />
            </p>
          </header>

          <section className="sage-copilot-health__kpi-grid">
            {Array.from({ length: KPI_SKELETON_COUNT }, (_, index) => (
              <div key={index} className="sage-copilot-health__kpi">
                <p className="sage-copilot-health__kpi-label">
                  <Preview loading width="5.5rem" height="10px" shape="text" />
                </p>
                <p className="sage-copilot-health__kpi-value">
                  <Preview loading width="6.5rem" height="22px" shape="text" />
                </p>
                <p className="sage-copilot-health__kpi-hint">
                  <Preview loading width="7rem" height="10px" shape="text" />
                </p>
              </div>
            ))}
          </section>

          <section className="sage-copilot-health__section">
            <div className="sage-copilot-health__section-head">
              <Preview loading width="3rem" height="16px" shape="text" />
              <span className="sage-copilot-health__section-total">
                <Preview loading width="5.5rem" height="16px" shape="text" />
              </span>
            </div>
            <div className="sage-copilot-health__chart-plot sage-copilot-health__chart-plot--skeleton" />
            <ul className="sage-copilot-health__rows">
              {Array.from({ length: ACCOUNT_SKELETON_COUNT }, (_, index) => (
                <li key={index} className="sage-copilot-health__row">
                  <span className="sage-copilot-health__row-name">
                    <Preview loading width="9rem" height="12px" shape="text" />
                  </span>
                  <span className="sage-copilot-health__row-amount">
                    <Preview loading width="5rem" height="12px" shape="text" />
                  </span>
                  <span className="sage-copilot-health__row-meta">
                    <Preview loading width="14rem" height="10px" shape="text" />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="sage-copilot-health__section">
            <div className="sage-copilot-health__section-head">
              <Preview loading width="7.5rem" height="16px" shape="text" />
              <span className="sage-copilot-health__section-total">
                <Preview loading width="4.5rem" height="16px" shape="text" />
              </span>
            </div>
            <p className="sage-copilot-health__sub">
              <Preview loading width="20rem" height="12px" shape="text" />
            </p>
            <ul className="sage-copilot-health__bars">
              {Array.from({ length: SALES_BAR_SKELETON_COUNT }, (_, index) => (
                <li key={index} className="sage-copilot-health__bar-row">
                  <span className="sage-copilot-health__bar-label">
                    <Preview loading width="2.5rem" height="10px" shape="text" />
                  </span>
                  <div className="sage-copilot-health__bar-track">
                    <div className="sage-copilot-health__bar-fill sage-copilot-health__bar-fill--skeleton" />
                  </div>
                  <span className="sage-copilot-health__bar-value">
                    <Preview loading width="3.5rem" height="10px" shape="text" />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="sage-copilot-health__section">
            <div className="sage-copilot-health__section-head">
              <Preview loading width="8.5rem" height="16px" shape="text" />
              <span className="sage-copilot-health__section-total">
                <Preview loading width="4rem" height="16px" shape="text" />
              </span>
            </div>
            <div className="sage-copilot-health__table">
              <div className="sage-copilot-health-skeleton__table">
                <div className="sage-copilot-health-skeleton__table-head">
                  <span>Customer</span>
                  <span>Invoice</span>
                  <span>Days</span>
                  <span>Outstanding</span>
                </div>
                {Array.from({ length: OVERDUE_SKELETON_COUNT }, (_, index) => (
                  <div key={index} className="sage-copilot-health-skeleton__table-row">
                    <Preview loading width="7rem" height="12px" shape="text" />
                    <Preview loading width="3rem" height="12px" shape="text" />
                    <Preview loading width="1.5rem" height="12px" shape="text" />
                    <Preview loading width="4rem" height="12px" shape="text" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="sage-copilot-health__section">
            <div className="sage-copilot-health__section-head">
              <Preview loading width="9rem" height="16px" shape="text" />
              <span className="sage-copilot-health__section-total">
                <Preview loading width="4rem" height="16px" shape="text" />
              </span>
            </div>
            <ul className="sage-copilot-health__rows">
              {Array.from({ length: BILL_SKELETON_COUNT }, (_, index) => (
                <li key={index} className="sage-copilot-health__row">
                  <span className="sage-copilot-health__row-name">
                    <Preview loading width="8rem" height="12px" shape="text" />
                  </span>
                  <span className="sage-copilot-health__row-amount">
                    <Preview loading width="4rem" height="12px" shape="text" />
                  </span>
                  <span className="sage-copilot-health__row-meta">
                    <Preview loading width="5rem" height="10px" shape="text" />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="sage-copilot-health__section">
            <div className="sage-copilot-health__vat">
              <div className="sage-copilot-health__vat-copy">
                <div className="sage-copilot-health__vat-top">
                  <Preview loading width="11rem" height="14px" shape="text" />
                  <span className="sage-copilot-health-skeleton__pill" />
                </div>
                <p className="sage-copilot-health__sub">
                  <Preview loading width="9rem" height="10px" shape="text" />
                </p>
              </div>
              <span className="sage-copilot-health__vat-amount">
                <Preview loading width="5.5rem" height="22px" shape="text" />
              </span>
            </div>
          </section>

          <section className="sage-copilot-health__section">
            <Preview loading width="5.5rem" height="16px" shape="text" />
            <ol className="sage-copilot-health__actions">
              {Array.from({ length: ACTION_SKELETON_COUNT }, (_, index) => (
                <li key={index}>
                  <Preview
                    loading
                    width={index === 0 ? "88%" : index === 1 ? "72%" : "80%"}
                    height="12px"
                    shape="text"
                  />
                </li>
              ))}
            </ol>
          </section>
        </article>
      </div>
    </>
  );
}

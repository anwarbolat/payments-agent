import Preview from "carbon-react/lib/components/preview";
import { CanvasPanelHeaderSkeleton } from "./CanvasPanelHeaderSkeleton";
import "../../pages/spend/vat-return-breakdown.css";

const VAT_BOX_SKELETON_COUNT = 9;

/**
 * Skeleton placeholder for the VAT return canvas — ghosts the hero, breakdown table, and footer.
 */
export function CopilotVatReturnCanvasSkeleton() {
  return (
    <>
      <CanvasPanelHeaderSkeleton titleWidth="240px" showDownload />

      <div
        className="sage-copilot-invoice-canvas__body sage-copilot-invoice-canvas__body--full-bleed"
        role="status"
        aria-live="polite"
        aria-label="Loading VAT return"
      >
        <article
          className="sage-copilot-invoice-document sage-copilot-invoice-document--skeleton sage-copilot-vat-canvas__content sage-copilot-vat-return sage-copilot-vat-return--skeleton"
          aria-busy="true"
          aria-hidden="true"
        >
          <Preview loading width="min(100%, 360px)" height="12px" shape="text" />

          <header className="sage-copilot-invoice-document__hero">
            <div className="sage-copilot-invoice-document__issuer">
              <Preview loading width="72px" height="10px" shape="text" />
              <Preview loading width="min(100%, 220px)" height="22px" shape="text" mt="4px" />
              <Preview loading width="min(100%, 140px)" height="12px" shape="text" mt="8px" />
            </div>

            <div className="sage-copilot-invoice-document__summary">
              <div className="sage-copilot-invoice-document__amount-due">
                <Preview loading width="96px" height="10px" shape="text" />
                <Preview loading width="120px" height="22px" shape="text" mt="4px" />
                <Preview loading width="88px" height="14px" shape="text" mt="4px" />
              </div>
            </div>
          </header>

          <section className="vat-breakdown vat-breakdown--skeleton" aria-hidden="true">
            <header className="vat-breakdown__header">
              <Preview loading width="180px" height="16px" shape="text" />
            </header>
            <ol className="vat-breakdown__list">
              {Array.from({ length: VAT_BOX_SKELETON_COUNT }, (_, index) => (
                <li
                  key={index}
                  className={
                    index === 4
                      ? "vat-breakdown__item vat-breakdown__item--net"
                      : "vat-breakdown__item"
                  }
                >
                  <div className="vat-breakdown__row">
                    <span className="vat-breakdown__number vat-breakdown__number--skeleton" />
                    <span className="vat-breakdown__label">
                      <Preview
                        loading
                        width={index % 3 === 0 ? "92%" : index % 3 === 1 ? "78%" : "85%"}
                        height="12px"
                        shape="text"
                      />
                    </span>
                    <span className="vat-breakdown__amount">
                      <Preview loading width="72px" height="14px" shape="text" />
                    </span>
                    <span className="vat-breakdown__menu" />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <footer className="sage-copilot-invoice-document__footer">
            <section className="sage-copilot-invoice-document__notes" aria-hidden="true">
              <Preview loading width="88px" height="12px" shape="text" />
              <Preview loading width="min(100%, 360px)" height="12px" shape="text" mt="8px" />
              <Preview loading width="min(100%, 280px)" height="12px" shape="text" mt="8px" />
            </section>
          </footer>
        </article>
      </div>
    </>
  );
}

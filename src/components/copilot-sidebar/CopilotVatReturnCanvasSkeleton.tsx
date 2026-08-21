import Preview from "carbon-react/lib/components/preview";
import { CanvasPanelHeaderSkeleton } from "./CanvasPanelHeaderSkeleton";

const VAT_BOX_SKELETON_COUNT = 9;

/**
 * Skeleton placeholder for the VAT return canvas — ghosts the hero, nine-box list, and footer.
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

          <section className="sage-copilot-vat-return__boxes-section" aria-hidden="true">
            <div className="sage-copilot-vat-return__boxes-header">
              <Preview loading width="100px" height="14px" shape="text" />
              <Preview loading width="min(100%, 220px)" height="12px" shape="text" mt="8px" />
            </div>

            <ol className="sage-copilot-vat-return__boxes sage-copilot-vat-return__boxes--skeleton">
              {Array.from({ length: VAT_BOX_SKELETON_COUNT }, (_, index) => (
                <li key={index} className="sage-copilot-vat-return__box sage-copilot-vat-return__box--skeleton">
                  <span className="sage-copilot-vat-return__box-number sage-copilot-vat-return__box-number--skeleton" />
                  <div className="sage-copilot-vat-return__box-copy">
                    <Preview
                      loading
                      width={index % 3 === 0 ? "92%" : index % 3 === 1 ? "78%" : "85%"}
                      height="12px"
                      shape="text"
                    />
                    {index % 2 === 0 ? (
                      <Preview loading width="62%" height="12px" shape="text" mt="8px" />
                    ) : null}
                  </div>
                  <div className="sage-copilot-vat-return__box-amount">
                    <Preview loading width="72px" height="14px" shape="text" />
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

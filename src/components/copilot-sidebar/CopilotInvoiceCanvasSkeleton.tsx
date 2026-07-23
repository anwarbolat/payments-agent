import Preview from "carbon-react/lib/components/preview";
import { CanvasPanelHeaderSkeleton } from "./CanvasPanelHeaderSkeleton";

const LINE_ITEM_SKELETON_COUNT = 3;

/**
 * Skeleton placeholder for the invoice canvas — a light ghost of the document layout.
 */
export function CopilotInvoiceCanvasSkeleton() {
  return (
    <>
      <CanvasPanelHeaderSkeleton titleWidth="100px" showStatusPill showDownload />

      <div
        className="sage-copilot-invoice-canvas__body"
        role="status"
        aria-live="polite"
        aria-label="Loading invoice"
      >
        <article
          className="sage-copilot-invoice-document sage-copilot-invoice-document--skeleton"
          aria-busy="true"
          aria-hidden="true"
        >
          <header className="sage-copilot-invoice-document__hero">
            <div className="sage-copilot-invoice-document__issuer">
              <Preview loading width="min(100%, 220px)" height="22px" shape="text" />
              <Preview loading width="min(100%, 280px)" height="14px" shape="text" mt="4px" />
              <Preview loading width="min(100%, 200px)" height="14px" shape="text" mt="4px" />
            </div>

            <div className="sage-copilot-invoice-document__amount-due">
              <Preview loading width="72px" height="10px" shape="text" />
              <Preview loading width="88px" height="22px" shape="text" mt="4px" />
              <Preview loading width="96px" height="14px" shape="text" mt="4px" />
            </div>
          </header>

          <section className="sage-copilot-invoice-document__info" aria-hidden="true">
            <div className="sage-copilot-invoice-document__info-grid">
              <div className="sage-copilot-invoice-document__info-column">
                <Preview loading width="40px" height="10px" shape="text" />
                <Preview loading width="min(100%, 140px)" height="14px" shape="text" mt="4px" />
                <Preview loading width="min(100%, 180px)" height="12px" shape="text" mt="4px" />
              </div>
              <div className="sage-copilot-invoice-document__info-column sage-copilot-invoice-document__info-stack">
                <Preview loading width="72px" height="10px" shape="text" />
                <Preview loading width="88px" height="14px" shape="text" mt="4px" />
                <Preview loading width="64px" height="10px" shape="text" mt="16px" />
                <Preview loading width="88px" height="14px" shape="text" mt="4px" />
              </div>
              <div className="sage-copilot-invoice-document__info-column sage-copilot-invoice-document__info-stack">
                <Preview loading width="88px" height="10px" shape="text" />
                <Preview loading width="48px" height="14px" shape="text" mt="4px" />
                <Preview loading width="96px" height="10px" shape="text" mt="16px" />
                <Preview loading width="80px" height="14px" shape="text" mt="4px" />
              </div>
            </div>
          </section>

          <section className="sage-copilot-invoice-document__lines" aria-hidden="true">
            <div className="sage-copilot-invoice-document__lines-block">
              <div className="sage-copilot-invoice-canvas-skeleton__table">
                <div className="sage-copilot-invoice-canvas-skeleton__table-head">
                  <Preview loading width="72px" height="12px" shape="text" />
                  <Preview loading width="24px" height="12px" shape="text" />
                  <Preview loading width="56px" height="12px" shape="text" />
                  <Preview loading width="32px" height="12px" shape="text" />
                  <Preview loading width="64px" height="12px" shape="text" />
                </div>
                {Array.from({ length: LINE_ITEM_SKELETON_COUNT }, (_, index) => (
                  <div key={index} className="sage-copilot-invoice-canvas-skeleton__table-row">
                    <Preview
                      loading
                      width={index === 0 ? "92%" : index === 1 ? "78%" : "85%"}
                      height="14px"
                      shape="text"
                    />
                    <Preview loading width="24px" height="14px" shape="text" />
                    <Preview loading width="56px" height="14px" shape="text" />
                    <Preview loading width="72px" height="14px" shape="text" />
                    <Preview loading width="64px" height="14px" shape="text" />
                  </div>
                ))}
              </div>

              <div className="sage-copilot-invoice-document__totals-row">
                <div className="sage-copilot-invoice-document__upload">
                  <div
                    className="sage-copilot-invoice-canvas-skeleton__upload-dropzone"
                    aria-hidden="true"
                  />
                </div>
                <div className="sage-copilot-invoice-document__totals">
                  <Preview loading lines={4} width="min(100%, 180px)" />
                </div>
              </div>
            </div>
          </section>
        </article>
      </div>
    </>
  );
}

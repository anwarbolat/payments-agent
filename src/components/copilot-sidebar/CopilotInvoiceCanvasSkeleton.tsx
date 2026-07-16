import Preview from "carbon-react/lib/components/preview";

/**
 * Skeleton placeholder for the invoice canvas — a light ghost of the document layout.
 */
export function CopilotInvoiceCanvasSkeleton() {
  return (
    <>
      <div className="sage-copilot-invoice-canvas__header">
        <Preview loading width="200px" height="20px" shape="text" />
      </div>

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
              <Preview loading width="40px" height="10px" shape="text" />
              <Preview loading width="min(100%, 200px)" height="20px" shape="text" mt="8px" />
              <Preview loading lines={2} width="min(100%, 160px)" mt="8px" />
            </div>

            <div className="sage-copilot-invoice-document__summary">
              <Preview loading width="72px" height="10px" shape="text" />
              <Preview loading width="100px" height="24px" shape="text" mt="8px" />
            </div>
          </header>

          <section className="sage-copilot-invoice-document__info" aria-hidden="true">
            <Preview loading width="min(100%, 280px)" height="14px" shape="text" />
            <Preview loading width="min(100%, 200px)" height="14px" shape="text" mt="8px" />

            <div className="sage-copilot-invoice-document__facts">
              {[0, 1, 2].map((index) => (
                <div key={index} className="sage-copilot-invoice-document__fact">
                  <Preview loading width="56px" height="10px" shape="text" />
                  <Preview loading width="72px" height="12px" shape="text" mt="8px" />
                </div>
              ))}
            </div>
          </section>

          <section className="sage-copilot-invoice-document__lines" aria-hidden="true">
            <div className="sage-copilot-invoice-canvas-skeleton__lines">
              {[0, 1, 2].map((index) => (
                <Preview
                  key={index}
                  loading
                  width={index === 0 ? "100%" : "85%"}
                  height="12px"
                  shape="text"
                  mt={index === 0 ? "0" : "12px"}
                />
              ))}
            </div>

            <div className="sage-copilot-invoice-document__totals-row">
              <div className="sage-copilot-invoice-document__totals">
                <Preview loading lines={3} width="min(100%, 180px)" />
              </div>
            </div>
          </section>
        </article>
      </div>
    </>
  );
}

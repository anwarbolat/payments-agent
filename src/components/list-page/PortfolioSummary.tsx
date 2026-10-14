import type { CSSProperties } from "react";
import "./portfolio-summary.css";

export type PortfolioSummarySegment = {
  id: string;
  amountLabel: string;
  caption: string;
};

type PortfolioSummaryProps = {
  segments: readonly PortfolioSummarySegment[];
  activeFilter: string | null;
  onFilterChange: (id: string | null) => void;
  ariaLabel: string;
  summaryGroupLabel: string;
  filterGroupLabel: string;
  allItemsLiveMessage: string;
  activeFilterLiveMessage: (segmentId: string) => string;
};

/** Receivables portfolio strip — shared by Customers and Invoices lists. */
export default function PortfolioSummary({
  segments,
  activeFilter,
  onFilterChange,
  ariaLabel,
  summaryGroupLabel,
  filterGroupLabel,
  allItemsLiveMessage,
  activeFilterLiveMessage,
}: PortfolioSummaryProps) {
  const activateSegment = (id: string) => {
    onFilterChange(activeFilter === id ? null : id);
  };

  const segmentCount = segments.length;

  return (
    <div className="portfolio-summary" aria-label={ariaLabel}>
      <div
        className="portfolio-summary__grid"
        role="group"
        aria-label={summaryGroupLabel}
        style={
          {
            "--portfolio-segment-count": segmentCount,
          } as CSSProperties
        }
      >
        {segments.map((segment) => {
          const pressed = segment.id === activeFilter;
          return (
            <button
              key={segment.id}
              type="button"
              aria-pressed={pressed}
              className={[
                "portfolio-summary__segment",
                `portfolio-summary__segment--${segment.id}`,
                pressed ? "portfolio-summary__segment--selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => activateSegment(segment.id)}
            >
              <span className="portfolio-summary__amount">{segment.amountLabel}</span>
              <span className="portfolio-summary__caption-row">
                <span className="portfolio-summary__caption">{segment.caption}</span>
                {pressed ? (
                  <span className="portfolio-summary__clear" aria-hidden="true">
                    Clear
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <div className="portfolio-summary__bar" role="group" aria-label={filterGroupLabel}>
        {segments.map((segment) => {
          const pressed = segment.id === activeFilter;
          return (
            <button
              key={segment.id}
              type="button"
              aria-pressed={pressed}
              aria-label={
                pressed ? `Clear filter, ${segment.caption}` : `Filter by ${segment.caption}`
              }
              className={[
                "portfolio-summary__bar-chunk",
                `portfolio-summary__bar-chunk--${segment.id}`,
                pressed ? "portfolio-summary__bar-chunk--selected" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => activateSegment(segment.id)}
            />
          );
        })}
      </div>

      <p className="portfolio-summary__sr-only" aria-live="polite">
        {activeFilter ? activeFilterLiveMessage(activeFilter) : allItemsLiveMessage}
      </p>
    </div>
  );
}

import Typography from "carbon-react/lib/components/typography";
import {
  MOCK_FOLLOW_UP_RESPONSE,
  MOCK_INITIAL_RESPONSE,
  type ProfitTrendPayload,
} from "../../data/profitTrendMockData";
import { ProfitTrendChart } from "./ProfitTrendChart";

type RichSpan =
  | { type: "text"; text: string }
  | { type: "strong"; text: string };

/** Renders copy spans at regular weight — no bold figures. */
function RichText({ parts }: { parts: readonly RichSpan[] }) {
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>{part.text}</span>
      ))}
    </>
  );
}

type ProfitTrendResponseProps = {
  profitTrend: ProfitTrendPayload;
};

/**
 * Inline Copilot answer for the profit-trend walkthrough.
 * Feels like one assistant reply: summary → chart → insight → next step.
 */
export function ProfitTrendResponse({ profitTrend }: ProfitTrendResponseProps) {
  if (profitTrend.variant === "follow-up") {
    const copy = MOCK_FOLLOW_UP_RESPONSE;

    return (
      <div className="sage-copilot-profit-trend">
        <Typography
          variant="p"
          margin={0}
          className="sage-copilot-message__body sage-copilot-profit-trend__headline"
        >
          <strong>{copy.headline}</strong>
        </Typography>

        <Typography variant="p" margin={0} className="sage-copilot-message__body">
          {copy.intro}
        </Typography>

        <ul className="sage-copilot-profit-trend__list">
          {copy.summaryBullets.map((parts, index) => (
            <li key={index}>
              <Typography variant="p" margin={0} className="sage-copilot-message__body">
                <RichText parts={parts} />
              </Typography>
            </li>
          ))}
        </ul>

        <Typography
          variant="p"
          margin={0}
          className="sage-copilot-message__body sage-copilot-profit-trend__section-title"
        >
          <strong>{copy.biggestChangesTitle}</strong>
        </Typography>

        <ul className="sage-copilot-profit-trend__list">
          {copy.biggestChanges.map((parts, index) => (
            <li key={index}>
              <Typography variant="p" margin={0} className="sage-copilot-message__body">
                <RichText parts={parts} />
              </Typography>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const copy = MOCK_INITIAL_RESPONSE;

  return (
    <div className="sage-copilot-profit-trend">
      <Typography
        variant="p"
        margin={0}
        className="sage-copilot-message__body sage-copilot-profit-trend__headline"
      >
        <strong>{copy.headline}</strong>
      </Typography>

      <Typography variant="p" margin={0} className="sage-copilot-message__body">
        <RichText parts={copy.body} />
      </Typography>

      <Typography variant="p" margin={0} className="sage-copilot-message__body">
        {copy.dipNote}
      </Typography>

      <ProfitTrendChart title={copy.chartTitle} />

      <Typography
        variant="p"
        margin={0}
        className="sage-copilot-message__body sage-copilot-profit-trend__section-title"
      >
        <strong>{copy.insightTitle}</strong>
      </Typography>

      <Typography variant="p" margin={0} className="sage-copilot-message__body">
        <RichText parts={copy.insightBody} />
      </Typography>

      <Typography
        variant="p"
        margin={0}
        className="sage-copilot-message__body sage-copilot-profit-trend__section-title"
      >
        <strong>{copy.followUpTitle}</strong>
      </Typography>

      <Typography variant="p" margin={0} className="sage-copilot-message__body">
        {copy.followUpBody}
      </Typography>
    </div>
  );
}

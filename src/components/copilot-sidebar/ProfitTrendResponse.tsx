import type { ReactNode } from "react";
import Typography from "carbon-react/lib/components/typography";
import {
  MOCK_FOLLOW_UP_RESPONSE,
  MOCK_INITIAL_RESPONSE,
  type ProfitTrendPayload,
} from "../../data/profitTrendMockData";
import { ProfitTrendChart } from "./ProfitTrendChart";
import { StreamingText, toStreamWords } from "./StreamingText";

/** The chart counts as this many "words" so the stream pauses briefly before it. */
const CHART_STREAM_WEIGHT = 6;

type RichSpan = { readonly type: "text" | "strong"; readonly text: string };

/** Copy spans render at regular weight — no bold figures — so they stream as plain text. */
const joinSpans = (parts: readonly RichSpan[]) => parts.map((part) => part.text).join("");

type ResponseBlock =
  | { type: "headline" | "paragraph" | "section-title"; text: string }
  | { type: "list"; items: string[] }
  | { type: "chart"; title: string };

/**
 * Inline Copilot answer for the profit-trend walkthrough, in reading order:
 * summary → chart → insight → next step.
 */
function getResponseBlocks(variant: ProfitTrendPayload["variant"]): ResponseBlock[] {
  if (variant === "follow-up") {
    const copy = MOCK_FOLLOW_UP_RESPONSE;
    return [
      { type: "headline", text: copy.headline },
      { type: "paragraph", text: copy.intro },
      { type: "list", items: copy.summaryBullets.map(joinSpans) },
      { type: "section-title", text: copy.biggestChangesTitle },
      { type: "list", items: copy.biggestChanges.map(joinSpans) },
    ];
  }

  const copy = MOCK_INITIAL_RESPONSE;
  return [
    { type: "headline", text: copy.headline },
    { type: "paragraph", text: joinSpans(copy.body) },
    { type: "paragraph", text: copy.dipNote },
    { type: "chart", title: copy.chartTitle },
    { type: "section-title", text: copy.insightTitle },
    { type: "paragraph", text: joinSpans(copy.insightBody) },
    { type: "section-title", text: copy.followUpTitle },
    { type: "paragraph", text: copy.followUpBody },
  ];
}

function blockWordCount(block: ResponseBlock): number {
  if (block.type === "chart") return CHART_STREAM_WEIGHT;
  if (block.type === "list") {
    return block.items.reduce((sum, item) => sum + toStreamWords(item).length, 0);
  }
  return toStreamWords(block.text).length;
}

/**
 * Flat word sequence for the reply streamer — sets the length and pacing.
 * The chart is represented by placeholder beats so the stream pauses before it.
 */
export function getProfitTrendStreamWords(profitTrend: ProfitTrendPayload): string[] {
  return getResponseBlocks(profitTrend.variant).flatMap((block) => {
    if (block.type === "chart") return Array.from({ length: blockWordCount(block) }, () => "");
    if (block.type === "list") return block.items.flatMap(toStreamWords);
    return toStreamWords(block.text);
  });
}

/** Returns the first `budget` words of `text`, plus how much budget is left. */
function takeWords(text: string, budget: number): [string, number] {
  const words = toStreamWords(text);
  const visible = Math.max(0, Math.min(words.length, budget));
  return [words.slice(0, visible).join("").trimEnd(), budget - visible];
}

function TextLine({
  className,
  strong,
  text,
  streaming,
}: {
  className?: string;
  strong?: boolean;
  text: string;
  streaming: boolean;
}) {
  const body = <StreamingText text={text} streaming={streaming} />;
  return (
    <Typography
      variant="p"
      margin={0}
      className={`sage-copilot-message__body${className ? ` ${className}` : ""}`}
    >
      {strong ? <strong>{body}</strong> : body}
    </Typography>
  );
}

type ProfitTrendResponseProps = {
  profitTrend: ProfitTrendPayload;
  /** Words revealed so far while streaming; omit to show the full answer. */
  revealedWords?: number;
};

export function ProfitTrendResponse({ profitTrend, revealedWords }: ProfitTrendResponseProps) {
  const streaming = revealedWords !== undefined;
  let budget = revealedWords ?? Number.POSITIVE_INFINITY;
  const rendered: ReactNode[] = [];

  for (const [index, block] of getResponseBlocks(profitTrend.variant).entries()) {
    if (budget <= 0) break;

    if (block.type === "chart") {
      if (budget < CHART_STREAM_WEIGHT) break;
      budget -= CHART_STREAM_WEIGHT;
      rendered.push(<ProfitTrendChart key={index} title={block.title} />);
      continue;
    }

    if (block.type === "list") {
      const items: string[] = [];
      for (const item of block.items) {
        if (budget <= 0) break;
        const [visibleText, remaining] = takeWords(item, budget);
        budget = remaining;
        items.push(visibleText);
      }
      rendered.push(
        <ul key={index} className="sage-copilot-profit-trend__list">
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <TextLine text={item} streaming={streaming} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    const [visibleText, remaining] = takeWords(block.text, budget);
    budget = remaining;
    rendered.push(
      <TextLine
        key={index}
        text={visibleText}
        streaming={streaming}
        strong={block.type !== "paragraph"}
        className={
          block.type === "headline"
            ? "sage-copilot-profit-trend__headline"
            : block.type === "section-title"
              ? "sage-copilot-profit-trend__section-title"
              : undefined
        }
      />,
    );
  }

  return <div className="sage-copilot-profit-trend">{rendered}</div>;
}

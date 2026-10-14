import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconRefresh } from "@tabler/icons-react";
import type { BusinessFeedTaskHistoryEntry } from "../../data/businessFeedTaskPageData";
import ShellIcon from "../product-shell/ShellIcon";

type BusinessFeedTaskHistoryPanelProps = {
  lastUpdated: string;
  entries: readonly BusinessFeedTaskHistoryEntry[];
  onRefresh: () => void;
};

export default function BusinessFeedTaskHistoryPanel({
  lastUpdated,
  entries,
  onRefresh,
}: BusinessFeedTaskHistoryPanelProps) {
  return (
    <section className="business-feed-task-page__card business-feed-task-page__history-card" aria-labelledby="task-history-title">
      <header className="business-feed-task-page__history-header">
        <Typography id="task-history-title" variant="h4" as="h2" mb={0}>
          Task history
        </Typography>
        <div className="business-feed-task-page__history-refresh">
          <span aria-live="polite">Last updated: {lastUpdated}</span>
          <ButtonNext variant="default" variantType="subtle" size="small" onClick={onRefresh}>
            <span className="business-feed-task-page__button-content">
              Refresh
              <ShellIcon icon={IconRefresh} size={16} />
            </span>
          </ButtonNext>
        </div>
      </header>

      {entries.length > 0 ? (
        <ol className="business-feed-task-page__timeline">
          {entries.map((entry) => (
            <li key={entry.id} className="business-feed-task-page__timeline-entry">
              <span className="business-feed-task-page__actor" aria-hidden>
                {entry.actorAvatarSrc ? (
                  <img src={entry.actorAvatarSrc} alt="" />
                ) : (
                  entry.actorInitials
                )}
              </span>
              <p className="business-feed-task-page__history-event">
                <strong>{entry.actorName}</strong> {entry.action}
              </p>
              <dl className="business-feed-task-page__history-time">
                <div>
                  <dt>Date</dt>
                  <dd>{entry.date}</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>{entry.time}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      ) : (
        <Typography variant="p" as="p" mb={0}>
          No task history yet.
        </Typography>
      )}
    </section>
  );
}

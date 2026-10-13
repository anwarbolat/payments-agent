import Typography from "carbon-react/lib/components/typography";
import "./business-feed-empty-state.css";

type BusinessFeedEmptyStateProps = {
  title?: string;
  description?: string;
};

/** Shared empty state for Home Business Feed and the full Work queue. */
export default function BusinessFeedEmptyState({
  title = "You’re all caught up",
  description = "New work will appear here when it needs your attention.",
}: BusinessFeedEmptyStateProps) {
  return (
    <div className="business-feed-empty-state" role="status">
      <Typography variant="h3" as="h3" mb={1}>
        {title}
      </Typography>
      <Typography variant="p" as="p" mb={0}>
        {description}
      </Typography>
    </div>
  );
}

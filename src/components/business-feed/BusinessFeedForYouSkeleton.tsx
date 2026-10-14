import Preview from "carbon-react/lib/components/preview";
import {
  BUSINESS_FEED_HOME_ACTIVITY_SUMMARY,
  BUSINESS_FEED_HOME_PRIORITY_TASK,
} from "../../data/businessFeedOverviewTasks";
import "./business-feed-task-list.css";
import "./work-queue-transaction-steps.css";
import "./business-feed-for-you-skeleton.css";

function previewWidthForText(text: string, minPx = 72, maxPx = 520): string {
  const px = Math.min(maxPx, Math.max(minPx, Math.round(text.length * 6.5)));
  return `min(100%, ${px}px)`;
}

type BusinessFeedForYouSkeletonProps = {
  loadingAriaLabel?: string;
};

/** Lazy-load placeholder — mirrors one priority BusinessFeedTaskList row + activity summary. */
export default function BusinessFeedForYouSkeleton({
  loadingAriaLabel = "Loading business feed priorities",
}: BusinessFeedForYouSkeletonProps) {
  const task = BUSINESS_FEED_HOME_PRIORITY_TASK;
  const summaryPreview = `${task.summaryBeforeEmphasis}${task.summaryEmphasis}${task.summaryAfterEmphasis}`;

  return (
    <div
      className="business-feed-for-you-skeleton"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={loadingAriaLabel}
    >
      <ul className="business-feed-task-list business-feed-task-list--surface">
        <li
          className="business-feed-task-list__row business-feed-task-list__row--with-completed-work business-feed-for-you-skeleton__row"
          aria-hidden="true"
        >
          <div className="business-feed-task-list__content">
            <div className="business-feed-task-list__title-row">
              <Preview
                loading
                width={previewWidthForText(task.title, 160, 320)}
                height="21px"
                shape="text"
              />
              {task.secondaryStatusLabel ? (
                <Preview loading width="72px" height="20px" shape="rectangle-round" />
              ) : null}
            </div>
            <Preview
              loading
              width={previewWidthForText(summaryPreview, 240, 560)}
              height="16px"
              shape="text"
            />
            <ol className="work-queue-steps business-feed-for-you-skeleton__steps">
              <li className="work-queue-step work-queue-step--description-only">
                <Preview loading width="18px" height="18px" shape="circle" />
                <Preview
                  loading
                  width={previewWidthForText("Copilot reviewed 42 transactions", 160, 280)}
                  height="16px"
                  shape="text"
                />
              </li>
              <li className="work-queue-step work-queue-step--current">
                <Preview loading width="18px" height="18px" shape="circle" />
                <Preview
                  loading
                  width={previewWidthForText("Copilot needs your input on 3 transactions", 200, 340)}
                  height="18px"
                  shape="text"
                />
              </li>
              <li className="work-queue-step work-queue-step--locked">
                <Preview loading width="18px" height="18px" shape="circle" />
                <div className="work-queue-step__content">
                  <Preview
                    loading
                    width={previewWidthForText("Submit quarterly return", 140, 220)}
                    height="18px"
                    shape="text"
                  />
                  <Preview
                    loading
                    width={previewWidthForText(
                      "Review and confirm every transaction before you submit your quarterly return.",
                      240,
                      480,
                    )}
                    height="16px"
                    shape="text"
                  />
                </div>
              </li>
            </ol>
          </div>
          <div className="business-feed-task-list__actions">
            <Preview
              loading
              width={previewWidthForText(task.primaryActionLabel, 120, 220)}
              height="40px"
              shape="rectangle-round"
            />
            <Preview loading width="40px" height="40px" shape="rectangle-round" />
          </div>
        </li>
      </ul>

      <section
        className="business-feed-v2-layout__activity-summary business-feed-for-you-skeleton__activity"
        aria-hidden="true"
      >
        <Preview
          loading
          width={previewWidthForText(BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.title, 120, 200)}
          height="16px"
          shape="text"
        />
        <Preview
          loading
          width={previewWidthForText(BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.description, 200, 420)}
          height="16px"
          shape="text"
        />
        <Preview
          loading
          width={previewWidthForText(BUSINESS_FEED_HOME_ACTIVITY_SUMMARY.actionLabel, 88, 120)}
          height="32px"
          shape="rectangle-round"
        />
      </section>
    </div>
  );
}

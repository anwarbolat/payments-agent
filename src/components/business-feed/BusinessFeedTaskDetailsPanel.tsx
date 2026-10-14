import Typography from "carbon-react/lib/components/typography";
import type { BusinessFeedTaskPageData } from "../../data/businessFeedTaskPageData";

type BusinessFeedTaskDetailsPanelProps = {
  task: BusinessFeedTaskPageData;
};

export default function BusinessFeedTaskDetailsPanel({ task }: BusinessFeedTaskDetailsPanelProps) {

  return (
    <div className="business-feed-task-page__details-stack">
      <section className="business-feed-task-page__card" aria-labelledby="task-description-title">
        <Typography id="task-description-title" variant="h4" as="h2" mb={0}>
          Description
        </Typography>
        <Typography variant="p" as="p" mb={0}>
          {task.description}
        </Typography>
      </section>

      <section className="business-feed-task-page__card" aria-labelledby="task-assignee-title">
        <Typography id="task-assignee-title" variant="h4" as="h2" mb={0}>
          Assigned to
        </Typography>
        <Typography variant="p" as="p" mb={0}>
          {task.assignedTo}
        </Typography>
      </section>

      <section className="business-feed-task-page__card" aria-labelledby="task-more-information-title">
        <Typography id="task-more-information-title" variant="h4" as="h2" mb={0}>
          More information
        </Typography>
        <dl className="business-feed-task-page__metadata-grid">
          <div>
            <dt>Associated product</dt>
            <dd>{task.associatedProduct}</dd>
          </div>
          <div>
            <dt>Task created on</dt>
            <dd>{task.createdOn}</dd>
          </div>
          <div>
            <dt>Task created by</dt>
            <dd className="business-feed-task-page__creator">
              <span className="business-feed-task-page__actor" aria-hidden>
                S
              </span>
              <span>{task.createdBy}</span>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowRight } from "@tabler/icons-react";
import CompanionAppDialog from "../../components/bills/CompanionAppDialog";
import ShellIcon from "../../components/product-shell/ShellIcon";
import ConstellationGrid from "../../components/ui/constellation-grid";
import { WELCOME_GETTING_STARTED_FEATURED } from "../../data/welcomeGettingStartedFeatured";
import {
  buildGettingStartedAgentHubTask,
  buildGettingStartedPlan,
  WELCOME_GETTING_STARTED_TASKS,
  type WelcomeGettingStartedTask,
} from "../../data/welcomeGettingStartedTasks";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { getWelcomeFirstName } from "./WelcomeWizardLayout";
import { useWelcomeWizard } from "./WelcomeWizardContext";
import { WELCOME_ROUTES } from "./welcomeRoutes";
import "./welcome-getting-started.css";

type TaskCardProps = {
  task: WelcomeGettingStartedTask;
  onStart: (task: WelcomeGettingStartedTask) => void;
};

function CompactTaskCard({ task, onStart }: TaskCardProps) {
  return (
    <button
      type="button"
      className="welcome-plan-card welcome-plan-card--compact"
      onClick={() => onStart(task)}
    >
      <span className="welcome-plan-card__illustration" aria-hidden>
        <img src={task.illustrationSrc} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="welcome-plan-card__copy">
        <Typography className="welcome-plan-card__title" variant="strong" as="span" mb={0}>
          {task.title}
        </Typography>
        <Typography
          className="welcome-plan-card__description"
          variant="p"
          size="M"
          tint="alt"
          as="span"
          mb={0}
        >
          {task.description}
        </Typography>
      </span>
      <span className="welcome-plan-card__chevron" aria-hidden>
        <ShellIcon icon={IconArrowRight} size={16} strokeWidth={2} />
      </span>
    </button>
  );
}

export default function WelcomeGettingStartedPage() {
  const navigate = useNavigate();
  const [companionAppDialogOpen, setCompanionAppDialogOpen] = useState(false);
  const { draft } = useWelcomeWizard();
  const { startAgentHubTask } = useAskSageCopilot();
  const firstName = getWelcomeFirstName();

  const plan = useMemo(
    () => buildGettingStartedPlan(draft.selectedIntentIds),
    [draft.selectedIntentIds],
  );

  const featuredLeadTask = useMemo(
    () =>
      WELCOME_GETTING_STARTED_TASKS.find(
        (task) => task.id === WELCOME_GETTING_STARTED_FEATURED.leadTaskId,
      ),
    [],
  );

  const handleStartTask = (task: WelcomeGettingStartedTask) => {
    startAgentHubTask(buildGettingStartedAgentHubTask(task), {
      returnPath: WELCOME_ROUTES.gettingStarted,
    });
  };

  const handleActivateTask = (task: WelcomeGettingStartedTask) => {
    if (task.navigatePath) {
      navigate(task.navigatePath);
      return;
    }

    if (task.opensCompanionAppDialog) {
      setCompanionAppDialogOpen(true);
      return;
    }

    handleStartTask(task);
  };

  const handleFeaturedStart = () => {
    if (!featuredLeadTask) return;
    handleStartTask(featuredLeadTask);
  };

  return (
    <div className="product-shell-page welcome-getting-started-page">
      <div className="welcome-plan">
        <header className="welcome-plan__header">
          <Typography variant="h1" as="h1" mb={1}>
            {firstName}, here&apos;s your personalised plan
          </Typography>
          <Typography variant="p" as="p" m={0}>
            Based on what you shared, these tasks are ordered for your business. Pick
            one to work through it with Copilot.
          </Typography>
        </header>

        <section className="welcome-plan__featured" aria-labelledby="welcome-plan-featured-title">
          <ConstellationGrid />
          <span className="welcome-plan__featured-wash" aria-hidden />

          <div className="welcome-plan__featured-copy">
            <Typography
              className="welcome-plan__featured-eyebrow"
              variant="small"
              as="p"
              mb={0}
            >
              {WELCOME_GETTING_STARTED_FEATURED.eyebrow}
            </Typography>
            <Typography variant="h2" as="h2" id="welcome-plan-featured-title" m={0}>
              {WELCOME_GETTING_STARTED_FEATURED.title}
            </Typography>
            <Typography variant="p" as="p" m={0}>
              {WELCOME_GETTING_STARTED_FEATURED.description}
            </Typography>
          </div>

          <ol className="welcome-plan__featured-steps" aria-label="Getting paid in three steps">
            {WELCOME_GETTING_STARTED_FEATURED.steps.map((step) => (
              <li key={step.id} className="welcome-plan__featured-step">
                <span className="welcome-plan__featured-step-illustration" aria-hidden>
                  <img src={step.illustrationSrc} alt="" loading="lazy" decoding="async" />
                </span>
                <div className="welcome-plan__featured-step-copy">
                  <Typography
                    className="welcome-plan__featured-step-label"
                    variant="small"
                    as="span"
                    mb={0}
                  >
                    {step.label}
                  </Typography>
                  <Typography variant="p" as="p" m={0}>
                    {step.copy}
                  </Typography>
                </div>
              </li>
            ))}
          </ol>

          <div className="welcome-plan__featured-action">
            <ButtonNext
              variantType="primary"
              size="medium"
              type="button"
              onClick={handleFeaturedStart}
              disabled={!featuredLeadTask}
            >
              {WELCOME_GETTING_STARTED_FEATURED.ctaLabel}
              <ShellIcon icon={IconArrowRight} size={16} strokeWidth={2} />
            </ButtonNext>
          </div>
        </section>

        <div className="welcome-plan__groups">
          {plan.groups.map(({ group, tasks }) => {
            const headingId = `welcome-plan-group-${group.id}`;

            return (
              <section key={group.id} className="welcome-plan__group" aria-labelledby={headingId}>
                <div className="welcome-plan__group-heading">
                  <Typography variant="section-heading" as="h2" id={headingId} m={0}>
                    {group.label}
                  </Typography>
                  <Typography variant="p" size="M" tint="alt" as="p" m={0}>
                    {group.description}
                  </Typography>
                </div>
                <ul className="welcome-plan__group-grid">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <CompactTaskCard task={task} onStart={handleActivateTask} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {companionAppDialogOpen ? (
        <CompanionAppDialog
          onCancel={() => setCompanionAppDialogOpen(false)}
          onLinkSent={() => undefined}
        />
      ) : null}
    </div>
  );
}

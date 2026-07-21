import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconCircleCheck, IconCircle, IconCircleDot } from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { PRODUCT_SHELL_SETUP } from "../../data/productShellNav";
import {
  SETUP_GUIDE_PAGE,
  SETUP_GUIDE_STEPS,
  type SetupGuideStep,
} from "../../data/setupGuideData";
import "./setup-guide.css";

function StepStatusIcon({ step }: { step: SetupGuideStep }) {
  if (step.status === "complete") {
    return <ShellIcon icon={IconCircleCheck} size={20} className="setup-guide-step__icon setup-guide-step__icon--complete" />;
  }

  if (step.status === "current") {
    return <ShellIcon icon={IconCircleDot} size={20} className="setup-guide-step__icon setup-guide-step__icon--current" />;
  }

  return <ShellIcon icon={IconCircle} size={20} className="setup-guide-step__icon setup-guide-step__icon--upcoming" />;
}

/** Home landing — onboarding checklist for new Sage Business Cloud customers. */
export default function SetupGuidePage() {
  const currentStep = SETUP_GUIDE_STEPS.find((step) => step.status === "current");

  return (
    <div className="product-shell-page setup-guide-page">
      <header className="setup-guide-page__header">
        <Typography variant="h1" as="h1" mb={1}>
          {SETUP_GUIDE_PAGE.title}
        </Typography>
        <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
          {SETUP_GUIDE_PAGE.subtitle}
        </Typography>
      </header>

      <section className="setup-guide-page__summary" aria-labelledby="setup-guide-progress-heading">
        <div className="setup-guide-page__summary-copy">
          <Typography variant="strong" as="p" id="setup-guide-progress-heading" mb={0}>
            {SETUP_GUIDE_PAGE.progressLabel}
          </Typography>
          <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
            {PRODUCT_SHELL_SETUP.nextStep}
          </Typography>
        </div>
        <div className="setup-guide-page__progress-wrap">
          <span className="setup-guide-page__progress-value">{PRODUCT_SHELL_SETUP.progress}%</span>
          <span
            className="setup-guide-page__progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={PRODUCT_SHELL_SETUP.progress}
            aria-label="Setup progress"
          >
            <span
              className="setup-guide-page__progress-fill"
              style={{ width: `${PRODUCT_SHELL_SETUP.progress}%` }}
            />
          </span>
        </div>
      </section>

      {currentStep?.actionLabel ? (
        <div className="setup-guide-page__cta">
          {/* PROTOTYPE: CTA does not open bank connection — wire when exploring that flow. */}
          <ButtonNext>{currentStep.actionLabel}</ButtonNext>
        </div>
      ) : null}

      <ol className="setup-guide-steps" aria-label="Setup steps">
        {SETUP_GUIDE_STEPS.map((step, index) => (
          <li
            key={step.id}
            className={`setup-guide-step setup-guide-step--${step.status}`}
            aria-current={step.status === "current" ? "step" : undefined}
          >
            <span className="setup-guide-step__marker" aria-hidden>
              <StepStatusIcon step={step} />
            </span>
            <div className="setup-guide-step__content">
              <Typography variant="strong" as="h2" mb={0} className="setup-guide-step__title">
                <span className="setup-guide-step__index">{index + 1}.</span> {step.title}
              </Typography>
              <Typography variant="p" as="p" color="var(--product-shell-ink-muted)" m={0}>
                {step.description}
              </Typography>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

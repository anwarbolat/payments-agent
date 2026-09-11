import {
  ACCOUNTANT_MODE_STEPS,
  type AccountantModeStep,
  type AccountantModeStepProgress,
  type AccountantModeStepId,
  type AccountantModeStepStatus,
} from "../../data/accountantModeSteps";

type AccountantModeStepsProps = {
  /** The steps this persona works through. */
  steps?: readonly AccountantModeStep[];
  statuses: Record<AccountantModeStepId, AccountantModeStepStatus>;
  /** How much of each step is done, for its progress bar. */
  progress: Record<AccountantModeStepId, AccountantModeStepProgress>;
  selectedStepId: AccountantModeStepId;
  onSelectStep: (stepId: AccountantModeStepId) => void;
};

/**
 * Accountant mode period-close checklist. Statuses are derived from the
 * transactions in view, so they move on their own as work is posted.
 */
export default function AccountantModeSteps({
  steps = ACCOUNTANT_MODE_STEPS,
  statuses,
  progress,
  selectedStepId,
  onSelectStep,
}: AccountantModeStepsProps) {
  return (
    <nav className="accountant-mode-steps" aria-label="Accountant mode steps">
      <ol className="accountant-mode-steps__list">
        {steps.map((step, index) => {
          const status = statuses[step.id];
          const { done, total } = progress[step.id];
          const percentage = total === 0 ? 100 : Math.round((done / total) * 100);
          const isSelected = step.id === selectedStepId;

          return (
            <li key={step.id} className="accountant-mode-steps__item">
              <button
                type="button"
                className={`accountant-mode-steps__step${
                  isSelected ? " accountant-mode-steps__step--selected" : ""
                }`}
                aria-current={isSelected ? "step" : undefined}
                onClick={() => onSelectStep(step.id)}
              >
                <span className="accountant-mode-steps__label">
                  {index + 1}. {step.label}
                </span>

                <span className="accountant-mode-steps__progress">
                  <span
                    className="accountant-mode-steps__progress-track"
                    role="progressbar"
                    aria-valuenow={done}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-label={`${step.label}: ${done} of ${total} done`}
                  >
                    <span
                      className={`accountant-mode-steps__progress-fill accountant-mode-steps__progress-fill--${status}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </span>
                  <span className="accountant-mode-steps__progress-label">
                    {done} of {total}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

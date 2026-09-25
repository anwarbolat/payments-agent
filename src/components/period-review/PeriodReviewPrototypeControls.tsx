export type PeriodReviewPrototypeListState =
  | "transactions"
  | "empty-requires-review"
  | "empty-reviewed";

const PROTOTYPE_LIST_STATES: readonly {
  id: PeriodReviewPrototypeListState;
  label: string;
}[] = [
  { id: "transactions", label: "Transactions" },
  { id: "empty-requires-review", label: "Empty review" },
  { id: "empty-reviewed", label: "Empty reviewed" },
];

type PeriodReviewPrototypeControlsProps = {
  activeState: PeriodReviewPrototypeListState;
  onChange: (state: PeriodReviewPrototypeListState) => void;
};

/** PROTOTYPE ONLY — review scaffolding, deliberately separate from product UI. */
export default function PeriodReviewPrototypeControls({
  activeState,
  onChange,
}: PeriodReviewPrototypeControlsProps) {
  return (
    <aside className="period-review-prototype-controls" aria-label="Period Review prototype controls">
      <p className="period-review-prototype-controls__caption">Prototype · List state</p>
      <div className="period-review-prototype-controls__options" role="group" aria-label="Transaction list state">
        {PROTOTYPE_LIST_STATES.map((state) => {
          const isActive = activeState === state.id;

          return (
            <button
              key={state.id}
              type="button"
              className={`period-review-prototype-controls__option${
                isActive ? " period-review-prototype-controls__option--active" : ""
              }`}
              aria-pressed={isActive}
              onClick={() => onChange(state.id)}
            >
              {state.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}

import { useState } from "react";
import {
  ThreadedChoicePicker,
  type ThreadedChoiceAnswer,
} from "../ChoicePicker";
import {
  CHASE_EXTRA_QUESTION,
  CHASE_STYLE_QUESTION,
} from "../../data/overdueInvoicesChaseData";

const QUICK_PICK_DISMISS_RESPONSE =
  "response: [User dismissed — do not proceed, wait for next instruction]";
const QUICK_PICK_DISMISS_ASSISTANT = "Copilot: waiting";

function formatChaseChatBlock(
  styleAnswer: ThreadedChoiceAnswer,
  extraAnswer: ThreadedChoiceAnswer,
) {
  return `Q: ${CHASE_STYLE_QUESTION.prompt}\nA: ${styleAnswer.value}\n\nQ: ${CHASE_EXTRA_QUESTION.prompt}\nA: ${extraAnswer.value}`;
}

type ChaseOverdueQuickPickProps = {
  onExchange: (userBlock: string, assistantReply: string) => void;
};

export function ChaseOverdueQuickPick({ onExchange }: ChaseOverdueQuickPickProps) {
  const [styleAnswer, setStyleAnswer] = useState<ThreadedChoiceAnswer | null>(null);

  const dismissQuickPick = () => {
    onExchange(QUICK_PICK_DISMISS_RESPONSE, QUICK_PICK_DISMISS_ASSISTANT);
  };

  if (!styleAnswer) {
    return (
      <div
        className="sage-copilot-quick-pick"
        role="dialog"
        aria-modal="true"
        aria-label="Quick pick — choose chase style"
      >
        <ThreadedChoicePicker
          questions={[CHASE_STYLE_QUESTION]}
          stepDisplay={{ current: 1, total: 2 }}
          primaryIconPosition="after"
          onComplete={(answers) => {
            const firstAnswer = answers[0];
            if (firstAnswer) {
              setStyleAnswer(firstAnswer);
            }
          }}
          onSkip={() =>
            onExchange(`Q: ${CHASE_STYLE_QUESTION.prompt}\nA: No preference`, "")
          }
          onDismiss={dismissQuickPick}
        />
      </div>
    );
  }

  return (
    <div
      className="sage-copilot-quick-pick"
      role="dialog"
      aria-modal="true"
      aria-label="Quick pick — chase reminder options"
    >
      <ThreadedChoicePicker
        questions={[CHASE_EXTRA_QUESTION]}
        stepDisplay={{ current: 2, total: 2 }}
        onPreviousStep={() => setStyleAnswer(null)}
        primaryIconPosition="after"
        onComplete={(answers) => {
          const extraAnswer = answers[0];
          if (!extraAnswer) return;
          onExchange(formatChaseChatBlock(styleAnswer, extraAnswer), "");
        }}
        onSkip={() =>
          onExchange(
            `Q: ${CHASE_STYLE_QUESTION.prompt}\nA: ${styleAnswer.value}\n\nQ: ${CHASE_EXTRA_QUESTION.prompt}\nA: No preference`,
            "",
          )
        }
        onDismiss={dismissQuickPick}
      />
    </div>
  );
}

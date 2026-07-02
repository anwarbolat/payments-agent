import { useState } from "react";
import {
  ThreadedChoicePicker,
  type ThreadedChoiceAnswer,
  type ThreadedChoiceQuestion,
} from "../ChoicePicker";
import {
  INVOICE_DISCOUNT_TYPE_QUESTION,
  getInvoiceDiscountValueQuestion,
} from "./workflows";

const QUICK_PICK_DISMISS_RESPONSE =
  "response: [User dismissed — do not proceed, wait for next instruction]";
const QUICK_PICK_DISMISS_ASSISTANT = "Copilot: waiting";

function formatDiscountChatBlock(
  typeAnswer: ThreadedChoiceAnswer,
  valueAnswer: ThreadedChoiceAnswer,
  valueQuestion: ThreadedChoiceQuestion
) {
  return `Q: ${INVOICE_DISCOUNT_TYPE_QUESTION.prompt}\nA: ${typeAnswer.value}\n\nQ: ${valueQuestion.prompt}\nA: ${valueAnswer.value}`;
}

type InvoiceDiscountQuickPickProps = {
  onExchange: (userBlock: string, assistantReply: string) => void;
};

export function InvoiceDiscountQuickPick({ onExchange }: InvoiceDiscountQuickPickProps) {
  const [typeAnswer, setTypeAnswer] = useState<ThreadedChoiceAnswer | null>(null);

  const dismissQuickPick = () => {
    onExchange(QUICK_PICK_DISMISS_RESPONSE, QUICK_PICK_DISMISS_ASSISTANT);
  };

  if (!typeAnswer) {
    return (
      <div
        className="sage-copilot-quick-pick"
        role="dialog"
        aria-modal="true"
        aria-label="Quick pick — choose discount type"
      >
        <ThreadedChoicePicker
          questions={[INVOICE_DISCOUNT_TYPE_QUESTION]}
          stepDisplay={{ current: 1, total: 2 }}
          primaryIconPosition="after"
          onComplete={(answers) => {
            const firstAnswer = answers[0];
            if (firstAnswer) {
              setTypeAnswer(firstAnswer);
            }
          }}
          onSkip={() =>
            onExchange(`Q: ${INVOICE_DISCOUNT_TYPE_QUESTION.prompt}\nA: No preference`, "")
          }
          onDismiss={dismissQuickPick}
        />
      </div>
    );
  }

  const valueQuestion = getInvoiceDiscountValueQuestion(typeAnswer.optionId);

  return (
    <div
      className="sage-copilot-quick-pick"
      role="dialog"
      aria-modal="true"
      aria-label="Quick pick — choose discount amount"
    >
      <ThreadedChoicePicker
        questions={[valueQuestion]}
        stepDisplay={{ current: 2, total: 2 }}
        onPreviousStep={() => setTypeAnswer(null)}
        primaryIconPosition="after"
        onComplete={(answers) => {
          const valueAnswer = answers[0];
          if (!valueAnswer) return;
          onExchange(formatDiscountChatBlock(typeAnswer, valueAnswer, valueQuestion), "");
        }}
        onSkip={() =>
          onExchange(
            `Q: ${INVOICE_DISCOUNT_TYPE_QUESTION.prompt}\nA: ${typeAnswer.value}\n\nQ: ${valueQuestion.prompt}\nA: No preference`,
            ""
          )
        }
        onDismiss={dismissQuickPick}
      />
    </div>
  );
}

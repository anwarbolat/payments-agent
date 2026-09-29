import { useState } from "react";
import {
  ChoicePicker,
  RankPicker,
  ThreadedChoicePicker,
  type RankPickerConfirmPayload,
  type ThreadedChoiceAnswer,
  type ThreadedChoiceQuestion,
} from "../ChoicePicker";
import {
  quickPickMultiOptions,
  quickPickMultiPrompt,
  quickPickRankOptions,
  quickPickRankPrompt,
  quickPickSingleOptions,
  quickPickSinglePrompt,
  quickPickThreadedQuestions,
} from "../../data/quickPickUiPatterns";
import type { CopilotChatScenario, CopilotQuickPickConfig } from "./types";
import { InvoiceDiscountQuickPick } from "./InvoiceDiscountQuickPick";
import { ChaseOverdueQuickPick } from "./ChaseOverdueQuickPick";

export const QUICK_PICK_SCENARIO_IDS = new Set([
  "single-pick",
  "multi-pick",
  "ranked-pick",
  "threaded-pick",
]);

const QUICK_PICK_SKIP_ASSISTANT_REPLY =
  "Noted — no preference for that answer. Finish or dismiss this quick pick first; then the chat input comes back underneath. Ready for your next instruction.";

const QUICK_PICK_DISMISS_RESPONSE =
  "response: [User dismissed — do not proceed, wait for next instruction]";
const QUICK_PICK_DISMISS_ASSISTANT = "Copilot: waiting";

function formatThreadedChatBlock(
  questions: ThreadedChoiceQuestion[],
  answers: ThreadedChoiceAnswer[]
) {
  return questions
    .map((q) => {
      const answer = answers.find((item) => item.questionId === q.id);
      return `Q: ${q.prompt}\nA: ${answer?.value ?? "—"}`;
    })
    .join("\n\n");
}

type CopilotQuickPickOverlayProps = {
  open: boolean;
  chatScenario: CopilotChatScenario | null;
  quickPickConfig: CopilotQuickPickConfig | null;
  onExchange: (userBlock: string, assistantReply: string) => void;
};

export function CopilotQuickPickOverlay({
  open,
  chatScenario,
  quickPickConfig,
  onExchange,
}: CopilotQuickPickOverlayProps) {
  const scenarioId = chatScenario?.id;
  const [singlePickSelectedIds, setSinglePickSelectedIds] = useState<string[]>([]);
  const [multiSelectedIds, setMultiSelectedIds] = useState<string[]>([]);
  const [rankOrderedIds, setRankOrderedIds] = useState<string[]>(() =>
    quickPickRankOptions.map((option) => option.id)
  );

  if (!open) {
    return null;
  }

  const skipQuickPick = (userBlock: string) => {
    onExchange(userBlock, QUICK_PICK_SKIP_ASSISTANT_REPLY);
  };

  const skipThreadedQuickPick = (questions: ThreadedChoiceQuestion[]) => {
    const userBlock = questions.map((q) => `Q: ${q.prompt}\nA: No preference`).join("\n\n");
    skipQuickPick(userBlock);
  };

  const dismissQuickPick = () => {
    onExchange(QUICK_PICK_DISMISS_RESPONSE, QUICK_PICK_DISMISS_ASSISTANT);
  };

  if (quickPickConfig?.id === "invoice-discount") {
    return <InvoiceDiscountQuickPick onExchange={onExchange} />;
  }

  if (quickPickConfig?.id === "chase-overdue-questions") {
    return <ChaseOverdueQuickPick onExchange={onExchange} />;
  }

  // Unsaved Copilot customer — pass option ids so chat can save vs discard.
  if (
    quickPickConfig?.id === "unsaved-customer-leave" &&
    quickPickConfig.prompt &&
    quickPickConfig.options
  ) {
    return (
      <div
        className="sage-copilot-quick-pick sage-copilot-quick-pick--compact"
        role="dialog"
        aria-modal="true"
        aria-label="Quick pick — respond to continue chatting"
      >
        <ChoicePicker
          prompt={quickPickConfig.prompt}
          options={quickPickConfig.options}
          mode="single"
          locked={false}
          autoHeight
          selectedIds={singlePickSelectedIds}
          onChangeSelectedIds={setSinglePickSelectedIds}
          primaryIconPosition="after"
          onConfirm={(payload) => {
            if (!payload || payload.mode !== "single") return;
            onExchange(payload.optionId, payload.value);
          }}
          onDismiss={() => onExchange("dismiss", "dismiss")}
        />
      </div>
    );
  }

  if (quickPickConfig?.prompt && quickPickConfig.options) {
    return (
      <div
        className="sage-copilot-quick-pick"
        role="dialog"
        aria-modal="true"
        aria-label="Quick pick — respond to continue chatting"
      >
        <ChoicePicker
          prompt={quickPickConfig.prompt}
          options={quickPickConfig.options}
          mode="single"
          locked={false}
          selectedIds={singlePickSelectedIds}
          onChangeSelectedIds={setSinglePickSelectedIds}
          primaryIconPosition="after"
          onConfirm={(payload) => {
            if (!payload || payload.mode !== "single") return;
            const answerLabel = payload.value;
            onExchange(
              `Q: ${quickPickConfig.prompt}\nA: ${answerLabel}`,
              payload.optionId === "something-else"
                ? `Got it — I'll treat your answer as: ${answerLabel}. What next?`
                : `Great — I'll use ${answerLabel}. What would you like me to do next?`
            );
          }}
          onSkip={() => skipQuickPick(`Q: ${quickPickConfig.prompt}\nA: No preference`)}
          onDismiss={dismissQuickPick}
        />
      </div>
    );
  }

  if (!scenarioId || !QUICK_PICK_SCENARIO_IDS.has(scenarioId)) {
    return null;
  }

  const handleRankConfirm = (payload?: RankPickerConfirmPayload) => {
    const ordered = payload?.ordered ?? [];
    if (!ordered.length) return;
    const rankedLines = ordered.map((item, index) => `${index + 1}. ${item.label}`).join("\n");
    onExchange(
      `Q: ${quickPickRankPrompt}\nA:\n${rankedLines}`,
      "Thanks — I'll use that priority order. Tell me what you'd like Copilot to do next."
    );
  };

  return (
    <div
      className="sage-copilot-quick-pick"
      role="dialog"
      aria-modal="true"
      aria-label="Quick pick — respond to continue chatting"
    >
      {scenarioId === "single-pick" ? (
        <ChoicePicker
          prompt={quickPickSinglePrompt}
          options={quickPickSingleOptions}
          mode="single"
          locked={false}
          selectedIds={singlePickSelectedIds}
          onChangeSelectedIds={setSinglePickSelectedIds}
          primaryIconPosition="after"
          onConfirm={(payload) => {
            if (!payload || payload.mode !== "single") return;
            const answerLabel = payload.value;
            onExchange(
              `Q: ${quickPickSinglePrompt}\nA: ${answerLabel}`,
              payload.optionId === "something-else"
                ? `Got it — I'll treat your answer as: ${answerLabel}. What next?`
                : `Great — I'll use ${answerLabel}. What would you like me to do next?`
            );
          }}
          onSkip={() => skipQuickPick(`Q: ${quickPickSinglePrompt}\nA: No preference`)}
          onDismiss={dismissQuickPick}
        />
      ) : null}

      {scenarioId === "multi-pick" ? (
        <ChoicePicker
          prompt={quickPickMultiPrompt}
          options={quickPickMultiOptions}
          mode="multi"
          locked={false}
          selectedIds={multiSelectedIds}
          onChangeSelectedIds={setMultiSelectedIds}
          primaryIconPosition="after"
          onConfirm={(payload) => {
            if (!payload || payload.mode !== "multi") return;
            const labels = payload.selections.map((selection) => selection.label).join(", ");
            onExchange(
              `Q: ${quickPickMultiPrompt}\nA: ${labels}`,
              "Thanks — I'll include those payroll runs in the report. What should I tackle next?"
            );
          }}
          onSkip={() => skipQuickPick(`Q: ${quickPickMultiPrompt}\nA: No preference`)}
          onDismiss={dismissQuickPick}
        />
      ) : null}

      {scenarioId === "ranked-pick" ? (
        <RankPicker
          prompt={quickPickRankPrompt}
          options={quickPickRankOptions}
          locked={false}
          orderedIds={rankOrderedIds}
          onChangeOrderedIds={setRankOrderedIds}
          onConfirm={handleRankConfirm}
          onSkip={() => skipQuickPick(`Q: ${quickPickRankPrompt}\nA: No preference`)}
          onDismiss={dismissQuickPick}
          confirmIconPosition="after"
        />
      ) : null}

      {scenarioId === "threaded-pick" ? (
        <ThreadedChoicePicker
          questions={quickPickThreadedQuestions}
          primaryIconPosition="after"
          onComplete={(answers) => {
            onExchange(
              formatThreadedChatBlock(quickPickThreadedQuestions, answers),
              "Thanks — those answers complete the threaded quick pick. What would you like Copilot to do next?"
            );
          }}
          onSkip={() => skipThreadedQuickPick(quickPickThreadedQuestions)}
          onDismiss={dismissQuickPick}
        />
      ) : null}
    </div>
  );
}

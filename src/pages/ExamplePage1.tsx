import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";
import { useContext, useState } from "react";

import {
  ChoicePicker,
  RankPicker,
  ThreadedChoicePicker,
  type ThreadedChoiceAnswer,
} from "../components/ChoicePicker";
import {
  quickPickMultiOptions,
  quickPickMultiPrompt,
  quickPickRankOptions,
  quickPickRankPrompt,
  quickPickSingleOptions,
  quickPickSinglePrompt,
  quickPickThreadedQuestions,
} from "../data/quickPickUiPatterns";
import { SidebarContext, type CopilotChatScenario } from "../context/SidebarContext";
import "./ExamplePage1.css";

type ChoiceDemoOutcome = "submitted" | "skipped";

function openQuickPickChat(
  setChatScenario: (scenario: CopilotChatScenario | null) => void,
  setSidebarMode: (mode: "chat" | "insights" | null) => void,
  setOpen: (open: boolean) => void,
  scenario: CopilotChatScenario
) {
  setChatScenario(scenario);
  setSidebarMode("chat");
  setOpen(true);
}

export default function ExamplePage1() {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  // Single select demo state
  const [expenseSelectedIds, setExpenseSelectedIds] = useState<string[]>([]);
  const [expenseLocked, setExpenseLocked] = useState(false);
  const [expenseOutcome, setExpenseOutcome] = useState<ChoiceDemoOutcome | null>(null);

  // Multi-select demo state
  const [payrollSelectedIds, setPayrollSelectedIds] = useState<string[]>([]);
  const [payrollLocked, setPayrollLocked] = useState(false);
  const [payrollOutcome, setPayrollOutcome] = useState<ChoiceDemoOutcome | null>(null);

  // Rank demo state
  const [priorityOrder, setPriorityOrder] = useState<string[]>(() =>
    quickPickRankOptions.map((o) => o.id)
  );
  const [priorityLocked, setPriorityLocked] = useState(false);
  const [priorityOutcome, setPriorityOutcome] = useState<ChoiceDemoOutcome | null>(null);

  // Threaded demo state
  const [threadedLocked, setThreadedLocked] = useState(false);
  const [threadedOutcome, setThreadedOutcome] = useState<ChoiceDemoOutcome | null>(null);
  const [threadedAnswers, setThreadedAnswers] = useState<ThreadedChoiceAnswer[]>([]);

  const successTitle = (outcome: ChoiceDemoOutcome) =>
    outcome === "submitted" ? "Submitted" : "Skipped";

  const successBody = (outcome: ChoiceDemoOutcome) =>
    outcome === "submitted"
      ? "In chat, you'd land back on the composer with focus and see your answers in the thread."
      : "In chat, skipping records no preference for that prompt; you'd return to the composer when the quick pick closes.";

  return (
    <Box className="pageContent pageContent--qpbSized">
      <Box className="pageIntro">
        <Typography variant="h1" as="h1">
          Quick Pick UI
        </Typography>
        <Typography variant="p" as="p">
          A lightweight one-decision picker for when Copilot needs a small bit of context before it can
          continue. In the sidebar demo, typing is paused until you submit an answer, choose no preference
          (Skip), or close the quick pick—then the composer returns.
        </Typography>
      </Box>

      <div className="choiceDemo">
        <section className="choiceDemo__section" aria-labelledby="choiceDemo-single">
          <div className="choiceDemo__sectionHeader">
            <div className="choiceDemo__sectionTitleRow">
              <Typography
                id="choiceDemo-single"
                className="choiceDemo__sectionTitleText"
                variant="h2"
                as="h2"
                margin={0}
              >
                Single pick
              </Typography>
              <ButtonNext
                className="choiceDemo__sectionChatButton"
                size="small"
                variant="default"
                variantType="secondary"
                onClick={() =>
                  openQuickPickChat(setChatScenario, setSidebarMode, setOpen, {
                    id: "single-pick",
                    title: "Single pick chat flow",
                    intro: "Use this when Copilot only needs one quick answer before continuing.",
                    starterQuestion: "Which tax year should I use?",
                  })
                }
              >
                Show in chat
              </ButtonNext>
            </div>
            <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
              Click a row to select. Choosing “Something else” lets you type a custom answer, then
              submit with the chevron button or skip.
            </Typography>
          </div>

          <div className="choiceDemo__thread">
            {expenseLocked ? (
              <div
                className="choiceDemo__bubble choiceDemo__bubble--assistant choiceDemo__bubble--success"
                aria-live="polite"
              >
                <div className="choiceDemo__successHeader" aria-hidden>
                  <span className="choiceDemo__successIcon">
                    <Icon type="tick_circle" />
                  </span>
                  <span className="choiceDemo__successLabel">
                    {successTitle(expenseOutcome ?? "submitted")}
                  </span>
                </div>
                <Typography variant="p" as="p" margin={0}>
                  {successBody(expenseOutcome ?? "submitted")}
                </Typography>
                <div className="choiceDemo__bubbleActions">
                  <ButtonNext
                    size="small"
                    variant="default"
                    variantType="secondary"
                    onClick={() => {
                      setExpenseSelectedIds([]);
                      setExpenseLocked(false);
                      setExpenseOutcome(null);
                    }}
                  >
                    Reset
                  </ButtonNext>
                </div>
              </div>
            ) : (
              <>
                <ChoicePicker
                  prompt={quickPickSinglePrompt}
                  options={quickPickSingleOptions}
                  mode="single"
                  locked={expenseLocked}
                  selectedIds={expenseSelectedIds}
                  onChangeSelectedIds={setExpenseSelectedIds}
                  onConfirm={() => {
                    setExpenseOutcome("submitted");
                    setExpenseLocked(true);
                  }}
                  onSkip={() => {
                    setExpenseSelectedIds([]);
                    setExpenseOutcome("skipped");
                    setExpenseLocked(true);
                  }}
                />
                <div className="choiceDemo__actions">
                  <Typography variant="small" as="div" color="var(--colorsUtilityYin065)">
                    Keyboard: ↑↓ to navigate · Enter to select · Esc to skip
                  </Typography>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="choiceDemo__section" aria-labelledby="choiceDemo-multi">
          <div className="choiceDemo__sectionHeader">
            <div className="choiceDemo__sectionTitleRow">
              <Typography
                id="choiceDemo-multi"
                className="choiceDemo__sectionTitleText"
                variant="h2"
                as="h2"
                margin={0}
              >
                Multi-pick
              </Typography>
              <ButtonNext
                className="choiceDemo__sectionChatButton"
                size="small"
                variant="default"
                variantType="secondary"
                onClick={() =>
                  openQuickPickChat(setChatScenario, setSidebarMode, setOpen, {
                    id: "multi-pick",
                    title: "Multi-pick chat flow",
                    intro:
                      "Use this when Copilot needs the user to choose more than one option before it responds.",
                    starterQuestion: "Which payroll runs should I include in this report?",
                  })
                }
              >
                Show in chat
              </ButtonNext>
            </div>
            <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
              Click rows to toggle multiple selections. Press Enter/Space to confirm your choices.
            </Typography>
          </div>

          <div className="choiceDemo__thread">
            {payrollLocked ? (
              <div
                className="choiceDemo__bubble choiceDemo__bubble--assistant choiceDemo__bubble--success"
                aria-live="polite"
              >
                <div className="choiceDemo__successHeader" aria-hidden>
                  <span className="choiceDemo__successIcon">
                    <Icon type="tick_circle" />
                  </span>
                  <span className="choiceDemo__successLabel">
                    {successTitle(payrollOutcome ?? "submitted")}
                  </span>
                </div>
                <Typography variant="p" as="p" margin={0}>
                  {successBody(payrollOutcome ?? "submitted")}
                </Typography>
                <div className="choiceDemo__bubbleActions">
                  <ButtonNext
                    size="small"
                    variant="default"
                    variantType="secondary"
                    onClick={() => {
                      setPayrollSelectedIds([]);
                      setPayrollLocked(false);
                      setPayrollOutcome(null);
                    }}
                  >
                    Reset
                  </ButtonNext>
                </div>
              </div>
            ) : (
              <>
                <ChoicePicker
                  prompt={quickPickMultiPrompt}
                  options={quickPickMultiOptions}
                  mode="multi"
                  locked={payrollLocked}
                  selectedIds={payrollSelectedIds}
                  onChangeSelectedIds={setPayrollSelectedIds}
                  onConfirm={() => {
                    setPayrollOutcome("submitted");
                    setPayrollLocked(true);
                  }}
                  onSkip={() => {
                    setPayrollSelectedIds([]);
                    setPayrollOutcome("skipped");
                    setPayrollLocked(true);
                  }}
                />
                <div className="choiceDemo__actions">
                  <Typography variant="small" as="div" color="var(--colorsUtilityYin065)">
                    Multi-select: toggle multiple rows, then press Enter to confirm.
                  </Typography>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="choiceDemo__section" aria-labelledby="choiceDemo-rank">
          <div className="choiceDemo__sectionHeader">
            <div className="choiceDemo__sectionTitleRow">
              <Typography
                id="choiceDemo-rank"
                className="choiceDemo__sectionTitleText"
                variant="h2"
                as="h2"
                margin={0}
              >
                Ranked pick (drag to reorder)
              </Typography>
              <ButtonNext
                className="choiceDemo__sectionChatButton"
                size="small"
                variant="default"
                variantType="secondary"
                onClick={() =>
                  openQuickPickChat(setChatScenario, setSidebarMode, setOpen, {
                    id: "ranked-pick",
                    title: "Ranked pick chat flow",
                    intro:
                      "Use this when Copilot needs an ordered preference list instead of a single choice.",
                    starterQuestion: "Rank these priorities by impact for this quarter.",
                  })
                }
              >
                Show in chat
              </ButtonNext>
            </div>
            <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
              Drag items to reorder, then confirm to submit the final ranking.
            </Typography>
          </div>

          {!priorityLocked ? (
            <RankPicker
              prompt={quickPickRankPrompt}
              options={quickPickRankOptions}
              locked={priorityLocked}
              orderedIds={priorityOrder}
              onChangeOrderedIds={setPriorityOrder}
              onConfirm={() => {
                setPriorityOutcome("submitted");
                setPriorityLocked(true);
              }}
              onSkip={() => {
                setPriorityOrder(quickPickRankOptions.map((o) => o.id));
                setPriorityOutcome("skipped");
                setPriorityLocked(true);
              }}
            />
          ) : null}

          <div className="choiceDemo__thread">
            {priorityLocked ? (
              <div
                className="choiceDemo__bubble choiceDemo__bubble--assistant choiceDemo__bubble--success"
                aria-live="polite"
              >
                <div className="choiceDemo__successHeader" aria-hidden>
                  <span className="choiceDemo__successIcon">
                    <Icon type="tick_circle" />
                  </span>
                  <span className="choiceDemo__successLabel">
                    {successTitle(priorityOutcome ?? "submitted")}
                  </span>
                </div>
                <Typography variant="p" as="p" margin={0}>
                  {successBody(priorityOutcome ?? "submitted")}
                </Typography>
                <div className="choiceDemo__bubbleActions">
                  <ButtonNext
                    size="small"
                    variant="default"
                    variantType="secondary"
                    onClick={() => {
                      setPriorityOrder(quickPickRankOptions.map((o) => o.id));
                      setPriorityLocked(false);
                      setPriorityOutcome(null);
                    }}
                  >
                    Reset
                  </ButtonNext>
                </div>
              </div>
            ) : (
              <>
                <div className="choiceDemo__actions">
                  <Typography variant="small" as="div" color="var(--colorsUtilityYin065)">
                    Drag rows to reorder, then confirm with the up-arrow button.
                  </Typography>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="choiceDemo__section" aria-labelledby="choiceDemo-threaded">
          <div className="choiceDemo__sectionHeader">
            <div className="choiceDemo__sectionTitleRow">
              <Typography
                id="choiceDemo-threaded"
                className="choiceDemo__sectionTitleText"
                variant="h2"
                as="h2"
                margin={0}
              >
                Threaded (up to 3 questions)
              </Typography>
              <ButtonNext
                className="choiceDemo__sectionChatButton"
                size="small"
                variant="default"
                variantType="secondary"
                onClick={() =>
                  openQuickPickChat(setChatScenario, setSidebarMode, setOpen, {
                    id: "threaded-pick",
                    title: "Threaded picker chat flow",
                    intro:
                      "Use this when Copilot needs a short sequence of connected answers before it continues.",
                    starterQuestion: "Help me prepare VAT return with period, scheme, and adjustments.",
                  })
                }
              >
                Show in chat
              </ButtonNext>
            </div>
            <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
              Each answer advances to the next question inside the same picker. Use the chevrons by
              the step count to move backward or forward and edit responses.
            </Typography>
          </div>

          <div className="choiceDemo__thread">
            {threadedLocked ? (
              <div
                className="choiceDemo__bubble choiceDemo__bubble--assistant choiceDemo__bubble--success"
                aria-live="polite"
              >
                <div className="choiceDemo__successHeader" aria-hidden>
                  <span className="choiceDemo__successIcon">
                    <Icon type="tick_circle" />
                  </span>
                  <span className="choiceDemo__successLabel">
                    {successTitle(threadedOutcome ?? "submitted")}
                  </span>
                </div>
                <Typography variant="p" as="p" margin={0}>
                  {successBody(threadedOutcome ?? "submitted")}
                </Typography>

                {threadedOutcome === "submitted" && threadedAnswers.length > 0 ? (
                  <ul className="choiceDemo__answerList">
                    {quickPickThreadedQuestions.map((question) => {
                      const answer = threadedAnswers.find((item) => item.questionId === question.id);
                      return (
                        <li key={question.id}>
                          <span>{question.prompt}</span>
                          <strong>{answer?.value || "No answer provided"}</strong>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}

                <div className="choiceDemo__bubbleActions">
                  <ButtonNext
                    size="small"
                    variant="default"
                    variantType="secondary"
                    onClick={() => {
                      setThreadedAnswers([]);
                      setThreadedLocked(false);
                      setThreadedOutcome(null);
                    }}
                  >
                    Reset
                  </ButtonNext>
                </div>
              </div>
            ) : (
              <>
                <ThreadedChoicePicker
                  questions={quickPickThreadedQuestions}
                  onComplete={(answers) => {
                    setThreadedAnswers(answers);
                    setThreadedOutcome("submitted");
                    setThreadedLocked(true);
                  }}
                  onSkip={() => {
                    setThreadedAnswers([]);
                    setThreadedOutcome("skipped");
                    setThreadedLocked(true);
                  }}
                />
                <div className="choiceDemo__actions">
                  <Typography variant="small" as="div" color="var(--colorsUtilityYin065)">
                    Single-select per step. Hover a row to preview the advance arrow, or choose
                    “Something else” and press Enter to continue.
                  </Typography>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </Box>
  );
}

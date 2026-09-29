import { useEffect, useMemo, useRef, useState } from "react";
import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Icon from "carbon-react/lib/components/icon";
import Typography from "carbon-react/lib/components/typography";

import "./ChoicePicker.css";

/** Same cap as the Copilot chat composer — import wherever string limits must stay aligned. */
export const COPILOT_COMPOSER_MAX_CHARS = 255;

function clampCustomAnswerChars(value: string) {
  return value.slice(0, COPILOT_COMPOSER_MAX_CHARS);
}

export type ChoiceOption = {
  id: string;
  label: string;
};

export type ThreadedChoiceQuestion = {
  id: string;
  prompt: string;
  options: ChoiceOption[];
  /** When false, threaded picker will not auto-append a “Something else” row. Default: true */
  includeSomethingElse?: boolean;
};

export type ThreadedChoiceAnswer = {
  questionId: string;
  optionId: string;
  value: string;
};

type ChoicePickerMode = "single" | "multi";

/** Passed when confirming in {@link ChoicePicker} `single` mode (not used for `multi`). */
export type ChoicePickerSingleConfirmPayload = {
  mode: "single";
  optionId: string;
  /** Option label for normal picks; trimmed custom text when "Something else" is submitted */
  value: string;
};

/** Passed when confirming in {@link ChoicePicker} `multi` mode. */
export type ChoicePickerMultiConfirmPayload = {
  mode: "multi";
  selections: Array<{ id: string; label: string }>;
};

export type ChoicePickerConfirmPayload =
  | ChoicePickerSingleConfirmPayload
  | ChoicePickerMultiConfirmPayload;

type ChoicePickerProps = {
  prompt: string;
  options: ChoiceOption[];
  mode: ChoicePickerMode;
  locked: boolean;
  selectedIds: string[];
  onChangeSelectedIds: (next: string[]) => void;
  /** `single` passes {@link ChoicePickerSingleConfirmPayload}; `multi` passes {@link ChoicePickerMultiConfirmPayload}. */
  onConfirm: (payload?: ChoicePickerConfirmPayload) => void;
  onSkip?: () => void;
  /** Header close (X): dismiss overlay without submitting. Defaults to {@link onSkip} when omitted. */
  onDismiss?: () => void;
  /** Used only for the demo page to show a hover treatment without user hover. */
  demoHoverOptionId?: string;
  /** Primary chevron submit buttons: icon after label (e.g. Copilot sidebar). Default `before`. */
  primaryIconPosition?: "before" | "after";
  /**
   * When true, height follows the options instead of the fixed demo shell height.
   * Useful for short Copilot picks (e.g. two leave options).
   */
  autoHeight?: boolean;
};

function clampIndex(idx: number, size: number) {
  if (size <= 0) return 0;
  return Math.max(0, Math.min(size - 1, idx));
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target.isContentEditable
  );
}

/** Skip / submit / close chrome: Enter/Space/arrows must not hit list navigation (which calls preventDefault). */
function shouldLetChromeHandleListNavKeys(ev: KeyboardEvent | React.KeyboardEvent, target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const chrome = target.closest(
    ".choicePicker__inlineSkip, .choicePicker__skip, .choicePicker__customSubmit, .choicePicker__closeWrap, .choicePicker__stepChevron"
  );
  if (!chrome) return false;
  const k = ev.key;
  const listNavKeys =
    k === "ArrowDown" || k === "ArrowUp" || k === " " || k === "Spacebar" || k === "Enter";
  return listNavKeys;
}

function isSomethingElseOption(option: ChoiceOption) {
  return option.id === "something-else" || option.label.trim().toLowerCase() === "something else";
}

export function ChoicePicker({
  prompt,
  options,
  mode,
  locked,
  selectedIds,
  onChangeSelectedIds,
  onConfirm,
  onSkip,
  onDismiss,
  demoHoverOptionId,
  primaryIconPosition = "before",
  autoHeight = false,
}: ChoicePickerProps) {
  const dismissOrSkip = onDismiss ?? onSkip;
  const enabledOptions = useMemo(() => options, [options]);

  // Divider visibility depends on "focused" state, so we only treat a row as focused
  // after the user actually focuses one (keyboard navigation or click/tab).
  const [focusedEnabledIndex, setFocusedEnabledIndex] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [customTextById, setCustomTextById] = useState<Record<string, string>>({});
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const customTextRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isConfirmEnabled =
    !locked && (mode === "single" ? selectedIds.length === 1 : selectedIds.length > 0);

  useEffect(() => {
    setFocusedEnabledIndex((prev) =>
      prev === null ? null : clampIndex(prev, enabledOptions.length)
    );
  }, [enabledOptions.length]);

  useEffect(() => {
    const selectedSomethingElse = options.find(
      (opt) => selectedIds.includes(opt.id) && isSomethingElseOption(opt)
    );
    if (!selectedSomethingElse) return;
    customTextRefs.current[selectedSomethingElse.id]?.focus();
  }, [options, selectedIds]);

  /** Single-mode confirmations always include the answered value for parents (fixes stale closure on selectedIds). */
  function confirmSingle(option: ChoiceOption) {
    if (mode !== "single") return;
    let value = option.label;
    if (isSomethingElseOption(option)) {
      const custom = (customTextById[option.id] ?? "").trim();
      if (custom.length === 0) return;
      value = custom;
    }
    onConfirm({ mode: "single", optionId: option.id, value });
  }

  /** Multi selections at confirm time (avoids stale `selectedIds` in parent closures). */
  function confirmMulti() {
    if (mode !== "multi") return;
    const selections = selectedIds
      .map((id) => {
        const opt = options.find((o) => o.id === id);
        return opt ? { id: opt.id, label: opt.label } : null;
      })
      .filter((s): s is { id: string; label: string } => s !== null);
    if (selections.length === 0) return;
    onConfirm({ mode: "multi", selections });
  }

  function toggleOption(id: string) {
    if (locked) return;
    const opt = options.find((o) => o.id === id);
    if (!opt) return;

    if (mode === "single") {
      onChangeSelectedIds([id]);
      // In single-pick mode, selecting an option is the "answer" — submit immediately.
      // Exception: "Something else" requires text entry, so we don't auto-submit.
      if (!isSomethingElseOption(opt)) confirmSingle(opt);
      return;
    }

    const next = selectedIds.includes(id)
      ? selectedIds.filter((x) => x !== id)
      : [...selectedIds, id];
    onChangeSelectedIds(next);
  }

  function focusEnabledIndex(nextEnabledIndex: number) {
    const clamped = clampIndex(nextEnabledIndex, enabledOptions.length);
    setFocusedEnabledIndex(clamped);
    rowRefs.current[clamped]?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (isTypingTarget(e.target)) return;

    if (e.key === "Escape") {
      if (locked) return;
      if (!dismissOrSkip) return;
      e.preventDefault();
      dismissOrSkip();
      return;
    }

    if (shouldLetChromeHandleListNavKeys(e, e.target)) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const base = focusedEnabledIndex ?? -1;
      focusEnabledIndex(base + 1);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const base = focusedEnabledIndex ?? enabledOptions.length;
      focusEnabledIndex(base - 1);
      return;
    }

    if (e.key === " " || e.key === "Spacebar" || e.key === "Enter") {
      const opt = enabledOptions[focusedEnabledIndex ?? 0];
      if (!opt) return;
      e.preventDefault();

      const wasSelected = selectedIds.includes(opt.id);
      toggleOption(opt.id);

      // In single mode, `toggleOption` submits immediately (except "Something else").
      // If "Something else" is already selected AND has text, Enter/Space on the row submits too.
      if (mode === "single" && wasSelected && isSomethingElseOption(opt)) {
        const value = (customTextById[opt.id] ?? "").trim();
        if (value.length > 0) confirmSingle(opt);
        return;
      }

      // In multi mode, pressing Enter/Space on an already-selected option confirms.
      if (mode === "multi" && wasSelected && isConfirmEnabled) confirmMulti();
    }
  }

  return (
    <div
      className={
        mode === "multi" || autoHeight ? "choicePicker choicePicker--autoHeight" : "choicePicker"
      }
      onKeyDown={handleKeyDown}
    >
      <div className="choicePicker__header">
        <Typography variant="p" as="div" className="choicePicker__prompt" fontWeight="500">
          {prompt}
        </Typography>
        <div
          className="choicePicker__closeWrap"
          onMouseDown={(e) => {
            // Immediate close without stealing focus from the composer.
            e.preventDefault();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!locked) dismissOrSkip?.();
          }}
        >
          <ButtonNext
            className="choicePicker__close"
            variant="default"
            variantType="subtle"
            size="small"
            iconType="cross"
            type="button"
            aria-label="Close choices"
            disabled={locked || !dismissOrSkip}
            aria-disabled={locked || !dismissOrSkip}
          />
        </div>
      </div>

      <div className="choicePicker__options" role="listbox" aria-disabled={locked}>
        {options.map((opt, idx) => {
          const selected = selectedIds.includes(opt.id);
          const disabled = locked;
          const enabledIndex = enabledOptions.findIndex((o) => o.id === opt.id);
          const nextOpt = options[idx + 1];
          const nextSelected = nextOpt ? selectedIds.includes(nextOpt.id) : false;
          const isHovered = hoveredId === opt.id || demoHoverOptionId === opt.id;
          const nextHovered = nextOpt
            ? hoveredId === nextOpt.id || demoHoverOptionId === nextOpt.id
            : false;
          const focusedOpt = focusedEnabledIndex === null ? undefined : enabledOptions[focusedEnabledIndex];
          const focusedId = focusedOpt?.id ?? null;
          const isFocused = focusedId === opt.id;
          const nextFocused = nextOpt ? focusedId === nextOpt.id : false;

          const hideDivider =
            mode === "multi"
              ? isHovered || nextHovered
              : selected || nextSelected || isHovered || nextHovered || isFocused || nextFocused;

          return (
            <div key={opt.id} className="choicePicker__optionBlock">
              <button
                ref={(el) => {
                  if (enabledIndex !== -1) rowRefs.current[enabledIndex] = el;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={disabled}
                className="choicePicker__row"
                onClick={(e) => {
                  // PROTOTYPE: the "Something else" input lives inside this button.
                  // When users press Spacebar in the input, the button can be "activated"
                  // and the row can re-render, creating a visible bounce. Ignore that
                  // activation so typing feels stable.
                  if (e.target instanceof HTMLInputElement) return;
                  toggleOption(opt.id);
                }}
                onMouseEnter={() => setHoveredId(opt.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === opt.id ? null : prev))}
                onFocus={() => {
                  if (enabledIndex !== -1) setFocusedEnabledIndex(enabledIndex);
                }}
                data-choice-selected={selected ? "true" : "false"}
                data-choice-something-else={isSomethingElseOption(opt) ? "true" : "false"}
                data-choice-demo-hover={demoHoverOptionId === opt.id ? "true" : "false"}
              >
                {mode === "multi" ? (
                  <span className="choicePicker__rowCheckbox" aria-hidden={disabled}>
                    <Checkbox
                      checked={selected}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleOption(opt.id);
                      }}
                      disabled={disabled}
                      size="small"
                      aria-label={opt.label}
                    />
                  </span>
                ) : (
                  <span className="choicePicker__rowIndex">{idx + 1}</span>
                )}
                {mode === "single" && selected && isSomethingElseOption(opt) ? (
                  <span className="choicePicker__customAnswer">
                    <input
                      ref={(el) => {
                        customTextRefs.current[opt.id] = el;
                      }}
                      className="choicePicker__rowInput"
                      type="text"
                      value={customTextById[opt.id] ?? ""}
                      placeholder={opt.label}
                      aria-label={`Enter ${opt.label}`}
                      maxLength={COPILOT_COMPOSER_MAX_CHARS}
                      onChange={(e) => {
                        const nextValue = clampCustomAnswerChars(e.target.value);
                        setCustomTextById((prev) => ({
                          ...prev,
                          [opt.id]: nextValue,
                        }));
                      }}
                      onClick={(e) => e.stopPropagation()}
                      onFocus={() => {
                        if (enabledIndex !== -1) setFocusedEnabledIndex(enabledIndex);
                      }}
                      onBlur={() => {
                        const value = (customTextById[opt.id] ?? "").trim();
                        if (value.length > 0) return;

                        // If the user clicks away without typing anything, remove the
                        // "selected" styling by clearing the selection for this pick.
                        onChangeSelectedIds([]);
                        setCustomTextById((prev) => {
                          const next = { ...prev };
                          delete next[opt.id];
                          return next;
                        });
                        setFocusedEnabledIndex(null);
                        setHoveredId(null);
                      }}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (locked) return;

                        if (e.key === "Enter") {
                          const value = (customTextById[opt.id] ?? "").trim();
                          if (value.length === 0) return;
                          e.preventDefault();
                          confirmSingle(opt);
                        }
                      }}
                      disabled={disabled}
                    />

                    {(customTextById[opt.id] ?? "").trim().length > 0 ? (
                      <ButtonNext
                        className="choicePicker__customSubmit"
                        size="small"
                        variant="default"
                        variantType="primary"
                        iconType="chevron_right_thick"
                        iconPosition={primaryIconPosition}
                        aria-label="Submit"
                        disabled={disabled}
                        aria-disabled={disabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!disabled) confirmSingle(opt);
                        }}
                      />
                    ) : onSkip ? (
                      <ButtonNext
                        className="choicePicker__inlineSkip"
                        size="small"
                        variant="default"
                        variantType="secondary"
                        disabled={disabled}
                        aria-disabled={disabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!disabled) onSkip();
                        }}
                      >
                        Skip
                      </ButtonNext>
                    ) : null}
                  </span>
                ) : mode === "single" && isSomethingElseOption(opt) && !selected ? (
                  <span className="choicePicker__rowLabelWithAction">
                    <span className="choicePicker__rowLabel">{opt.label}</span>
                    {onSkip ? (
                      <ButtonNext
                        className="choicePicker__inlineSkip"
                        size="small"
                        variant="default"
                        variantType="secondary"
                        disabled={disabled}
                        aria-disabled={disabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!disabled) onSkip();
                        }}
                      >
                        Skip
                      </ButtonNext>
                    ) : null}
                  </span>
                ) : (
                  <span className="choicePicker__rowLabel">{opt.label}</span>
                )}
              </button>

              {idx < options.length - 1 ? (
                <div className="choicePicker__divider" aria-hidden>
                  <div
                    className="choicePicker__dividerLine"
                    data-choice-divider-hidden={hideDivider ? "true" : "false"}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {mode === "multi" ? (
        <div className="choicePicker__multiFooter" aria-hidden={locked}>
          <div className="choicePicker__divider" aria-hidden>
            <div className="choicePicker__dividerLine" data-choice-divider-hidden="false" />
          </div>

          <div className="choicePicker__multiFooterBar">
            <Typography
              variant="small"
              as="div"
              className="choicePicker__multiSelectedLabel"
              color="var(--colorsUtilityYin065)"
            >
              {selectedIds.length} selected
            </Typography>

            <div className="choicePicker__multiFooterActions">
              {onSkip && selectedIds.length === 0 ? (
                <ButtonNext
                  className="choicePicker__inlineSkip"
                  size="small"
                  variant="default"
                  variantType="secondary"
                  disabled={locked}
                  aria-disabled={locked}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!locked) onSkip();
                  }}
                >
                  Skip
                </ButtonNext>
              ) : null}

              {isConfirmEnabled ? (
                <ButtonNext
                  className="choicePicker__customSubmit"
                  size="small"
                  variant="default"
                  variantType="primary"
                  iconType="chevron_right_thick"
                  iconPosition={primaryIconPosition}
                  aria-label="Submit"
                  onClick={(e) => {
                    e.stopPropagation();
                    confirmMulti();
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export type RankPickerConfirmPayload = {
  ordered: Array<{ id: string; label: string }>;
};

export type RankPickerProps = {
  prompt: string;
  options: ChoiceOption[];
  locked: boolean;
  orderedIds: string[];
  onChangeOrderedIds: (next: string[]) => void;
  onConfirm: (payload?: RankPickerConfirmPayload) => void;
  onSkip?: () => void;
  /** Header close (X). Defaults to {@link onSkip} when omitted. */
  onDismiss?: () => void;
  confirmLabel?: string;
  skipLabel?: string;
  confirmIconPosition?: "before" | "after";
};

export function RankPicker({
  prompt,
  options,
  locked,
  orderedIds,
  onChangeOrderedIds,
  onConfirm,
  onSkip,
  onDismiss,
  confirmLabel = "Confirm",
  skipLabel = "Skip",
  confirmIconPosition = "before",
}: RankPickerProps) {
  const dismissOrSkip = onDismiss ?? onSkip;
  const optionById = useMemo(() => {
    const map = new Map<string, ChoiceOption>();
    options.forEach((o) => map.set(o.id, o));
    return map;
  }, [options]);

  const ordered = useMemo(
    () => orderedIds.map((id) => optionById.get(id)).filter(Boolean) as ChoiceOption[],
    [orderedIds, optionById]
  );

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  function move(fromId: string, toId: string) {
    if (fromId === toId) return;
    const fromIndex = orderedIds.indexOf(fromId);
    const toIndex = orderedIds.indexOf(toId);
    if (fromIndex === -1 || toIndex === -1) return;

    const next = [...orderedIds];
    next.splice(fromIndex, 1);
    next.splice(toIndex, 0, fromId);
    onChangeOrderedIds(next);
  }

  const confirmEnabled = !locked && ordered.length > 0;

  function confirmRank() {
    onConfirm({
      ordered: ordered.map((o) => ({ id: o.id, label: o.label })),
    });
  }

  return (
    <div className="choicePicker choicePicker--autoHeight">
      <div
        className="choicePicker__body"
        onKeyDown={(e) => {
          if (e.key === "Escape" && !locked && dismissOrSkip) {
            e.preventDefault();
            dismissOrSkip();
          }
          if (
            e.key === "Enter" &&
            confirmEnabled &&
            !shouldLetChromeHandleListNavKeys(e, e.target)
          ) {
            e.preventDefault();
            confirmRank();
          }
        }}
      >
        <div className="choicePicker__header">
          <Typography variant="small" as="div" className="choicePicker__prompt" fontWeight="500">
            {prompt}
          </Typography>
          <div
            className="choicePicker__closeWrap"
            onMouseDown={(e) => {
              e.preventDefault();
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!locked) dismissOrSkip?.();
            }}
          >
            <ButtonNext
              className="choicePicker__close"
              variant="default"
              variantType="subtle"
              size="small"
              iconType="cross"
              type="button"
              aria-label="Close choices"
              disabled={locked || !dismissOrSkip}
              aria-disabled={locked || !dismissOrSkip}
            />
          </div>
        </div>

        <ul className="choicePicker__rankList" aria-disabled={locked}>
          {ordered.map((opt, idx) => {
            const disabled = locked;

            return (
              <div key={opt.id}>
                <li
                  className="choicePicker__rankItem"
                  draggable={!disabled}
                  aria-disabled={disabled}
                  data-drag-over={dragOverId === opt.id ? "true" : "false"}
                  onDragStart={(e) => {
                    if (disabled) return;
                    setDraggingId(opt.id);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", opt.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  onDragOver={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    setDragOverId(opt.id);
                  }}
                  onDragLeave={() => {
                    setDragOverId(null);
                  }}
                  onDrop={(e) => {
                    if (disabled) return;
                    e.preventDefault();
                    const fromId = e.dataTransfer.getData("text/plain") || draggingId;
                    if (!fromId) return;
                    move(fromId, opt.id);
                    setDragOverId(null);
                  }}
                >
                  <span className="choicePicker__rowIndex" aria-hidden>
                    {idx + 1}
                  </span>
                  <Box flex={1} minWidth={0}>
                    <Typography variant="p" as="div" margin={0}>
                      {opt.label}
                    </Typography>
                  </Box>
                  <span className="choicePicker__rankHandle" aria-hidden>
                    <Icon type="drag_vertical" />
                  </span>
                </li>

                <div className="choicePicker__divider" aria-hidden>
                  <div className="choicePicker__dividerLine" data-choice-divider-hidden="false" />
                </div>
              </div>
            );
          })}
        </ul>

        <div className="choicePicker__rankFooter">
          <div className="choicePicker__footerActions">
            {onSkip ? (
              <ButtonNext
                size="small"
                variant="default"
                variantType="secondary"
                className="choicePicker__skip"
                onClick={onSkip}
                disabled={locked}
                aria-disabled={locked}
              >
                {skipLabel}
              </ButtonNext>
            ) : null}

            <ButtonNext
              size="small"
              variant="default"
              variantType="primary"
              className="choicePicker__customSubmit"
              iconType="chevron_right_thick"
              iconPosition={confirmIconPosition}
              onClick={confirmRank}
              disabled={!confirmEnabled}
              aria-disabled={!confirmEnabled}
              aria-label={confirmLabel}
            />
          </div>
        </div>

        {locked ? (
          <Typography variant="small" as="div" className="choicePicker__lockedHint">
            Submitted
          </Typography>
        ) : null}
      </div>
    </div>
  );
}

type ThreadedChoicePickerProps = {
  questions: ThreadedChoiceQuestion[];
  onComplete: (answers: ThreadedChoiceAnswer[]) => void;
  onSkip?: () => void;
  /** Header close (X). Defaults to {@link onSkip} when omitted. */
  onDismiss?: () => void;
  /** Chevron submit on “Something else” row (Copilot sidebar). */
  primaryIconPosition?: "before" | "after";
  /** Override footer step label (e.g. branched flows that mount one question at a time). */
  stepDisplay?: { current: number; total: number };
  /** When set, previous chevron calls this instead of the prior question in {@link questions}. */
  onPreviousStep?: () => void;
};

export function ThreadedChoicePicker({
  questions,
  onComplete,
  onSkip,
  onDismiss,
  primaryIconPosition = "before",
  stepDisplay,
  onPreviousStep,
}: ThreadedChoicePickerProps) {
  const dismissOrSkip = onDismiss ?? onSkip;
  const normalizedQuestions = useMemo(
    () =>
      questions.slice(0, 3).map((question) => {
        if (question.includeSomethingElse === false) return question;
        const hasSomethingElse = question.options.some((opt) => isSomethingElseOption(opt));
        if (hasSomethingElse) return question;
        return {
          ...question,
          options: [...question.options, { id: `${question.id}-something-else`, label: "Something else" }],
        };
      }),
    [questions]
  );

  const totalQuestions = normalizedQuestions.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [focusedEnabledIndex, setFocusedEnabledIndex] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<string, string>>({});
  const [customTextByQuestion, setCustomTextByQuestion] = useState<Record<string, string>>({});
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const customInputRef = useRef<HTMLInputElement | null>(null);

  const currentQuestion = normalizedQuestions[currentIndex];
  const currentOptions = currentQuestion?.options ?? [];
  const currentSelectedId = currentQuestion ? selectedByQuestion[currentQuestion.id] ?? "" : "";
  const currentCustomText = currentQuestion ? customTextByQuestion[currentQuestion.id] ?? "" : "";
  const currentSelectedOption = currentQuestion
    ? currentQuestion.options.find((opt) => opt.id === currentSelectedId)
    : undefined;
  const isSomethingElseSelected = Boolean(
    currentSelectedOption && isSomethingElseOption(currentSelectedOption)
  );

  useEffect(() => {
    setFocusedEnabledIndex((prev) =>
      prev === null ? null : clampIndex(prev, currentOptions.length)
    );
  }, [currentOptions.length]);

  useEffect(() => {
    if (!currentQuestion) return;
    const selected = currentQuestion.options.find((opt) => opt.id === currentSelectedId);
    if (!selected || !isSomethingElseOption(selected)) return;
    customInputRef.current?.focus();
  }, [currentQuestion, currentSelectedId]);

  useEffect(() => {
    // Changing step: clear hover driven by previous question’s row list.
    setHoveredId(null);
  }, [currentQuestion?.id]);

  function buildAnswers(
    nextSelectedByQuestion: Record<string, string>,
    nextCustomTextByQuestion: Record<string, string>
  ) {
    return normalizedQuestions
      .map((question) => {
        const optionId = nextSelectedByQuestion[question.id];
        if (!optionId) return null;
        const selected = question.options.find((opt) => opt.id === optionId);
        if (!selected) return null;
        const customValue = (nextCustomTextByQuestion[question.id] ?? "").trim();
        return {
          questionId: question.id,
          optionId,
          value: isSomethingElseOption(selected) ? customValue : selected.label,
        } as ThreadedChoiceAnswer;
      })
      .filter((answer): answer is ThreadedChoiceAnswer => Boolean(answer));
  }

  function completeOrAdvance(
    nextSelectedByQuestion: Record<string, string>,
    nextCustomTextByQuestion: Record<string, string>
  ) {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
      setFocusedEnabledIndex(null);
      setHoveredId(null);
      return;
    }
    onComplete(buildAnswers(nextSelectedByQuestion, nextCustomTextByQuestion));
  }

  function handleOptionSelect(option: ChoiceOption) {
    if (!currentQuestion) return;
    const nextSelectedByQuestion = {
      ...selectedByQuestion,
      [currentQuestion.id]: option.id,
    };
    setSelectedByQuestion(nextSelectedByQuestion);

    if (isSomethingElseOption(option)) return;
    completeOrAdvance(nextSelectedByQuestion, customTextByQuestion);
  }

  function submitSomethingElse() {
    if (!currentQuestion) return;
    const value = currentCustomText.trim();
    if (value.length === 0) return;

    const nextCustomTextByQuestion = {
      ...customTextByQuestion,
      [currentQuestion.id]: value,
    };
    setCustomTextByQuestion(nextCustomTextByQuestion);
    completeOrAdvance(selectedByQuestion, nextCustomTextByQuestion);
  }

  function skipCurrentQuestion() {
    // Skip just this step (leave it unanswered) and move on.
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
      setFocusedEnabledIndex(null);
      setHoveredId(null);
      return;
    }

    // Last step: finish with whatever answers we have so far.
    onComplete(buildAnswers(selectedByQuestion, customTextByQuestion));
  }

  function focusEnabledIndex(nextEnabledIndex: number) {
    const clamped = clampIndex(nextEnabledIndex, currentOptions.length);
    setFocusedEnabledIndex(clamped);
    rowRefs.current[clamped]?.focus();
  }

  if (!currentQuestion) return null;

  const displayStepCurrent = stepDisplay?.current ?? currentIndex + 1;
  const displayStepTotal = stepDisplay?.total ?? totalQuestions;
  const canGoToPreviousStep =
    onPreviousStep != null
      ? displayStepCurrent > 1
      : currentIndex > 0;

  return (
    <div
      className="choicePicker choicePicker--autoHeight choicePicker--threaded"
      onKeyDown={(e) => {
        if (isTypingTarget(e.target)) return;

        if (e.key === "Escape" && dismissOrSkip) {
          e.preventDefault();
          dismissOrSkip();
          return;
        }

        if (shouldLetChromeHandleListNavKeys(e, e.target)) {
          return;
        }

        if (e.key === "ArrowDown") {
          e.preventDefault();
          const base = focusedEnabledIndex ?? -1;
          focusEnabledIndex(base + 1);
          return;
        }

        if (e.key === "ArrowUp") {
          e.preventDefault();
          const base = focusedEnabledIndex ?? currentOptions.length;
          focusEnabledIndex(base - 1);
          return;
        }

        if (e.key === " " || e.key === "Spacebar" || e.key === "Enter") {
          const option = currentOptions[focusedEnabledIndex ?? 0];
          if (!option) return;
          e.preventDefault();
          handleOptionSelect(option);
        }
      }}
    >
      <div className="choicePicker__threadedHeader">
        <Typography
          variant="small"
          as="div"
          className="choicePicker__prompt choicePicker__prompt--threaded choicePicker__prompt--threadedTopRow"
          fontWeight="500"
        >
          {currentQuestion.prompt}
        </Typography>
        <ButtonNext
          className="choicePicker__close"
          variant="default"
          variantType="subtle"
          size="small"
          iconType="cross"
          type="button"
          aria-label="Close questions"
          disabled={!dismissOrSkip}
          aria-disabled={!dismissOrSkip}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            dismissOrSkip?.();
          }}
        />
      </div>

      <div className="choicePicker__options" role="listbox">
        {currentOptions.map((option, idx) => {
          const selected = option.id === currentSelectedId;
          const isHovered = hoveredId === option.id;
          const isSomethingElse = isSomethingElseOption(option);
          const showAdvanceHint = !isSomethingElse;

          return (
            <div key={option.id} className="choicePicker__optionBlock">
              <button
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                className="choicePicker__row choicePicker__row--threaded"
                onClick={() => handleOptionSelect(option)}
                onMouseEnter={() => setHoveredId(option.id)}
                onMouseLeave={() => setHoveredId((prev) => (prev === option.id ? null : prev))}
                onFocus={() => setFocusedEnabledIndex(idx)}
                data-choice-selected={selected ? "true" : "false"}
                data-choice-something-else={isSomethingElse ? "true" : "false"}
              >
                <span className="choicePicker__rowIndex">{idx + 1}</span>

                {selected && isSomethingElse ? (
                  <span className="choicePicker__customAnswer">
                    <input
                      ref={customInputRef}
                      className="choicePicker__rowInput"
                      type="text"
                      value={currentCustomText}
                      placeholder={option.label}
                      aria-label={`Enter ${option.label}`}
                      maxLength={COPILOT_COMPOSER_MAX_CHARS}
                      onChange={(e) => {
                        const nextValue = clampCustomAnswerChars(e.target.value);
                        setCustomTextByQuestion((prev) => ({
                          ...prev,
                          [currentQuestion.id]: nextValue,
                        }));
                      }}
                      onClick={(e) => e.stopPropagation()}
                      onBlur={() => {
                        // If the user clicks away without typing anything, remove the
                        // "selected" styling by clearing the answer for this step.
                        if (currentCustomText.trim().length === 0) {
                          setSelectedByQuestion((prev) => {
                            const next = { ...prev };
                            delete next[currentQuestion.id];
                            return next;
                          });
                          setCustomTextByQuestion((prev) => {
                            const next = { ...prev };
                            delete next[currentQuestion.id];
                            return next;
                          });
                          setFocusedEnabledIndex(null);
                          setHoveredId(null);
                        }
                      }}
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === "Enter") {
                          e.preventDefault();
                          submitSomethingElse();
                        }
                      }}
                    />
                    {currentCustomText.trim().length > 0 ? (
                      <ButtonNext
                        className="choicePicker__customSubmit"
                        size="small"
                        variant="default"
                        variantType="primary"
                        iconType="chevron_right_thick"
                        iconPosition={primaryIconPosition}
                        aria-label="Submit answer"
                        onClick={(e) => {
                          e.stopPropagation();
                          submitSomethingElse();
                        }}
                      />
                    ) : null}
                  </span>
                ) : (
                  <>
                    <span className="choicePicker__rowLabel">{option.label}</span>
                    {showAdvanceHint ? (
                      <span
                        className="choicePicker__advanceHint"
                        data-choice-visible={isHovered || selected ? "true" : "false"}
                        aria-hidden
                      >
                        <Icon type="chevron_right_thick" />
                      </span>
                    ) : null}
                  </>
                )}
              </button>

              {idx < currentOptions.length - 1 ? (
                <div className="choicePicker__divider" aria-hidden>
                  <div className="choicePicker__dividerLine" data-choice-divider-hidden="false" />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="choicePicker__threadedFooter" aria-label="Question pagination">
        <div className="choicePicker__divider" aria-hidden>
          <div className="choicePicker__dividerLine" data-choice-divider-hidden="false" />
        </div>

        <div className="choicePicker__threadedFooterBar">
          <div className="choicePicker__threadedStepControls">
            <button
              type="button"
              className="choicePicker__stepChevron"
              aria-label="Previous question"
              disabled={!canGoToPreviousStep}
              onClick={() => {
                if (onPreviousStep && displayStepCurrent > 1) {
                  onPreviousStep();
                  setFocusedEnabledIndex(null);
                  setHoveredId(null);
                  return;
                }
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                setFocusedEnabledIndex(null);
                setHoveredId(null);
              }}
            >
              &#8249;
            </button>
            <Typography
              variant="small"
              as="span"
              className="choicePicker__threadedStepLabel"
              color="var(--colorsUtilityYin065)"
            >
              {displayStepCurrent} of {displayStepTotal}
            </Typography>
            <button
              type="button"
              className="choicePicker__stepChevron"
              aria-label="Next question"
              disabled={displayStepCurrent >= displayStepTotal || currentIndex >= totalQuestions - 1}
              onClick={() => {
                setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
                setFocusedEnabledIndex(null);
                setHoveredId(null);
              }}
            >
              &#8250;
            </button>
          </div>

          {onSkip &&
          !(isSomethingElseSelected && currentCustomText.trim().length > 0) ? (
            <ButtonNext
              className="choicePicker__inlineSkip"
              size="small"
              variant="default"
              variantType="secondary"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                skipCurrentQuestion();
              }}
            >
              Skip
            </ButtonNext>
          ) : null}
        </div>
      </div>
    </div>
  );
}

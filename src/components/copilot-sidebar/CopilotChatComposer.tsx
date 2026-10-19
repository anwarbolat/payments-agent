import {
  useLayoutEffect,
  useRef,
  useCallback,
  useState,
  useEffect,
  type KeyboardEvent,
} from "react";
import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Textarea from "carbon-react/lib/components/textarea";
import Tooltip from "carbon-react/lib/components/tooltip";
import {
  IconArrowUp,
  IconClipboardList,
  IconLayoutSidebarRightExpand,
  IconMicrophone,
  IconPlus,
  IconX,
} from "@tabler/icons-react";
import { useCopilotSpeechRecognition } from "../../hooks/useCopilotSpeechRecognition";
import ShellIcon from "../product-shell/ShellIcon";
import {
  MAX_TEXTAREA_LINES,
  COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX,
  DEFAULT_COMPOSER_TEXTAREA_LINES,
  COMPOSER_MULTILINE_SECTION_MAX_PX,
  AGENT_HUB_COMPOSER_TEXTAREA_LINES,
  AGENT_HUB_COMPOSER_TEXTAREA_MIN_HEIGHT_PX,
  AGENT_HUB_COMPOSER_MULTILINE_SECTION_MAX_PX,
  SPEECH_RECOGNITION_UNSUPPORTED_TOOLTIP,
} from "./constants";
import { CopilotChatComposerDrawer } from "./CopilotChatComposerDrawer";
import { playMicButtonSound } from "./utils";
import type { CopilotChatComposerProps } from "./types";
import "./copilot-sidebar.css";

const COMPOSER_RESIZE_MS = 180;

export function CopilotChatComposer({
  question,
  setQuestion,
  onSend,
  isWaitingForResponse,
  variant = "default",
  isCanvasLoading = false,
  textareaId,
  ariaLabel,
  ariaLabelledBy,
  defaultMultilineLayout = false,
  multilineActionsPlacement = "footer",
  composerSize = "default",
  textareaMinHeightPx: textareaMinHeightPxOverride,
  placeholder = "Ask Copilot a question",
  showFileUpload = false,
  showCopilotIcon = false,
  showVoiceInput = true,
  fileUploadPlacement = "start",
  onFileSelect,
  composerPills = [],
  onRemoveComposerPill,
  composerPillsLabel = "Invoice",
  composerPillsPlacement = "drawer",
  preserveContextCardHeight = false,
  sendAlwaysEnabled = false,
  showSendAction = true,
  submitOnEnter = true,
  focusAtEndRequest = 0,
  onOpenSidebar,
}: CopilotChatComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** Carbon legacy Input selects all on focus when the caret is at the end — override after that runs. */
  const caretAtEndAfterFocusRef = useRef(false);
  const isLarge = composerSize === "large";
  const usesMultilineLayout = defaultMultilineLayout || isLarge;
  const inlineMultilineActions =
    multilineActionsPlacement === "inline" && usesMultilineLayout;
  const defaultTextareaLines = isLarge
    ? AGENT_HUB_COMPOSER_TEXTAREA_LINES
    : DEFAULT_COMPOSER_TEXTAREA_LINES;
  const textareaMinHeightPx =
    textareaMinHeightPxOverride ??
    (isLarge
      ? AGENT_HUB_COMPOSER_TEXTAREA_MIN_HEIGHT_PX
      : COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX);
  const multilineSectionMaxPx = isLarge
    ? AGENT_HUB_COMPOSER_MULTILINE_SECTION_MAX_PX
    : COMPOSER_MULTILINE_SECTION_MAX_PX;
  const [isMultilineLayout, setIsMultilineLayout] = useState(usesMultilineLayout);
  const inputLocked = isWaitingForResponse || isCanvasLoading;

  const { isSupported: isSpeechSupported, isListening, toggleListening } =
    useCopilotSpeechRecognition(question, setQuestion);

  const handleMicClick = useCallback(() => {
    if (!isListening) {
      playMicButtonSound();
    }
    toggleListening();
    window.requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el || el.disabled) return;
      try {
        el.focus({ preventScroll: true });
      } catch {
        el.focus();
      }
    });
  }, [toggleListening, isListening]);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight);
    const lineHeight = Number.isFinite(lh) && lh > 0 ? lh : 21;
    const pt = parseFloat(cs.paddingTop) || 0;
    const pb = parseFloat(cs.paddingBottom) || 0;
    const twoLinePx = pt + pb + lineHeight * defaultTextareaLines;
    const multilineBaselinePx = textareaMinHeightPxOverride ?? twoLinePx;
    const maxScrollPx = pt + pb + lineHeight * MAX_TEXTAREA_LINES;
    const sectionMax = multilineSectionMaxPx - 12;

    if (question.length === 0) {
      setIsMultilineLayout(usesMultilineLayout);
      el.style.height = usesMultilineLayout
        ? `${multilineBaselinePx}px`
        : `${lineHeight}px`;
      return;
    }

    el.style.height = "auto";
    const scrollHeight = el.scrollHeight;

    if (usesMultilineLayout) {
      setIsMultilineLayout(true);
      const exceedsMultilineBaseline = scrollHeight > multilineBaselinePx + 1;
      el.style.height = exceedsMultilineBaseline
        ? `${Math.min(scrollHeight, Math.min(maxScrollPx, sectionMax))}px`
        : `${multilineBaselinePx}px`;
      return;
    }

    // Compact composer: move actions below the field as soon as text wraps, and
    // stay stacked until the field is cleared. Flipping back and forth while
    // typing re-wraps the text and makes the shell jump.
    const wrapsPastOneLine = scrollHeight > pt + pb + lineHeight + 1;
    if (!isMultilineLayout && wrapsPastOneLine) {
      setIsMultilineLayout(true);
    }
    el.style.height = `${Math.min(
      Math.max(scrollHeight, lineHeight),
      Math.min(maxScrollPx, sectionMax),
    )}px`;
  }, [
    question,
    isWaitingForResponse,
    isMultilineLayout,
    usesMultilineLayout,
    defaultTextareaLines,
    multilineSectionMaxPx,
    textareaMinHeightPxOverride,
    composerPills.length,
  ]);

  // Ease the shell between heights as the text grows or the layout stacks,
  // instead of snapping. Starts from whatever height is currently on screen.
  const shellRef = useRef<HTMLDivElement>(null);
  const settledShellHeightRef = useRef<number | null>(null);
  const shellHeightAnimationRef = useRef<Animation | null>(null);
  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell || typeof shell.animate !== "function") return;
    const running = shellHeightAnimationRef.current;
    const fromHeight =
      running && running.playState === "running"
        ? shell.getBoundingClientRect().height
        : settledShellHeightRef.current;
    running?.cancel();
    const toHeight = shell.getBoundingClientRect().height;
    settledShellHeightRef.current = toHeight;
    if (
      fromHeight == null ||
      Math.abs(toHeight - fromHeight) < 1 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    shellHeightAnimationRef.current = shell.animate(
      [
        { height: `${fromHeight}px`, overflow: "hidden" },
        { height: `${toHeight}px`, overflow: "hidden" },
      ],
      { duration: COMPOSER_RESIZE_MS, easing: "cubic-bezier(0.2, 0, 0, 1)" },
    );
  });

  useLayoutEffect(() => {
    if (!focusAtEndRequest) return;

    caretAtEndAfterFocusRef.current = true;
    const el = textareaRef.current;
    if (!el) return;

    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
  }, [focusAtEndRequest]);

  useEffect(() => {
    if (!focusAtEndRequest) return;

    const el = textareaRef.current;
    if (!el) return;

    const placeCaretAtEnd = () => {
      const end = el.value.length;
      el.setSelectionRange(end, end);
    };

    const focusAndPlaceCaret = () => {
      try {
        el.focus({ preventScroll: true });
      } catch {
        el.focus();
      }
      placeCaretAtEnd();
    };

    // ActionPopover restores focus to its trigger on close — retry past that
    // so the caret lands in the ask box (after the pill) ready to type.
    focusAndPlaceCaret();
    const timers = [1, 4, 50, 120].map((ms) =>
      window.setTimeout(() => {
        focusAndPlaceCaret();
        if (ms === 120) {
          caretAtEndAfterFocusRef.current = false;
        }
      }, ms),
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [focusAtEndRequest]);

  const handleTextareaFocus = useCallback(() => {
    if (!caretAtEndAfterFocusRef.current) return;

    const el = textareaRef.current;
    if (!el) return;
    const placeCaretAtEnd = () => {
      const end = el.value.length;
      el.setSelectionRange(end, end);
    };

    placeCaretAtEnd();
    window.setTimeout(placeCaretAtEnd, 1);
  }, []);

  const hasPills = composerPills.length > 0;
  const pillsInDrawer = hasPills && composerPillsPlacement === "drawer";
  const pillsInline = hasPills && composerPillsPlacement === "inline";
  const pillsAsCards = hasPills && composerPillsPlacement === "cards";
  const contextCardsLayout = composerPillsPlacement === "cards";
  const pillsInsideComposer = pillsInline || pillsAsCards;

  const canSend =
    !inputLocked &&
    (question.trim().length > 0 || composerPills.length > 0);

  const focusTextareaAtStart = useCallback(() => {
    const el = textareaRef.current;
    if (!el || el.disabled) return;
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
    el.setSelectionRange(0, 0);
  }, []);

  const focusTextareaAtEnd = useCallback(() => {
    const el = textareaRef.current;
    if (!el || el.disabled) return;
    try {
      el.focus({ preventScroll: true });
    } catch {
      el.focus();
    }
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, []);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (
      (e.key === "Backspace" || e.key === "Delete") &&
      composerPills.length > 0 &&
      onRemoveComposerPill
    ) {
      const el = textareaRef.current;
      if (
        el &&
        question.length === 0 &&
        el.selectionStart === 0 &&
        el.selectionEnd === 0
      ) {
        e.preventDefault();
        onRemoveComposerPill(composerPills[composerPills.length - 1].id);
        return;
      }
    }

    // From the start of the field, ← moves focus onto the last context item’s remove control
    if (e.key === "ArrowLeft" && pillsInsideComposer && composerPills.length > 0) {
      const el = textareaRef.current;
      if (el && el.selectionStart === 0 && el.selectionEnd === 0) {
        const removeButtons = el
          .closest(".sage-copilot-chat-composer__field-inner")
          ?.querySelectorAll<HTMLElement>(
            ".sage-copilot-chat-composer__inline-pill [data-element='close'], .sage-copilot-chat-composer__context-card-remove",
          );
        const last = removeButtons?.[removeButtons.length - 1];
        if (last) {
          e.preventDefault();
          last.focus();
          return;
        }
      }
    }

    if (submitOnEnter && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSend();
      }
      return;
    }

    // Keep Tab inside the composer: field → send → open-sidebar (DOM order).
    if (e.key === "Tab" && !e.shiftKey) {
      const composer = textareaRef.current?.closest(".sage-copilot-chat-composer");
      const sendButton = composer?.querySelector<HTMLElement>(
        ".sage-copilot-chat-composer__send:not(:disabled)",
      );
      if (sendButton) {
        e.preventDefault();
        sendButton.focus();
        return;
      }
      const actionsEnd = composer?.querySelector(
        ".sage-copilot-chat-composer__actions-end",
      );
      const next = actionsEnd?.querySelector<HTMLElement>(
        "button:not(:disabled), [href], input:not(:disabled)",
      );
      if (!next) return;
      e.preventDefault();
      next.focus();
    }
  };

  const handleContextItemKeyDown = (
    e: KeyboardEvent<HTMLElement>,
    pillId: string,
  ) => {
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      e.stopPropagation();
      onRemoveComposerPill?.(pillId);
      // Return caret to the ask box after removing via keyboard
      window.requestAnimationFrame(() => focusTextareaAtStart());
      return;
    }
    if (e.key === "ArrowRight" || e.key === "Escape") {
      e.preventDefault();
      focusTextareaAtStart();
    }
  };

  const handleFileChange = () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    onFileSelect?.(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fileUploadControl = showCopilotIcon ? (
    <div className="sage-copilot-chat-composer__actions-start" aria-hidden="true">
      <img
        className="sage-copilot-chat-composer__copilot-mark"
        src="/copilot-logo.svg"
        alt=""
        width={26}
        height={26}
      />
    </div>
  ) : showFileUpload ? (
    <div className="sage-copilot-chat-composer__actions-start">
      <input
        ref={fileInputRef}
        className="sage-copilot-chat-composer__file-input"
        type="file"
        onChange={handleFileChange}
        tabIndex={-1}
        aria-hidden
      />
      <ButtonNext
        className="sage-copilot-chat-composer__file"
        variant="default"
        variantType="subtle"
        size="small"
        onClick={() => fileInputRef.current?.click()}
        disabled={inputLocked}
        aria-label="Add file"
      >
        <ShellIcon icon={IconPlus} size={16} />
      </ButtonNext>
    </div>
  ) : null;

  const voiceControl = showVoiceInput ? (
    !isSpeechSupported ? (
      <Tooltip message={SPEECH_RECOGNITION_UNSUPPORTED_TOOLTIP}>
        <span className="sage-copilot-chat-composer__tooltip-target">
          <ButtonNext
            className="sage-copilot-chat-composer__voice"
            variant="default"
            variantType="subtle"
            size="small"
            disabled
            aria-label="Voice input unavailable in this browser"
          >
            <ShellIcon icon={IconMicrophone} size={16} />
          </ButtonNext>
        </span>
      </Tooltip>
    ) : (
      <ButtonNext
        className={`sage-copilot-chat-composer__voice${
          isListening ? " sage-copilot-chat-composer__voice--listening" : ""
        }`}
        variant="default"
        variantType="subtle"
        size="small"
        onClick={handleMicClick}
        disabled={inputLocked}
        aria-pressed={isListening}
        aria-label={isListening ? "Stop voice input" : "Voice input"}
      >
        <ShellIcon icon={IconMicrophone} size={16} />
      </ButtonNext>
    )
  ) : null;

  const endActions = (
    <div className="sage-copilot-chat-composer__actions-end">
      {voiceControl}
      {/* Order: [Send] then [Sidebar]; Tab from field jumps to send first. */}
      {showSendAction ? (
        <ButtonNext
          className="sage-copilot-chat-composer__send"
          variant="default"
          variantType="primary"
          size="small"
          onClick={onSend}
          disabled={sendAlwaysEnabled ? inputLocked : !canSend}
          aria-label="Send message"
        >
          <ShellIcon icon={IconArrowUp} size={16} />
        </ButtonNext>
      ) : null}
      {onOpenSidebar ? (
        // Native control: open on pointerdown so a floating width transition
        // can’t steal the click. preventDefault keeps the textarea focused.
        <button
          type="button"
          className="sage-copilot-chat-composer__open-sidebar"
          disabled={inputLocked}
          aria-label="Open Copilot sidebar"
          onPointerDown={(event) => {
            if (event.button !== 0 || inputLocked) return;
            event.preventDefault();
            onOpenSidebar();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            onOpenSidebar();
          }}
        >
          <ShellIcon icon={IconLayoutSidebarRightExpand} size={16} />
        </button>
      ) : null}
    </div>
  );

  // Context cards use the same hierarchy as workflow context in Ask Copilot:
  // card first, message field beneath it, then actions in the footer.
  // Only switch into that taller layout when cards are actually present (or
  // the typed text wraps) — an empty composer stays a single line.
  const showMultilineLayout =
    isMultilineLayout || inlineMultilineActions || pillsAsCards;
  const showActionsInInputRow = !showMultilineLayout || inlineMultilineActions;
  const showActionsFooter = showMultilineLayout && !inlineMultilineActions;

  return (
    <Box display="flex" flexDirection="column" minWidth={0} width="100%">
      <div
        className={`sage-copilot-chat-composer-stack${
          pillsInDrawer ? " sage-copilot-chat-composer-stack--has-drawer" : ""
        }`}
      >
        {pillsInDrawer ? (
          <CopilotChatComposerDrawer count={composerPills.length} label={composerPillsLabel}>
            {composerPills.map((pill) => (
              <div key={pill.id} role="listitem">
                <Pill
                  pillRole="tag"
                  size="S"
                  onDelete={() => onRemoveComposerPill?.(pill.id)}
                  ariaLabelOfRemoveButton={`Remove ${pill.label}`}
                >
                  {pill.label}
                </Pill>
              </div>
            ))}
          </CopilotChatComposerDrawer>
        ) : null}
        <div
          className={`sage-copilot-chat-composer${
            inputLocked ? " sage-copilot-chat-composer--disabled" : ""
          }${variant === "feed-v3" ? " sage-copilot-chat-composer--feed-v3" : ""}${
            showMultilineLayout || isLarge ? " sage-copilot-chat-composer--multiline" : ""
          }${
            usesMultilineLayout ? " sage-copilot-chat-composer--landing" : ""
          }${isLarge ? " sage-copilot-chat-composer--large" : ""}${
            inlineMultilineActions ? " sage-copilot-chat-composer--multiline-inline-actions" : ""
          }${pillsInline ? " sage-copilot-chat-composer--inline-pills" : ""}${
            contextCardsLayout ? " sage-copilot-chat-composer--context-cards" : ""
          }${preserveContextCardHeight ? " sage-copilot-chat-composer--context-cards-persisted" : ""}`}
          ref={shellRef}
        >
          <div className="sage-copilot-chat-composer__input-section">
            {/* Compact / inline-multiline: field first when upload is on the end */}
            {showActionsInInputRow && fileUploadPlacement === "start"
              ? fileUploadControl
              : null}
            <div className="sage-copilot-chat-composer__field">
              <div
                className={`sage-copilot-chat-composer__field-inner${
                  pillsInline ? " sage-copilot-chat-composer__field-inner--inline-pills" : ""
                }${pillsAsCards ? " sage-copilot-chat-composer__field-inner--context-cards" : ""}`}
              >
                {pillsInline ? (
                  <div
                    className="sage-copilot-chat-composer__inline-pills"
                    role="list"
                    aria-label="Added to Copilot"
                    onMouseDown={(event) => {
                      // Click empty space in the pill row — land the caret so typing continues
                      if (event.target === event.currentTarget) {
                        event.preventDefault();
                        focusTextareaAtEnd();
                      }
                    }}
                  >
                    {composerPills.map((pill) => (
                      <div
                        key={pill.id}
                        className="sage-copilot-chat-composer__inline-pill"
                        role="listitem"
                        onKeyDown={(event) => handleContextItemKeyDown(event, pill.id)}
                      >
                        <Pill
                          size="M"
                          onDelete={() => {
                            onRemoveComposerPill?.(pill.id);
                            window.requestAnimationFrame(() => focusTextareaAtEnd());
                          }}
                          ariaLabelOfRemoveButton={`Remove ${pill.label}`}
                        >
                          {pill.label}
                        </Pill>
                      </div>
                    ))}
                  </div>
                ) : null}
                {pillsAsCards ? (
                  <div
                    className="sage-copilot-chat-composer__context-cards"
                    role="list"
                    aria-label="Added to Copilot"
                    onMouseDown={(event) => {
                      if (event.target === event.currentTarget) {
                        event.preventDefault();
                        focusTextareaAtEnd();
                      }
                    }}
                  >
                    {composerPills.map((pill) => (
                      <div
                        key={pill.id}
                        className="sage-copilot-chat-composer__context-card"
                        role="listitem"
                      >
                        <span className="sage-copilot-chat-composer__context-card-icon" aria-hidden>
                          <ShellIcon icon={pill.icon ?? IconClipboardList} size={16} />
                        </span>
                        <span className="sage-copilot-chat-composer__context-card-copy">
                          <span className="sage-copilot-chat-composer__context-card-title">
                            {pill.label}
                          </span>
                          <span className="sage-copilot-chat-composer__context-card-subtitle">
                            {pill.subtitle ?? "Task"}
                          </span>
                        </span>
                        <button
                          type="button"
                          className="sage-copilot-chat-composer__context-card-remove"
                          aria-label={`Remove ${pill.label}`}
                          onClick={() => {
                            onRemoveComposerPill?.(pill.id);
                            window.requestAnimationFrame(() => focusTextareaAtEnd());
                          }}
                          onKeyDown={(event) => handleContextItemKeyDown(event, pill.id)}
                        >
                          <ShellIcon icon={IconX} size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="sage-copilot-chat-composer__textarea-wrap">
                  <Textarea
                    ref={textareaRef}
                    id={textareaId}
                    aria-label={ariaLabelledBy ? undefined : ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onFocus={handleTextareaFocus}
                    onKeyDown={handleKeyDown}
                    placeholder={pillsInline && hasPills ? "" : placeholder}
                    rows={1}
                    expandable={false}
                    hideBorders
                    inputWidth={100}
                    disabled={inputLocked}
                    minHeight={usesMultilineLayout ? textareaMinHeightPx : undefined}
                  />
                </div>
              </div>
            </div>
            {showActionsInInputRow ? (
              <>
                {fileUploadPlacement === "end" ? fileUploadControl : null}
                {endActions}
              </>
            ) : null}
          </div>
          {showActionsFooter ? (
            <div className="sage-copilot-chat-composer__actions">
              {fileUploadControl}
              {endActions}
            </div>
          ) : null}
        </div>
      </div>
    </Box>
  );
}

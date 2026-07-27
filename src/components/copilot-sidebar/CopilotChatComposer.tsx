import {
  useLayoutEffect,
  useRef,
  useCallback,
  useState,
  useEffect,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Pill from "carbon-react/lib/components/pill";
import Textarea from "carbon-react/lib/components/textarea";
import Tooltip from "carbon-react/lib/components/tooltip";
import { IconArrowUp, IconMicrophone, IconPlus } from "@tabler/icons-react";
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

export function CopilotChatComposer({
  question,
  setQuestion,
  onSend,
  isWaitingForResponse,
  isCanvasLoading = false,
  textareaId,
  ariaLabel,
  ariaLabelledBy,
  defaultMultilineLayout = false,
  multilineActionsPlacement = "footer",
  composerSize = "default",
  placeholder = "Ask Copilot a question",
  showFileUpload = false,
  fileUploadPlacement = "start",
  onFileSelect,
  composerPills = [],
  onRemoveComposerPill,
  sendAlwaysEnabled = false,
  focusAtEndRequest = 0,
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
  const textareaMinHeightPx = isLarge
    ? AGENT_HUB_COMPOSER_TEXTAREA_MIN_HEIGHT_PX
    : COPILOT_COMPOSER_TEXTAREA_MIN_HEIGHT_PX;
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
    const maxScrollPx = pt + pb + lineHeight * MAX_TEXTAREA_LINES;

    setIsMultilineLayout(usesMultilineLayout);

    if (question.length === 0) {
      el.style.height = usesMultilineLayout
        ? `${twoLinePx}px`
        : `${lineHeight}px`;
      return;
    }

    el.style.height = "auto";
    const scrollHeight = el.scrollHeight;
    const exceedsTwoLines = scrollHeight > twoLinePx + 1;

    if (usesMultilineLayout) {
      if (!exceedsTwoLines) {
        el.style.height = `${twoLinePx}px`;
        return;
      }
      const sectionMax = multilineSectionMaxPx - 12;
      const next = Math.min(
        Math.max(scrollHeight, twoLinePx),
        Math.min(maxScrollPx, sectionMax)
      );
      el.style.height = `${next}px`;
      return;
    }

    setIsMultilineLayout(exceedsTwoLines);

    if (!exceedsTwoLines) {
      el.style.height = `${Math.min(Math.max(scrollHeight, lineHeight), twoLinePx)}px`;
      return;
    }

    const sectionMax = multilineSectionMaxPx - 12;
    const next = Math.min(
      Math.max(scrollHeight, lineHeight),
      Math.min(maxScrollPx, sectionMax)
    );
    el.style.height = `${next}px`;
  }, [
    question,
    isWaitingForResponse,
    usesMultilineLayout,
    defaultTextareaLines,
    multilineSectionMaxPx,
    composerPills.length,
  ]);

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

    // Runs after Carbon's focus handler (setTimeout 0) which selects all when caret was at end.
    const t1 = window.setTimeout(placeCaretAtEnd, 1);
    const t2 = window.setTimeout(() => {
      placeCaretAtEnd();
      caretAtEndAfterFocusRef.current = false;
    }, 4);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [focusAtEndRequest]);

  const handleTextareaFocus = useCallback((_event: FocusEvent<HTMLInputElement>) => {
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

  const canSend =
    !inputLocked &&
    (question.trim().length > 0 || composerPills.length > 0);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (
      e.key === "Backspace" &&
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

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSend();
      }
    }
  };

  const handleFileChange = () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) return;
    onFileSelect?.(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fileUploadControl = showFileUpload ? (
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

  const endActions = (
    <div className="sage-copilot-chat-composer__actions-end">
      {!isSpeechSupported ? (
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
      )}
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
    </div>
  );

  const showMultilineLayout = isMultilineLayout || inlineMultilineActions;
  const showActionsInInputRow = !showMultilineLayout || inlineMultilineActions;
  const showActionsFooter = showMultilineLayout && !inlineMultilineActions;

  return (
    <Box display="flex" flexDirection="column" minWidth={0} width="100%">
      <div
        className={`sage-copilot-chat-composer-stack${
          hasPills ? " sage-copilot-chat-composer-stack--has-drawer" : ""
        }`}
      >
        {hasPills ? (
          <CopilotChatComposerDrawer count={composerPills.length} label="Invoices">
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
          }${showMultilineLayout || isLarge ? " sage-copilot-chat-composer--multiline" : ""}${
            usesMultilineLayout ? " sage-copilot-chat-composer--landing" : ""
          }${isLarge ? " sage-copilot-chat-composer--large" : ""}${
            inlineMultilineActions ? " sage-copilot-chat-composer--multiline-inline-actions" : ""
          }`}
        >
          <div className="sage-copilot-chat-composer__input-section">
            {/* Compact / inline-multiline: field first when upload is on the end */}
            {showActionsInInputRow && fileUploadPlacement === "start"
              ? fileUploadControl
              : null}
            <div className="sage-copilot-chat-composer__field">
              <div className="sage-copilot-chat-composer__field-inner">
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
                    placeholder={placeholder}
                    rows={1}
                    expandable={false}
                    hideBorders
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

import type { RefObject } from "react";
import Box from "carbon-react/lib/components/box";
import Portrait from "carbon-react/lib/components/portrait";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext, { type ButtonHandle } from "carbon-react/lib/components/button/__next__";
import sparkleIcon from "../../assets/sparkle-loading.png";
import { GETTING_STARTED_CANVAS_TITLE, LOADING_PHASE_LABELS, COPILOT_TEXTAREA_ID, CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX, INVOICE_FOLLOW_UP_ACTIONS, POST_DISCOUNT_FOLLOW_UP_ACTIONS, EMAIL_INVOICE_CONFIRM_ACTIONS, EMAIL_INVOICE_FOLLOW_UP_LABEL, APPLY_DISCOUNT_FOLLOW_UP_LABEL, USE_CANNY_CAKES_EMAIL_LABEL, VAT_APPROVAL_FOLLOW_UP_ACTIONS, PAYING_SUPPLIERS_FOLLOW_UP_ACTIONS, DAILY_HEALTH_BRIEF_FOLLOW_UP_ACTIONS, VAT_REGISTRATION_THRESHOLD_FOLLOW_UP_ACTIONS, BELMONT_QUOTE_FOLLOW_UP_ACTIONS } from "./constants";
import { CopilotChatComposer } from "./CopilotChatComposer";
import { CopilotDisclaimer } from "./CopilotDisclaimer";
import { CopilotEmailDraftCard } from "./CopilotEmailDraftCard";
import { hasPendingEmailDraft } from "./invoiceEmailDraft";
import { CopilotQuickPickOverlay } from "./CopilotQuickPickOverlay";
import { linkifyMessageContent } from "./linkifyMessageContent";
import type { CopilotChatScenario, CopilotComposerPill, CopilotMessage, CopilotMessageSpeaker, CopilotQuickPickConfig, CopilotVariant, OpenCanvasIndex } from "./types";
import { AGENT_HUB_FEED_ACCESS } from "../../data/agentHubData";

const COPILOT_SPEAKER: CopilotMessageSpeaker = (() => {
  const member = AGENT_HUB_FEED_ACCESS.find((person) => person.id === "copilot");
  return {
    id: "copilot",
    name: member?.name ?? "Sage Copilot",
    src: member?.src,
    role: member?.role ?? "AI Assistant",
  };
})();

function MessageSpeakerLabel({ speaker }: { speaker: CopilotMessageSpeaker }) {
  const isCopilot = speaker.id === "copilot";

  return (
    <div className="sage-copilot-message-speaker">
      {speaker.src ? (
        <Portrait
          className={
            isCopilot
              ? "sage-copilot-message-speaker__portrait sage-copilot-message-speaker__portrait--copilot"
              : "sage-copilot-message-speaker__portrait"
          }
          size="S"
          shape="circle"
          src={speaker.src}
          alt=""
        />
      ) : (
        <Portrait
          size="S"
          shape="circle"
          initials={speaker.initials ?? speaker.name.slice(0, 2).toUpperCase()}
          variant="black"
        />
      )}
      <div className="sage-copilot-message-speaker__copy">
        <Typography variant="b" as="span" margin={0}>
          {speaker.name}
        </Typography>
      </div>
    </div>
  );
}

type CopilotChatMessageListProps = {
  variant: CopilotVariant;
  messages: CopilotMessage[];
  openCanvasIndex: OpenCanvasIndex;
  isWaitingForResponse: boolean;
  loadingPhase: number;
  isMobile: boolean;
  canvasOpen: boolean;
  isFullScreen: boolean;
  chatScrolled: boolean;
  question: string;
  setQuestion: (value: string) => void;
  isCanvasLoading: boolean;
  welcomeSuggestions: string[];
  featuredWorkflowPrompts: string[];
  latestOpenBtnRef: RefObject<ButtonHandle>;
  chatScrollRef: RefObject<HTMLDivElement>;
  onSend: (messageOverride?: string) => void;
  onChatScroll: () => void;
  onOpenCanvas: (messageIndex: number, canvasTitle?: string) => void;
  chatScenario?: CopilotChatScenario | null;
  quickPickOpen?: boolean;
  activeQuickPick?: CopilotQuickPickConfig | null;
  isComposerInert?: boolean;
  onQuickPickExchange?: (userBlock: string, assistantReply: string) => void;
  composerPills?: CopilotComposerPill[];
  onRemoveComposerPill?: (pillId: string) => void;
  /** Chat column width when canvas is open — driven by the canvas resize handle */
  chatColumnWidthPx?: number;
};

export function CopilotChatMessageList({
  variant,
  messages,
  openCanvasIndex,
  isWaitingForResponse,
  loadingPhase,
  isMobile,
  canvasOpen,
  isFullScreen,
  chatScrolled,
  question,
  setQuestion,
  isCanvasLoading,
  welcomeSuggestions,
  featuredWorkflowPrompts,
  latestOpenBtnRef,
  chatScrollRef,
  onSend,
  onChatScroll,
  onOpenCanvas,
  chatScenario = null,
  quickPickOpen = false,
  activeQuickPick = null,
  isComposerInert = false,
  onQuickPickExchange,
  composerPills = [],
  onRemoveComposerPill,
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
}: CopilotChatMessageListProps) {
  const keepChatVisibleForEmailDraft = hasPendingEmailDraft(messages);

  if (((canvasOpen && isMobile) || isFullScreen) && !keepChatVisibleForEmailDraft) {
    return null;
  }

  return (
    <div
      className="sage-copilot-chat-column"
      style={{
        flex: canvasOpen && !isMobile ? `0 0 ${chatColumnWidthPx}px` : "1",
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        minHeight: 0,
        position: "relative",
      }}
    >
      <div
        ref={chatScrollRef}
        className={
          quickPickOpen
            ? "sage-copilot-chat-log sage-copilot-chat-log--aboveQuickPick"
            : "sage-copilot-chat-log"
        }
        onScroll={onChatScroll}
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "auto",
          padding: isMobile ? "16px" : "24px",
          ...(quickPickOpen
            ? {}
            : { paddingBottom: isMobile ? "16px" : "8px" }),
        }}
        role="log"
        aria-live="polite"
        aria-label="Chat messages"
      >
        <div
          style={{
            minHeight: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: "32px",
            margin: 0,
          }}
        >
          {messages.length === 0 && !isWaitingForResponse && (
            <Box
              display="flex"
              flexDirection="column"
              alignItems="flex-start"
              justifyContent="center"
              flex={1}
              minHeight="100%"
              padding="24px"
              marginBottom="16px"
            >
              <Typography
                variant="h2"
                as="h2"
                id="copilot-welcome-heading"
                display="block"
                marginBottom="24px"
                marginTop={0}
                fontWeight="700"
              >
                What would you like me to do?
              </Typography>
              {!isComposerInert ? (
                <>
                  <Box
                    display="flex"
                    flexDirection="column"
                    gap="12px"
                    width="100%"
                    maxWidth="560px"
                    marginBottom="24px"
                  >
                    <CopilotChatComposer
                      question={question}
                      setQuestion={setQuestion}
                      onSend={() => onSend()}
                      isWaitingForResponse={isWaitingForResponse}
                      isCanvasLoading={isCanvasLoading}
                      textareaId={COPILOT_TEXTAREA_ID}
                      ariaLabelledBy="copilot-welcome-heading"
                      defaultMultilineLayout
                    />
                  </Box>
                  <Box display="flex" flexDirection="column" gap="8px" width="100%" maxWidth="560px">
                    {featuredWorkflowPrompts.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        noWrap={false}
                        onClick={() => onSend(label)}
                        className="sage-copilot-welcome-suggestion"
                      >
                        {label}
                      </ButtonNext>
                    ))}
                    {welcomeSuggestions.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        noWrap={false}
                        onClick={() => onSend(label)}
                        className="sage-copilot-welcome-suggestion"
                      >
                        {label}
                      </ButtonNext>
                    ))}
                    <ButtonNext
                      variant="default"
                      variantType="secondary"
                      size="small"
                      noWrap={false}
                      onClick={() => onSend("Learn more about Sage Copilot")}
                      aria-label="Learn more about Sage Copilot"
                      className="sage-copilot-welcome-suggestion"
                    >
                      Learn more about Sage Copilot
                    </ButtonNext>
                  </Box>
                </>
              ) : null}
            </Box>
          )}

          {messages.map((msg, i) => {
            const isActivePreview =
              !!msg.canvasTitle &&
              ((typeof openCanvasIndex === "number" && openCanvasIndex === i) ||
                (openCanvasIndex === "getting-started" &&
                  msg.canvasTitle === GETTING_STARTED_CANVAS_TITLE));

            const baseActiveCardBackground =
              variant === "v3" ||
              variant === "v4" ||
              variant === "v5" ||
              variant === "v6" ||
              variant === "v7" ||
              variant === "v8"
                ? "#F4F5F6"
                : "#EEEEEE";

            const messageBackgroundColor =
              variant === "v5" && isActivePreview ? baseActiveCardBackground : "#FFFFFF";

            const cardBackgroundColor =
              variant === "v5"
                ? isActivePreview
                  ? "#FFFFFF"
                  : "#F4F5F6"
                : variant === "v6" || variant === "v7" || variant === "v8" || variant === "v9"
                ? "#F4F5F6"
                : isActivePreview
                ? baseActiveCardBackground
                : "#F4F5F6";

            const cardBoxShadow =
              isActivePreview && (variant === "v6" || variant === "v7" || variant === "v8")
                ? variant === "v7"
                  ? "rgba(0, 0, 0, 0.06) 0px 2px 4px 0px inset"
                  : variant === "v8"
                  ? "rgba(0, 0, 0, 0.1) 0px 1px 3px 0px, rgba(0, 0, 0, 0.06) 0px 1px 2px 0px"
                  : "inset 0 0 4px rgba(0, 0, 0, 0.15)"
                : "none";

            if (msg.role === "user") {
              return (
                <Box key={i} display="flex" justifyContent="flex-end">
                  <div
                    style={{
                      padding: "16px",
                      maxWidth: "85%",
                      backgroundColor: "#EEEEEE",
                      border: "1px solid #75838F",
                      borderRadius: "var(--borderRadius200)",
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                    }}
                  >
                    {msg.content ? (
                      <Typography variant="p" margin={0} className="sage-copilot-message__body">
                        {msg.content}
                      </Typography>
                    ) : null}
                    {msg.attachmentNames && msg.attachmentNames.length > 0 ? (
                      <Box
                        marginTop={msg.content ? "8px" : 0}
                        display="flex"
                        flexWrap="wrap"
                        gap="6px"
                        role="list"
                        aria-label="Attachments"
                      >
                        {msg.attachmentNames.map((name, ai) => (
                          <Box
                            key={`${name}-${ai}`}
                            role="listitem"
                            className="sage-copilot-message-attachment-chip"
                          >
                            <Typography variant="small" color="var(--colorsUtilityYin065)" margin={0}>
                              {name}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    ) : null}
                  </div>
                </Box>
              );
            }

            // Priya (and other named participants) + attributed Copilot replies stay on the left
            if (msg.role === "participant" || (msg.role === "assistant" && msg.speaker)) {
              return (
                <Box
                  key={i}
                  display="flex"
                  flexDirection="column"
                  alignItems="flex-start"
                  maxWidth="85%"
                  gap="8px"
                  className="sage-copilot-message--participant"
                >
                  {msg.speaker ? <MessageSpeakerLabel speaker={msg.speaker} /> : null}
                  <div
                    style={{
                      padding: "12px 16px",
                      width: "100%",
                      backgroundColor: messageBackgroundColor,
                      border: "1px solid rgba(0, 0, 0, 0.3)",
                      borderRadius: "16px",
                      overflowWrap: "break-word",
                      wordBreak: "break-word",
                    }}
                  >
                    <Typography
                      variant="p"
                      marginBottom={msg.cardTitle ? "12px" : 0}
                      className="sage-copilot-message__body"
                    >
                      {linkifyMessageContent(msg.content)}
                    </Typography>
                    {msg.cardTitle ? (
                      <div
                        style={{
                          padding: "16px",
                          backgroundColor: cardBackgroundColor,
                          borderRadius: "8px",
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: "16px",
                          border: "1px solid #A3ADB5",
                          boxShadow: cardBoxShadow,
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Typography variant="b" display="block" marginBottom="4px">
                            {msg.cardTitle}
                          </Typography>
                          <Typography variant="small" color="var(--colorsUtilityYin065)">
                            {msg.cardTimestamp}
                          </Typography>
                        </div>
                        {msg.canvasTitle &&
                        !(
                          (typeof openCanvasIndex === "number" && openCanvasIndex === i) ||
                          (openCanvasIndex === "getting-started" &&
                            msg.canvasTitle === GETTING_STARTED_CANVAS_TITLE)
                        ) ? (
                          <ButtonNext
                            ref={i === messages.length - 1 ? latestOpenBtnRef : undefined}
                            variant="default"
                            variantType="secondary"
                            size="small"
                            onClick={() => onOpenCanvas(i, msg.canvasTitle)}
                            aria-label={`Open canvas for ${msg.cardTitle}`}
                          >
                            Open
                          </ButtonNext>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {msg.workflowStepId === "request-vat-approval" &&
                  !messages.slice(i + 1).some((m) => m.role === "user") ? (
                    <Box
                      className="sage-copilot-invoice-follow-up-actions"
                      display="flex"
                      flexWrap="wrap"
                      role="group"
                      aria-label="VAT return approval actions"
                    >
                      {VAT_APPROVAL_FOLLOW_UP_ACTIONS.map((label) => (
                        <ButtonNext
                          key={label}
                          variant="default"
                          variantType="secondary"
                          size="small"
                          // PROTOTYPE: approval not hooked up yet
                          onClick={() => undefined}
                          aria-label={label}
                        >
                          {label}
                        </ButtonNext>
                      ))}
                    </Box>
                  ) : null}
                  {msg.workflowStepId === "show-health-brief" &&
                  !messages.slice(i + 1).some((m) => m.role === "user") ? (
                    <Box
                      className="sage-copilot-invoice-follow-up-actions"
                      display="flex"
                      flexWrap="wrap"
                      role="group"
                      aria-label="Daily business brief actions"
                    >
                      {DAILY_HEALTH_BRIEF_FOLLOW_UP_ACTIONS.map((label) => (
                        <ButtonNext
                          key={label}
                          variant="default"
                          variantType="secondary"
                          size="small"
                          onClick={() => onSend(label)}
                          aria-label={label}
                        >
                          {label}
                        </ButtonNext>
                      ))}
                    </Box>
                  ) : null}
                  {msg.workflowStepId === "advise-threshold" &&
                  !messages.slice(i + 1).some((m) => m.role === "user") ? (
                    <Box
                      className="sage-copilot-invoice-follow-up-actions"
                      display="flex"
                      flexWrap="wrap"
                      role="group"
                      aria-label="VAT registration threshold actions"
                    >
                      {VAT_REGISTRATION_THRESHOLD_FOLLOW_UP_ACTIONS.map((label) => (
                        <ButtonNext
                          key={label}
                          variant="default"
                          variantType="secondary"
                          size="small"
                          onClick={() => onSend(label)}
                          aria-label={label}
                        >
                          {label}
                        </ButtonNext>
                      ))}
                    </Box>
                  ) : null}
                  {msg.workflowStepId === "show-belmont-quote" &&
                  !messages.slice(i + 1).some((m) => m.role === "user") ? (
                    <Box
                      className="sage-copilot-invoice-follow-up-actions"
                      display="flex"
                      flexWrap="wrap"
                      role="group"
                      aria-label="Belmont quote actions"
                    >
                      {BELMONT_QUOTE_FOLLOW_UP_ACTIONS.map((label) => (
                        <ButtonNext
                          key={label}
                          variant="default"
                          variantType="secondary"
                          size="small"
                          onClick={() => onSend(label)}
                          aria-label={label}
                        >
                          {label}
                        </ButtonNext>
                      ))}
                    </Box>
                  ) : null}
                </Box>
              );
            }

            return (
              <Box
                key={i}
                display="flex"
                flexDirection="column"
                alignItems="flex-start"
                maxWidth="85%"
                gap="8px"
                className="sage-copilot-message--participant"
              >
                <MessageSpeakerLabel speaker={msg.speaker ?? COPILOT_SPEAKER} />
                <div
                  style={{
                    padding: "12px 16px",
                    width: "100%",
                    backgroundColor: messageBackgroundColor,
                    border: "1px solid rgba(0, 0, 0, 0.3)",
                    borderRadius: "16px",
                    overflowWrap: "break-word",
                    wordBreak: "break-word",
                  }}
                >
                  <Typography
                    variant="p"
                    marginBottom={msg.cardTitle || msg.workflowStepId === "email-invoice-draft" ? "12px" : 0}
                    className="sage-copilot-message__body"
                  >
                    {linkifyMessageContent(msg.content)}
                  </Typography>
                  {msg.workflowStepId === "email-invoice-draft" ? (
                    <CopilotEmailDraftCard messages={messages} onSend={onSend} />
                  ) : null}
                  {msg.cardTitle ? (
                  <div
                    style={{
                      padding: "16px",
                      paddingRight: variant === "v9" && isActivePreview ? "24px" : "16px",
                      backgroundColor: cardBackgroundColor,
                      borderRadius: "8px",
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      gap: "16px",
                      border: "1px solid #A3ADB5",
                      boxShadow: cardBoxShadow,
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="b"
                        display="block"
                        marginBottom="4px"
                        color={
                          variant === "v4" && isActivePreview
                            ? "var(--colorsActionMajor500)"
                            : undefined
                        }
                      >
                        {msg.cardTitle}
                      </Typography>
                      <Typography variant="small" color="var(--colorsUtilityYin065)">
                        {msg.cardTimestamp}
                      </Typography>
                    </div>
                    {variant === "v9" && isActivePreview ? (
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor: "var(--colorsActionMajor500)",
                          flexShrink: 0,
                        }}
                        aria-label="Canvas is open"
                      />
                    ) : (
                      msg.canvasTitle &&
                      !(
                        (typeof openCanvasIndex === "number" && openCanvasIndex === i) ||
                        (openCanvasIndex === "getting-started" &&
                          msg.canvasTitle === GETTING_STARTED_CANVAS_TITLE)
                      ) && (
                        <ButtonNext
                          ref={i === messages.length - 1 ? latestOpenBtnRef : undefined}
                          variant="default"
                          variantType="secondary"
                          size="small"
                          onClick={() => onOpenCanvas(i, msg.canvasTitle)}
                          aria-label={`Open canvas for ${msg.cardTitle}`}
                        >
                          Open
                        </ButtonNext>
                      )
                    )}
                  </div>
                  ) : null}
                </div>
                {msg.invoiceDocument &&
                msg.workflowStepId === "show-created-invoice" &&
                !messages.slice(i + 1).some((m) => m.role === "user") ? (
                  <Box
                    className="sage-copilot-invoice-follow-up-actions"
                    display="flex"
                    flexWrap="wrap"
                    role="group"
                    aria-label="Invoice follow-up actions"
                  >
                    {INVOICE_FOLLOW_UP_ACTIONS.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        onClick={() => {
                          if (label === EMAIL_INVOICE_FOLLOW_UP_LABEL) {
                            onSend(EMAIL_INVOICE_FOLLOW_UP_LABEL);
                            return;
                          }
                          if (label === APPLY_DISCOUNT_FOLLOW_UP_LABEL) {
                            onSend(APPLY_DISCOUNT_FOLLOW_UP_LABEL);
                          }
                        }}
                        aria-label={label}
                      >
                        {label}
                      </ButtonNext>
                    ))}
                  </Box>
                ) : null}
                {msg.workflowStepId === "flag-anderton-fuels-hold" &&
                !messages.slice(i + 1).some((m) => m.role === "user") ? (
                  <Box
                    className="sage-copilot-invoice-follow-up-actions"
                    display="flex"
                    flexWrap="wrap"
                    role="group"
                    aria-label="Supplier payment hold actions"
                  >
                    {PAYING_SUPPLIERS_FOLLOW_UP_ACTIONS.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        onClick={() => onSend(label)}
                        aria-label={label}
                      >
                        {label}
                      </ButtonNext>
                    ))}
                  </Box>
                ) : null}
                {msg.role === "assistant" &&
                msg.workflowStepId === "email-invoice-confirm" &&
                !messages.slice(i + 1).some((m) => m.role === "user") ? (
                  <Box
                    className="sage-copilot-invoice-follow-up-actions"
                    display="flex"
                    flexWrap="wrap"
                    role="group"
                    aria-label="Email recipient confirmation"
                  >
                    {EMAIL_INVOICE_CONFIRM_ACTIONS.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        onClick={() => onSend(USE_CANNY_CAKES_EMAIL_LABEL)}
                        aria-label={label}
                      >
                        {label}
                      </ButtonNext>
                    ))}
                  </Box>
                ) : null}
                {msg.role === "assistant" &&
                msg.workflowStepId === "apply-discount" &&
                !messages.slice(i + 1).some((m) => m.role === "user") ? (
                  <Box
                    className="sage-copilot-invoice-follow-up-actions"
                    display="flex"
                    flexWrap="wrap"
                    role="group"
                    aria-label="Invoice follow-up actions"
                  >
                    {POST_DISCOUNT_FOLLOW_UP_ACTIONS.map((label) => (
                      <ButtonNext
                        key={label}
                        variant="default"
                        variantType="secondary"
                        size="small"
                        onClick={() => onSend(EMAIL_INVOICE_FOLLOW_UP_LABEL)}
                        aria-label={label}
                      >
                        {label}
                      </ButtonNext>
                    ))}
                  </Box>
                ) : null}
              </Box>
            );
          })}

          {isWaitingForResponse && (
            <Box
              display="flex"
              alignItems="center"
              gap="8px"
              role="status"
              aria-live="polite"
              aria-label={LOADING_PHASE_LABELS[loadingPhase]}
            >
              <img
                src={sparkleIcon}
                alt=""
                className="sparkle-loading-icon"
                style={{ width: "40px", height: "40px", objectFit: "contain" }}
              />
              <Typography variant="p" margin={0}>
                {LOADING_PHASE_LABELS[loadingPhase]}
              </Typography>
            </Box>
          )}
        </div>
      </div>

      {messages.length === 0 && !isWaitingForResponse && !quickPickOpen && (
        <div className="sage-copilot-chat-footer">
          <div className="sage-copilot-chat-footer__disclaimer">
            <CopilotDisclaimer />
          </div>
        </div>
      )}

      {quickPickOpen && onQuickPickExchange ? (
        <div className="sage-copilot-chat-footer sage-copilot-chat-footer--quickPick">
          <CopilotQuickPickOverlay
            open={quickPickOpen}
            chatScenario={chatScenario}
            quickPickConfig={activeQuickPick}
            onExchange={onQuickPickExchange}
          />
          <Box className="sage-copilot-chat-footer__disclaimer">
            <CopilotDisclaimer />
          </Box>
        </div>
      ) : null}

      {!quickPickOpen && (messages.length > 0 || isWaitingForResponse) && (
        <div
          className={`sage-copilot-chat-footer${
            chatScrolled ? " sage-copilot-chat-footer--scrolled" : ""
          }`}
        >
          <Box display="flex" flexDirection="column" gap="var(--global-space-comp-s)" minWidth={0}>
            <CopilotChatComposer
              question={question}
              setQuestion={setQuestion}
              onSend={() => onSend()}
              isWaitingForResponse={isWaitingForResponse}
              isCanvasLoading={isCanvasLoading}
              textareaId={COPILOT_TEXTAREA_ID}
              ariaLabel="Message to Sage Copilot"
              composerPills={composerPills}
              onRemoveComposerPill={onRemoveComposerPill}
            />
            <Box className="sage-copilot-chat-footer__disclaimer">
              <CopilotDisclaimer />
            </Box>
          </Box>
        </div>
      )}
    </div>
  );
}

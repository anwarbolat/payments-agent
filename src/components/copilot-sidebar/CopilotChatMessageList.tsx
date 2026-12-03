import { Fragment, useCallback, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import Box from "carbon-react/lib/components/box";
import Portrait from "carbon-react/lib/components/portrait";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import { IconArrowBackUp, IconChevronDown, IconChevronRight, IconLink } from "@tabler/icons-react";
import { useLocation, useNavigate } from "react-router-dom";
import ShellIcon from "../product-shell/ShellIcon";
import { getAskBankTransactionFollowUpActions } from "../../data/bankTransactionAskCopilot";
import { GETTING_STARTED_CANVAS_TITLE, LOADING_NAVIGATE_LABEL, LOADING_PHASE_LABELS, COPILOT_TEXTAREA_ID, CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX, COPILOT_CANVAS_ENABLED, INVOICE_FOLLOW_UP_ACTIONS, POST_DISCOUNT_FOLLOW_UP_ACTIONS, EMAIL_INVOICE_CONFIRM_ACTIONS, EMAIL_INVOICE_FOLLOW_UP_LABEL, APPLY_DISCOUNT_FOLLOW_UP_LABEL, USE_CANNY_CAKES_EMAIL_LABEL, VAT_APPROVAL_FOLLOW_UP_ACTIONS, PAYING_SUPPLIERS_FOLLOW_UP_ACTIONS, SUBMIT_VAT_LABEL, VAT_REGISTRATION_THRESHOLD_FOLLOW_UP_ACTIONS, BELMONT_QUOTE_FOLLOW_UP_ACTIONS, BANK_REVIEW_FOLLOW_UP_ACTIONS, OUTSTANDING_VAT_ACTIONS_FOLLOW_UP_ACTIONS, PRIYA_REPLY_VAT_ACTION_FOLLOW_UP_ACTIONS, REVERSE_CHARGE_VAT_ACTION_FOLLOW_UP_ACTIONS, ACCOUNTANT_REPLY_REVERSE_CHARGE_FOLLOW_UP_ACTIONS, LOG_AS_NEW_INCOME_VAT_ACTION_LABEL, VAT_SCHEME_COMPARISON_FOLLOW_UP_ACTIONS, REVIEW_VAT_SCHEME_CHANGE_LABEL, KEEP_CURRENT_SCHEME_AND_FLAG_LABEL, CHASE_PERSONALISED_FOLLOW_UP_ACTIONS, ASK_PRIYA_AWAITING_FOLLOW_UP_ACTIONS, PRIYA_RECOMMEND_VAT_ACTION_FOLLOW_UP_ACTIONS, PROFIT_TREND_FOLLOW_UP_ACTIONS, PROFIT_TREND_CUSTOMERS_FOLLOW_UP_ACTIONS, type CopilotLoadingKind } from "./constants";
import { isViewingAsAccountant, PRODUCT_SHELL_USER } from "../../data/productShellNav";
import { useCopilotResponseLoaderStyle } from "../../hooks/useCopilotResponseLoaderStyle";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import CopilotWaitIndicator from "./CopilotWaitIndicator";
import { hasVatAskPriyaResponse } from "../../data/vatAskPriyaHandoff";
import { SUPPORT_HANDOFF_LOADING_LABEL } from "../../data/copilotSupportHandoff";
import {
  LIVE_SUPPORT_CALLBACK_CANCEL,
  LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST,
  LIVE_SUPPORT_CALLBACK_NO,
  LIVE_SUPPORT_CALLBACK_REQUEST,
  LIVE_SUPPORT_CALLBACK_YES,
  LIVE_SUPPORT_CHAT_EXPERT_REQUEST,
  LIVE_SUPPORT_START_CHAT_REQUEST,
} from "../../data/copilotLiveSupport";
import { CopilotChatComposer } from "./CopilotChatComposer";
import { CopilotStartWelcome } from "./CopilotStartScreen";
import type { AskSageStartScreen } from "../../context/AskSageCopilotContext";
import { CopilotDisclaimer } from "./CopilotDisclaimer";
import { CopilotEmailDraftCard } from "./CopilotEmailDraftCard";
import { CopilotCompanyProfileCard } from "./CopilotCompanyProfileCard";
import { CopilotBankConnectionStatusCard } from "./CopilotBankConnectionWaitingCard";
import { CopilotMessageSources } from "./CopilotMessageSources";
import { CopilotSuggestedBankCard } from "./CopilotSuggestedBankCard";
import { CopilotCustomerDraftCard } from "./CopilotCustomerDraftCard";
import { CopilotInvoiceDraftCard } from "./CopilotInvoiceDraftCard";
import { ProfitTrendResponse } from "./ProfitTrendResponse";
import PaymentReminderResponse from "./PaymentReminderResponse";
import OverdueChaseResponse from "./OverdueChaseResponse";
import { PAYMENT_REMINDER_SEND_PROMPT } from "../../data/paymentReminders";
import { CopilotMessageActions } from "./CopilotMessageActions";
import { CopilotHelpSource } from "./CopilotHelpSource";
import { hasPendingEmailDraft } from "./invoiceEmailDraft";
import { CopilotQuickPickOverlay } from "./CopilotQuickPickOverlay";
import { linkifyMessageContent } from "./linkifyMessageContent";
import {
  findChatMessageElement,
  scrollChatLogToBottomAfterLayout,
  scrollChatLogToMessageTopAfterLayout,
} from "./utils";
import { useStreamedReplies } from "./useStreamedReplies";
import { StreamingText } from "./StreamingText";
import type { CopilotChatScenario, CopilotComposerPill, CopilotMessage, CopilotMessageSpeaker, CopilotQuickPickConfig, CopilotSendOptions, OpenCanvasIndex } from "./types";
import { AGENT_HUB_FEED_ACCESS } from "../../data/agentHubData";
import {
  WELCOME_BANK_CONNECTION_ACTIONS,
  WELCOME_COMPANY_CONFIRMATION_ACTIONS,
  WELCOME_POST_BANK_ACTIONS,
  type SuggestedBusinessBankAccount,
} from "../../data/companiesHouseData";
import type { InvoiceTemplateLayoutId } from "../../data/invoiceTemplateThemes";
import { DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX } from "../../data/invoiceTemplateThemes";
import { InvoiceTemplateStyleControls } from "./InvoiceTemplateStyleControls";
import "./copilot-form-draft-pod.css";
import "./copilot-sidebar.css";

function NavigationLinkPod({
  navigationLink,
}: {
  navigationLink: NonNullable<CopilotMessage["navigationLink"]>;
}) {
  const { openPageFromCopilot } = useAskSageCopilot();

  return (
    <button
      type="button"
      className="sage-copilot-nav-link-pod"
      onClick={() => openPageFromCopilot(navigationLink.path)}
      aria-label={`Open ${navigationLink.title}`}
    >
      <span className="sage-copilot-nav-link-pod__leading">
        <ShellIcon icon={IconLink} size={18} />
        <Typography variant="b" display="block" className="sage-copilot-nav-link-pod__title">
          {navigationLink.title}
        </Typography>
      </span>
      <ShellIcon icon={IconChevronRight} size={18} />
    </button>
  );
}

function CopilotHelpSummary({
  summary,
  streaming = false,
}: {
  summary: NonNullable<CopilotMessage["helpSummary"]>;
  streaming?: boolean;
}) {
  if (!summary.title) return null;

  const getInstructionDestination = (instruction: string) => {
    let destination: CopilotMessage["navigationLink"];
    if (instruction === "Open Draft transactions") {
      destination = { title: "Draft transactions", path: "/bank/transactions" };
    } else if (instruction === 'Select "Manage account"') {
      destination = { title: "Manage account", path: "/settings/preferences" };
    } else if (instruction === 'Choose "Manage profile settings"') {
      destination = { title: "Manage profile settings", path: "/settings/preferences" };
    } else if (instruction === 'Click "Continue to sign in" to access your Sage account management area') {
      destination = { title: "Continue to sign in", path: "/settings/preferences" };
    } else if (instruction.includes("Manage payment details")) {
      destination = { title: "Manage payment details", path: "/settings/preferences" };
    } else if (instruction.includes("Edit account details")) {
      destination = { title: "Banking", path: "/bank/accounts" };
    }

    return destination;
  };
  const instructions = [
    ...summary.steps,
    ...(summary.sections ?? []).flatMap((section) => [
      ...(section.steps ?? []),
      ...(section.points ?? []),
    ]),
  ];
  const destinations = new Map<string, NonNullable<CopilotMessage["navigationLink"]>>();
  for (const instruction of instructions) {
    const destination = getInstructionDestination(instruction);
    if (destination && !destinations.has(destination.path)) {
      destinations.set(destination.path, destination);
    }
  }
  // Product deep links are limited to five distinct destinations per response.
  const deepLinks = [...destinations.values()].slice(0, 5);
  const renderInstruction = (instruction: string) => (
    <Typography variant="p" as="p" margin={0}>{instruction}</Typography>
  );

  return (
    <Box className="sage-copilot-help-summary" marginTop="12px">
      <Typography variant="strong" as="h3" margin={0}>
        <StreamingText text={summary.title} streaming={streaming} />
      </Typography>
      {summary.introduction ? (
        <Typography variant="p" margin={{ mt: 1, mb: 0 }}>
          <StreamingText text={summary.introduction} streaming={streaming} />
        </Typography>
      ) : null}
      {summary.steps.length > 0 ? (
        <>
          <Typography variant="strong" as="h4" margin={{ mt: 2, mb: 1 }}>
            What to do
          </Typography>
          <ul className="sage-copilot-help-summary__steps">
            {summary.steps.map((step, index) => (
              <li key={index}>
                {renderInstruction(step)}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {summary.note ? (
        <Box marginTop="12px">
          <Typography variant="strong" as="p" margin={0}>
            For this transaction:{" "}
          </Typography>
          <Typography variant="p" margin={0}>
            <StreamingText text={summary.note} streaming={streaming} />
          </Typography>
        </Box>
      ) : null}
      {summary.sections?.map((section) => (
        <Box key={section.title} marginTop="12px">
          <Typography variant="strong" as="h4" margin={{ mb: 1 }}>{section.title}</Typography>
          {section.steps ? <ol className="sage-copilot-help-summary__steps">{section.steps.map((step) => <li key={step}>{renderInstruction(step)}</li>)}</ol> : null}
          {section.points ? <ul className="sage-copilot-help-summary__steps">{section.points.map((point) => <li key={point}>{renderInstruction(point)}</li>)}</ul> : null}
        </Box>
      ))}
      {deepLinks.length > 0 ? (
        <div className="sage-copilot-help-summary__destinations" role="group" aria-label="Related pages">
          {deepLinks.map((destination) => (
            <NavigationLinkPod key={destination.path} navigationLink={destination} />
          ))}
        </div>
      ) : null}
    </Box>
  );
}

function CopilotMessageBody({ message }: { message: CopilotMessage }) {
  if (!message.content) return null;
  if (!message.streaming) {
    return <>{linkifyMessageContent(message.content)}</>;
  }
  return <StreamingText text={message.content} streaming />;
}

/** Copy / feedback actions + optional Help source chip on one row. */
function CopilotMessageFooter({
  message,
  onOpenHelpArticle,
  feedbackOnly = false,
}: {
  message: CopilotMessage;
  onOpenHelpArticle?: (url: string) => void;
  feedbackOnly?: boolean;
}) {
  return (
    <div className="sage-copilot-message-footer">
      <CopilotMessageActions message={message} feedbackOnly={feedbackOnly} />
      {message.helpSource ? (
        <CopilotHelpSource {...message.helpSource} onOpenArticle={onOpenHelpArticle} />
      ) : null}
      {message.helpSources?.length ? (
        <CopilotHelpSource
          {...message.helpSources[0]}
          sources={message.helpSources}
          onOpenArticle={onOpenHelpArticle}
        />
      ) : null}
    </div>
  );
}

function BankConnectionStatusForMessage({
  workflowStepId,
  account,
}: {
  workflowStepId: string | undefined;
  account: SuggestedBusinessBankAccount;
}) {
  if (workflowStepId === "onboarding-bank-waiting") {
    return (
      <CopilotBankConnectionStatusCard
        account={account}
        tone="waiting"
        title={`Waiting for ${account.institution} connection`}
        detail={`Complete the secure connection in the ${account.institution} window to continue.`}
      />
    );
  }

  if (workflowStepId === "onboarding-bank-connected") {
    return (
      <CopilotBankConnectionStatusCard
        account={account}
        tone="success"
        title="Bank connected"
        detail={`${account.accountName} is linked and ready for import.`}
      />
    );
  }

  if (workflowStepId === "onboarding-bank-importing") {
    return (
      <CopilotBankConnectionStatusCard
        account={account}
        tone="progress"
        title="Importing transactions"
        detail={`Pulling recent activity from ${account.institution}…`}
      />
    );
  }

  if (workflowStepId === "onboarding-bank-imported") {
    return (
      <CopilotBankConnectionStatusCard
        account={account}
        tone="progress"
        title="Importing today's transactions"
        detail="This keeps running as new activity comes through."
      />
    );
  }

  return null;
}

const BANK_STATUS_CARD_STEPS = new Set([
  "onboarding-bank-waiting",
  "onboarding-bank-connected",
  "onboarding-bank-importing",
  "onboarding-bank-imported",
]);

const COPILOT_SPEAKER: CopilotMessageSpeaker = (() => {
  const member = AGENT_HUB_FEED_ACCESS.find((person) => person.id === "copilot");
  return {
    id: "copilot",
    name: member?.name ?? "Sage Copilot",
    src: member?.src,
    role: member?.role ?? "AI Assistant",
  };
})();

const ROSE_SPEAKER: CopilotMessageSpeaker = {
  id: "rose",
  name: PRODUCT_SHELL_USER.name,
  src: PRODUCT_SHELL_USER.avatarSrc,
  initials: PRODUCT_SHELL_USER.initials,
  role: "Business owner",
};

function isPriyaSpeakerMessage(msg: CopilotMessage) {
  return msg.speaker?.id === "priya";
}

function isOutgoingChatMessage(
  msg: CopilotMessage,
  viewingAsAccountant: boolean,
  isMultiPersonThread: boolean,
) {
  // Participant avatars (Rose ↔ Priya ↔ Copilot) only apply in multi-person threads such as VAT.
  // In single-party Copilot chats (e.g. bank transactions), user turns always align right.
  if (!isMultiPersonThread) {
    return msg.role === "user" || msg.role === "participant";
  }
  return viewingAsAccountant ? isPriyaSpeakerMessage(msg) : msg.role === "user";
}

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

function SupportHandoffTimestamp({ timestamp }: { timestamp: string }) {
  return (
    <div className="sage-copilot-support-handoff-timestamp" role="status">
      <span aria-hidden="true" />
      <Typography variant="p" as="p" margin={0}>
        {timestamp}
      </Typography>
      <span aria-hidden="true" />
    </div>
  );
}

function CanvasPreviewCard({
  msg,
  messageIndex,
  isCanvasOpen,
  latestOpenBtnRef,
  isLastMessage,
  onOpenCanvas,
}: {
  msg: CopilotMessage;
  messageIndex: number;
  isCanvasOpen: boolean;
  latestOpenBtnRef: RefObject<HTMLButtonElement | HTMLAnchorElement>;
  isLastMessage: boolean;
  onOpenCanvas?: (messageIndex: number, canvasTitle?: string) => void;
}) {
  if (msg.invoiceDraft) {
    return <CopilotInvoiceDraftCard draft={msg.invoiceDraft} />;
  }

  if (msg.customerDraft) {
    return <CopilotCustomerDraftCard draft={msg.customerDraft} />;
  }

  if (msg.navigationLink) {
    return <NavigationLinkPod navigationLink={msg.navigationLink} />;
  }

  if (!msg.cardTitle) {
    return null;
  }

  // Daily briefing uses the same link-pod pattern as navigation links in chat.
  const canOpenBriefing =
    Boolean(msg.businessHealth) &&
    Boolean(msg.canvasTitle) &&
    !isCanvasOpen &&
    Boolean(onOpenCanvas);
  if (msg.businessHealth) {
    return (
      <button
        type="button"
        className="sage-copilot-nav-link-pod"
        onClick={() => onOpenCanvas?.(messageIndex, msg.canvasTitle)}
        aria-label={`Open ${msg.cardTitle}`}
        disabled={!canOpenBriefing}
      >
        <span className="sage-copilot-nav-link-pod__leading">
          <ShellIcon icon={IconLink} size={18} />
          <Typography variant="b" display="block" className="sage-copilot-nav-link-pod__title">
            {msg.cardTitle}
          </Typography>
        </span>
        <ShellIcon icon={IconChevronRight} size={18} />
      </button>
    );
  }

  return (
    <div className="sage-copilot-canvas-preview">
      <div className="sage-copilot-canvas-preview__copy">
        <Typography variant="b" display="block" marginBottom="4px">
          {msg.cardTitle}
        </Typography>
        <Typography variant="small" color="var(--colorsUtilityYin065)">
          {msg.cardTimestamp}
        </Typography>
      </div>
      {msg.canvasTitle && !isCanvasOpen && onOpenCanvas && COPILOT_CANVAS_ENABLED ? (
        <ButtonNext
          ref={isLastMessage ? latestOpenBtnRef : undefined}
          variant="default"
          variantType="secondary"
          size="small"
          onClick={() => onOpenCanvas(messageIndex, msg.canvasTitle)}
          aria-label={`Open canvas for ${msg.cardTitle}`}
        >
          Open
        </ButtonNext>
      ) : null}
    </div>
  );
}

function hasSubmittedVatInThread(messages: CopilotMessage[]): boolean {
  return messages.some(
    (message) => message.role === "assistant" && message.workflowStepId === "submit-vat",
  );
}

function hasApprovedVatReturnInThread(messages: CopilotMessage[]): boolean {
  return messages.some(
    (message) => message.workflowStepId === "vat-return-client-approved",
  );
}

function AwaitingAccountantTile() {
  return (
    <div className="sage-copilot-canvas-preview sage-copilot-awaiting-accountant" role="status">
      <div className="sage-copilot-canvas-preview__copy">
        <Typography variant="b" display="block" marginBottom="4px">
          Awaiting Priya&apos;s response
        </Typography>
        <Typography variant="small" color="var(--colorsUtilityYin065)">
          Copilot will inform you when your accountant responds.
        </Typography>
      </div>
    </div>
  );
}

function MessageSupportingCard({
  msg,
  messageIndex,
  isCanvasOpen,
  latestOpenBtnRef,
  isLastMessage,
  onOpenCanvas,
  viewingAsAccountant,
  priyaHasReplied,
}: {
  msg: CopilotMessage;
  messageIndex: number;
  isCanvasOpen: boolean;
  latestOpenBtnRef: RefObject<HTMLButtonElement | HTMLAnchorElement>;
  isLastMessage: boolean;
  onOpenCanvas?: (messageIndex: number, canvasTitle?: string) => void;
  viewingAsAccountant: boolean;
  priyaHasReplied: boolean;
}) {
  if (msg.workflowStepId === "unassigned-payment-ask-priya") {
    if (viewingAsAccountant || priyaHasReplied) {
      return null;
    }
    return <AwaitingAccountantTile />;
  }

  if (msg.workflowStepId === "unassigned-payment-priya-reply" && priyaHasReplied) {
    return null;
  }

  return (
    <CanvasPreviewCard
      msg={msg}
      messageIndex={messageIndex}
      isCanvasOpen={isCanvasOpen}
      latestOpenBtnRef={latestOpenBtnRef}
      isLastMessage={isLastMessage}
      onOpenCanvas={onOpenCanvas}
    />
  );
}

function MessageFollowUpActions({
  msg,
  messages,
  messageIndex,
  onSend,
  selectedVatTreatment,
  invoiceTemplateLayout,
  invoiceTemplateAccentHex,
  onInvoiceTemplateLayoutChange,
  onInvoiceTemplateAccentHexChange,
  isWaitingForResponse,
  viewingAsAccountant,
}: {
  msg: CopilotMessage;
  messages: CopilotMessage[];
  messageIndex: number;
  onSend: (messageOverride?: string, sendOptions?: CopilotSendOptions) => void;
  selectedVatTreatment: string;
  invoiceTemplateLayout: InvoiceTemplateLayoutId;
  invoiceTemplateAccentHex: string;
  onInvoiceTemplateLayoutChange?: (layout: InvoiceTemplateLayoutId) => void;
  onInvoiceTemplateAccentHexChange?: (hex: string) => void;
  isWaitingForResponse: boolean;
  viewingAsAccountant: boolean;
}) {
  if (msg.streaming || isWaitingForResponse || messageIndex !== messages.length - 1) {
    return null;
  }

  if (msg.workflowStepId === "live-support-offer") {
    return (
      <Box
        className="sage-copilot-live-support-actions"
        role="group"
        aria-label="Live support options"
      >
        <ButtonNext
          variantType="secondary"
          fullWidth
          onClick={() => onSend(LIVE_SUPPORT_START_CHAT_REQUEST)}
        >
          Start a live chat
        </ButtonNext>
        <ButtonNext
          variantType="secondary"
          fullWidth
          onClick={() => onSend(LIVE_SUPPORT_CALLBACK_REQUEST)}
        >
          Request a call back
        </ButtonNext>
      </Box>
    );
  }

  if (msg.workflowStepId === "live-support-callback-offer") {
    return (
      <Box
        className="sage-copilot-live-support-actions"
        role="group"
        aria-label="Callback request options"
      >
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_YES)}>
          Yes
        </ButtonNext>
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_NO)}>
          No
        </ButtonNext>
      </Box>
    );
  }

  if (msg.workflowStepId === "live-support-callback-details") {
    return (
      <Box
        className="sage-copilot-live-support-actions"
        role="group"
        aria-label="Callback details confirmation"
      >
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_YES)}>
          Yes
        </ButtonNext>
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_NO)}>
          No
        </ButtonNext>
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_CANCEL)}>
          Cancel callback
        </ButtonNext>
      </Box>
    );
  }

  if (msg.workflowStepId === "live-support-call-help") {
    return (
      <Box className="sage-copilot-live-support-actions" role="group" aria-label="Expert support options">
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CHAT_EXPERT_REQUEST)}>
          Chat to an expert
        </ButtonNext>
        <ButtonNext variantType="secondary" fullWidth onClick={() => onSend(LIVE_SUPPORT_CALLBACK_INSTEAD_REQUEST)}>
          Request a callback instead
        </ButtonNext>
      </Box>
    );
  }

  if (
    msg.workflowStepId === "onboarding-invoice-template" &&
    onInvoiceTemplateLayoutChange &&
    onInvoiceTemplateAccentHexChange
  ) {
    return (
      <InvoiceTemplateStyleControls
        mode="themes"
        selectedLayout={invoiceTemplateLayout}
        accentHex={invoiceTemplateAccentHex}
        onLayoutChange={onInvoiceTemplateLayoutChange}
        onAccentHexChange={onInvoiceTemplateAccentHexChange}
        onSend={onSend}
      />
    );
  }

  if (
    msg.workflowStepId === "onboarding-invoice-colour-pick" &&
    onInvoiceTemplateLayoutChange &&
    onInvoiceTemplateAccentHexChange
  ) {
    return (
      <InvoiceTemplateStyleControls
        mode="palette"
        selectedLayout={invoiceTemplateLayout}
        accentHex={invoiceTemplateAccentHex}
        onLayoutChange={onInvoiceTemplateLayoutChange}
        onAccentHexChange={onInvoiceTemplateAccentHexChange}
        onSend={onSend}
      />
    );
  }

  if (msg.workflowStepId === "onboarding-bank-cancelled") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Retry business bank connection"
      >
        {WELCOME_BANK_CONNECTION_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.workflowStepId === "onboarding-bank-imported") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Continue after connecting bank"
      >
        {WELCOME_POST_BANK_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.workflowStepId === "confirm-onboarding-company") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Confirm Companies House business"
      >
        {WELCOME_COMPANY_CONFIRMATION_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.workflowStepId === "confirm-onboarding-bank") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Connect suggested business bank account"
      >
        {WELCOME_BANK_CONNECTION_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  const bankReviewActions = msg.workflowStepId === "ask-bank-transaction"
    ? getAskBankTransactionFollowUpActions(
        msg.bankReview?.focus?.transaction,
        msg.bankReview?.usesLedgerAccounts ?? viewingAsAccountant,
      )
    : msg.workflowStepId
      ? BANK_REVIEW_FOLLOW_UP_ACTIONS[msg.workflowStepId]
      : undefined;

  if (bankReviewActions) {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Bank transaction review actions"
      >
        {bankReviewActions.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  const unassignedVatActions =
    msg.workflowStepId === "show-outstanding-vat-actions"
      ? OUTSTANDING_VAT_ACTIONS_FOLLOW_UP_ACTIONS
      : msg.workflowStepId === "unassigned-payment-ask-priya"
        ? viewingAsAccountant
          ? PRIYA_RECOMMEND_VAT_ACTION_FOLLOW_UP_ACTIONS
          : ASK_PRIYA_AWAITING_FOLLOW_UP_ACTIONS
        : msg.workflowStepId === "unassigned-payment-priya-reply"
          ? PRIYA_REPLY_VAT_ACTION_FOLLOW_UP_ACTIONS
          : null;

  if (unassignedVatActions) {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Outstanding VAT action choices"
      >
        {unassignedVatActions.map((label) => {
          const isLogIncome = label === LOG_AS_NEW_INCOME_VAT_ACTION_LABEL;
          const disabled = isLogIncome && !selectedVatTreatment;
          return (
            <ButtonNext
              key={label}
              variant="default"
              variantType="secondary"
              size="small"
              className="sage-copilot-follow-up-action"
              disabled={disabled}
              onClick={() =>
                onSend(
                  isLogIncome && selectedVatTreatment
                    ? `${label}: ${selectedVatTreatment}`
                    : label,
                )
              }
              aria-label={
                disabled
                  ? `${label}; select a VAT treatment on the canvas first`
                  : label
              }
            >
              {label}
            </ButtonNext>
          );
        })}
      </Box>
    );
  }

  const reverseChargeActions =
    msg.workflowStepId === "unassigned-payment-log-income" ||
    msg.workflowStepId === "unassigned-payment-not-business-related"
      ? REVERSE_CHARGE_VAT_ACTION_FOLLOW_UP_ACTIONS
      : msg.workflowStepId === "reverse-charge-ask-accountant"
        ? ACCOUNTANT_REPLY_REVERSE_CHARGE_FOLLOW_UP_ACTIONS
        : null;

  if (reverseChargeActions) {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Reverse-charge VAT actions"
      >
        {reverseChargeActions.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  const vatSchemeActions =
    msg.workflowStepId === "show-vat-scheme-comparison"
      ? VAT_SCHEME_COMPARISON_FOLLOW_UP_ACTIONS
      : msg.workflowStepId === "vat-scheme-accept-recommendation"
        ? [REVIEW_VAT_SCHEME_CHANGE_LABEL]
        : msg.workflowStepId === "vat-scheme-ask-accountant"
          ? [KEEP_CURRENT_SCHEME_AND_FLAG_LABEL]
          : null;

  if (vatSchemeActions) {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="VAT scheme recommendation actions"
      >
        {vatSchemeActions.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (
    msg.workflowId === "review-vat-return" &&
    msg.workflowStepId === "show-vat-return" &&
    !hasApprovedVatReturnInThread(messages)
  ) {
    return (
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
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  // VAT return canvas card — Submit VAT sits under the preview pod in chat
  if (
    msg.workflowStepId === "review-vat-return" ||
    msg.workflowStepId === "show-vat-return"
  ) {
    if (msg.workflowId === "review-vat-return" && msg.workflowStepId === "show-vat-return") {
      return null;
    }
    const actions: string[] = [];
    if (!hasSubmittedVatInThread(messages)) {
      actions.push(SUBMIT_VAT_LABEL);
    }
    if (actions.length === 0) {
      return null;
    }

    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="VAT return actions"
      >
        {actions.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.workflowStepId === "advise-threshold") {
    return (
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
    );
  }

  if (msg.workflowStepId === "show-belmont-quote") {
    return (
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
    );
  }

  if (msg.workflowStepId === "show-profit-trend") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Profit trend follow-up"
      >
        {PROFIT_TREND_FOLLOW_UP_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.workflowStepId === "explain-profit-increase") {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Profit trend next suggestions"
      >
        {PROFIT_TREND_CUSTOMERS_FOLLOW_UP_ACTIONS.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            // PROTOTYPE: visual suggestion only — no hardcoded reply behind this chip
            onClick={() => undefined}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  const personalisedChaseActions = msg.workflowStepId
    ? CHASE_PERSONALISED_FOLLOW_UP_ACTIONS[msg.workflowStepId]
    : undefined;

  if (personalisedChaseActions?.length) {
    return (
      <Box
        className="sage-copilot-invoice-follow-up-actions"
        display="flex"
        flexWrap="wrap"
        role="group"
        aria-label="Next overdue invoice reminder"
      >
        {personalisedChaseActions.map((label) => (
          <ButtonNext
            key={label}
            variant="default"
            variantType="secondary"
            size="small"
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.invoiceDocument && msg.workflowStepId === "show-created-invoice") {
    return (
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
            className="sage-copilot-follow-up-action"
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
    );
  }

  if (msg.workflowStepId === "flag-anderton-fuels-hold") {
    return (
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
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(label)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.role === "assistant" && msg.workflowStepId === "email-invoice-confirm") {
    return (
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
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(USE_CANNY_CAKES_EMAIL_LABEL)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  if (msg.role === "assistant" && msg.workflowStepId === "apply-discount") {
    return (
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
            className="sage-copilot-follow-up-action"
            onClick={() => onSend(EMAIL_INVOICE_FOLLOW_UP_LABEL)}
            aria-label={label}
          >
            {label}
          </ButtonNext>
        ))}
      </Box>
    );
  }

  return null;
}

type CopilotChatMessageListProps = {
  messages: CopilotMessage[];
  openCanvasIndex: OpenCanvasIndex;
  isWaitingForResponse: boolean;
  loadingPhase: number;
  /** reply = three-phase wait · navigate = single “Taking you there…” */
  loadingKind?: CopilotLoadingKind;
  /** Bumped to reveal the transient Customer Support handover status. */
  supportHandoffScrollRequest?: number;
  isMobile: boolean;
  canvasOpen: boolean;
  isFullScreen: boolean;
  chatScrolled: boolean;
  question: string;
  setQuestion: (value: string) => void;
  isCanvasLoading: boolean;
  latestOpenBtnRef: RefObject<HTMLButtonElement | HTMLAnchorElement>;
  chatScrollRef: RefObject<HTMLDivElement>;
  onSend: (messageOverride?: string, sendOptions?: CopilotSendOptions) => void;
  onChatScroll: () => void;
  onOpenCanvas?: (messageIndex: number, canvasTitle?: string) => void;
  chatScenario?: CopilotChatScenario | null;
  quickPickOpen?: boolean;
  activeQuickPick?: CopilotQuickPickConfig | null;
  isComposerInert?: boolean;
  onQuickPickExchange?: (userBlock: string, assistantReply: string) => void;
  onPaymentReminderAction?: (userReply: string, assistantReply: string, focusReply?: boolean) => void;
  composerPills?: CopilotComposerPill[];
  onRemoveComposerPill?: (pillId: string) => void;
  composerPillsPlacement?: "drawer" | "inline" | "cards";
  /** Keep the context-cards composer shell height after the reference is sent. */
  preserveContextCardHeight?: boolean;
  onFileSelect?: (file: File) => void;
  /** Increment to focus the composer field after adding context. */
  focusAtEndRequest?: number;
  /** Optional shared composer rendered in the chat footer instead of the default composer. */
  footerComposer?: ReactNode;
  /** Page-aware ask-field copy (falls back to “Work with Copilot”). */
  composerPlaceholder?: string;
  /** Chat column width when canvas is open — driven by the canvas resize handle */
  chatColumnWidthPx?: number;
  selectedVatTreatment?: string;
  invoiceTemplateLayout?: InvoiceTemplateLayoutId;
  invoiceTemplateAccentHex?: string;
  onInvoiceTemplateLayoutChange?: (layout: InvoiceTemplateLayoutId) => void;
  onInvoiceTemplateAccentHexChange?: (hex: string) => void;
  /** PROTOTYPE: undo the latest user turn so designers can revisit prior options. */
  onUndoLastUserTurn?: () => void;
  onOpenHelpArticle?: (url: string) => void;
  /** Controls whether the fresh panel shows all Copilot or help-only suggestions. */
  startScreen?: AskSageStartScreen;
};

export function CopilotChatMessageList({
  messages: sourceMessages,
  openCanvasIndex,
  isWaitingForResponse,
  loadingPhase,
  loadingKind = "reply",
  supportHandoffScrollRequest = 0,
  isMobile,
  canvasOpen,
  isFullScreen,
  chatScrolled,
  question,
  setQuestion,
  isCanvasLoading,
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
  onPaymentReminderAction,
  composerPills = [],
  onRemoveComposerPill,
  composerPillsPlacement = "drawer",
  preserveContextCardHeight = false,
  onFileSelect,
  focusAtEndRequest = 0,
  footerComposer,
  composerPlaceholder = "Work with Copilot",
  chatColumnWidthPx = CHAT_COLUMN_WIDTH_CANVAS_OPEN_PX,
  selectedVatTreatment = "",
  invoiceTemplateLayout = "cream",
  invoiceTemplateAccentHex = DEFAULT_INVOICE_TEMPLATE_ACCENT_HEX,
  onInvoiceTemplateLayoutChange,
  onInvoiceTemplateAccentHexChange,
  onUndoLastUserTurn,
  onOpenHelpArticle,
  startScreen = "copilot",
}: CopilotChatMessageListProps) {
  const messages = useStreamedReplies(sourceMessages, chatScenario?.id);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);
  const [loaderStyle] = useCopilotResponseLoaderStyle("dots");
  const isStreaming = messages.some((message) => message.streaming);
  const lastScrollAnchorKeyRef = useRef<string | null>(null);
  const footerRegionRef = useRef<HTMLDivElement>(null);
  const keepChatVisibleForEmailDraft = hasPendingEmailDraft(messages);
  const lastUserMessageIndex = useMemo(() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "user") {
        return index;
      }
    }
    return -1;
  }, [messages]);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { mode, audience } = useNavigationPreferences();
  const { vatAskPriyaStatus } = useAskSageCopilot();
  const viewingAsAccountant = isViewingAsAccountant({ mode, audience, pathname });

  const priyaHasReplied = messages.some(
    (message) =>
      isPriyaSpeakerMessage(message) ||
      message.workflowStepId === "unassigned-payment-priya-reply",
  );

  const isMultiPersonThread = messages.some(
    (m) =>
      m.role === "participant" ||
      (m.speaker != null && m.speaker.id !== "copilot"),
  );
  const hasSupportHandoff = messages.some((message) => message.supportHandoffTimestamp);

  const updateJumpToLatestVisibility = useCallback(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    const hasContentBelow =
      container.scrollHeight - container.scrollTop - container.clientHeight > 16;
    setShowJumpToLatest(hasContentBelow);
  }, [chatScrollRef]);

  // Reserve space under the latest turn so the newest prompt can always scroll
  // to the top of the log, even before (or while) the reply streams in below it.
  // The spacer shrinks as the reply grows, so the prompt stays put.
  const turnSpacerRef = useRef<HTMLDivElement>(null);
  // True while the newest prompt should stay pinned to the top. Content swaps
  // during streaming can briefly shorten the log, which makes the browser clamp
  // the scroll and reveal earlier messages — pinning re-aligns after each change.
  // Cleared as soon as the user scrolls themselves.
  const pinnedToLatestPromptRef = useRef(false);
  const updateTurnSpacer = useCallback(() => {
    const container = chatScrollRef.current;
    const spacer = turnSpacerRef.current;
    if (!container || !spacer) return;
    const outgoingMessages = container.querySelectorAll<HTMLElement>(
      ".sage-copilot-message--outgoing",
    );
    const anchor =
      findChatMessageElement(container, lastUserMessageIndex) ??
      (lastUserMessageIndex >= 0 ? outgoingMessages[outgoingMessages.length - 1] : null);
    if (!anchor) {
      spacer.style.setProperty("--sage-copilot-turn-spacer-height", "0px");
      return;
    }
    const styles = window.getComputedStyle(container);
    const paddingTop = parseFloat(styles.paddingTop);
    const visibleHeight =
      container.clientHeight - paddingTop - parseFloat(styles.paddingBottom);
    const turnHeight = spacer.getBoundingClientRect().top - anchor.getBoundingClientRect().top;
    const spacerHeight = Math.max(0, Math.floor(visibleHeight - turnHeight));
    spacer.style.setProperty("--sage-copilot-turn-spacer-height", `${spacerHeight}px`);

    if (pinnedToLatestPromptRef.current) {
      const anchorOffset =
        anchor.getBoundingClientRect().top - container.getBoundingClientRect().top;
      const drift = anchorOffset - paddingTop;
      if (Math.abs(drift) > 1) {
        container.scrollTop += drift;
      }
    }
  }, [chatScrollRef, lastUserMessageIndex]);

  // Any user-driven scroll releases the pin so reading back up isn't fought.
  useLayoutEffect(() => {
    const container = chatScrollRef.current;
    if (!container) return;
    const releasePin = () => {
      pinnedToLatestPromptRef.current = false;
    };
    const releasePinOnScrollKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
        releasePin();
      }
    };
    container.addEventListener("wheel", releasePin, { passive: true });
    container.addEventListener("touchmove", releasePin, { passive: true });
    container.addEventListener("pointerdown", releasePin);
    container.addEventListener("keydown", releasePinOnScrollKey);
    return () => {
      container.removeEventListener("wheel", releasePin);
      container.removeEventListener("touchmove", releasePin);
      container.removeEventListener("pointerdown", releasePin);
      container.removeEventListener("keydown", releasePinOnScrollKey);
    };
  }, [chatScrollRef]);

  useLayoutEffect(() => {
    updateTurnSpacer();
  }, [messages, isWaitingForResponse, updateTurnSpacer]);

  // Keep the chat log’s bottom inset matched to the overlaid composer so text
  // can scroll under the input without leaving a hard gap above it.
  useLayoutEffect(() => {
    const container = chatScrollRef.current;
    const footerRegion = footerRegionRef.current;
    if (!container) return;
    if (!footerRegion) {
      container.style.removeProperty("--sage-copilot-composer-overlap");
      return;
    }
    const syncOverlap = () => {
      const overlap = Math.ceil(footerRegion.getBoundingClientRect().height);
      container.style.setProperty("--sage-copilot-composer-overlap", `${overlap}px`);
      updateTurnSpacer();
    };
    syncOverlap();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(syncOverlap);
    observer.observe(footerRegion);
    return () => {
      observer.disconnect();
      container.style.removeProperty("--sage-copilot-composer-overlap");
    };
  }, [chatScrollRef, messages.length, isWaitingForResponse, quickPickOpen, updateTurnSpacer]);

  useLayoutEffect(() => {
    const container = chatScrollRef.current;
    const inner = container?.firstElementChild;
    if (!container || !inner || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => updateTurnSpacer());
    observer.observe(container);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [chatScrollRef, updateTurnSpacer]);

  // Anchor each new user prompt at the top of the viewport with a 16px inset.
  useLayoutEffect(() => {
    if (messages.length === 0) {
      return;
    }
    const latestMessageIsUser = messages[messages.length - 1]?.role === "user";
    const scrollAnchorKey = `${chatScenario?.id ?? "default"}:${lastUserMessageIndex}`;
    if (!latestMessageIsUser && lastScrollAnchorKeyRef.current === scrollAnchorKey) {
      return;
    }
    lastScrollAnchorKeyRef.current = scrollAnchorKey;
    pinnedToLatestPromptRef.current = true;
    scrollChatLogToMessageTopAfterLayout(() => chatScrollRef.current, lastUserMessageIndex, 16);
  }, [messages.length, chatScenario?.id, chatScrollRef, lastUserMessageIndex]);

  useLayoutEffect(() => {
    if (supportHandoffScrollRequest === 0) return;
    pinnedToLatestPromptRef.current = false;
    // The article overlay and support loader enter the panel in the same render.
    // Repeat after layout settles so the loader is visible without manual scrolling.
    scrollChatLogToBottomAfterLayout(() => chatScrollRef.current);
    updateJumpToLatestVisibility();
  }, [chatScrollRef, supportHandoffScrollRequest, updateJumpToLatestVisibility]);

  useLayoutEffect(() => {
    const frame = window.requestAnimationFrame(updateJumpToLatestVisibility);
    return () => window.cancelAnimationFrame(frame);
  }, [messages, isStreaming, updateJumpToLatestVisibility]);

  const handleChatScroll = useCallback(() => {
    onChatScroll();
    updateJumpToLatestVisibility();
  }, [onChatScroll, updateJumpToLatestVisibility]);

  const jumpToLatestResponse = () => {
    const container = chatScrollRef.current;
    if (!container) return;
    pinnedToLatestPromptRef.current = false;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    window.setTimeout(updateJumpToLatestVisibility, 250);
  };

  if (((canvasOpen && isMobile) || isFullScreen) && !keepChatVisibleForEmailDraft) {
    return null;
  }

  return (
    <div
      className={`sage-copilot-chat-column${canvasOpen && !isMobile ? " sage-copilot-chat-column--canvas-open" : ""}`}
      style={
        canvasOpen && !isMobile
          ? ({ "--sage-copilot-chat-column-width": `${chatColumnWidthPx}px` } as CSSProperties)
          : undefined
      }
    >
      <div
        ref={chatScrollRef}
        className={
          quickPickOpen
            ? `sage-copilot-chat-log sage-copilot-chat-log--aboveQuickPick${lastUserMessageIndex >= 0 ? " sage-copilot-chat-log--anchored" : ""}`
            : `sage-copilot-chat-log${lastUserMessageIndex >= 0 ? " sage-copilot-chat-log--anchored" : ""}`
        }
        data-mobile={isMobile ? "true" : "false"}
        onScroll={handleChatScroll}
        role="log"
        aria-live="polite"
        aria-busy={isStreaming}
        aria-label="Chat messages"
      >
        <div className={`sage-copilot-chat-log__inner${lastUserMessageIndex >= 0 ? " sage-copilot-chat-log__inner--anchored" : ""}`}>
          {messages.length === 0 && !isWaitingForResponse ? (
            <CopilotStartWelcome onSend={(prompt) => onSend(prompt)} startScreen={startScreen} />
          ) : null}
          {messages.map((msg, i) => {
            const isCanvasOpen =
              (typeof openCanvasIndex === "number" && openCanvasIndex === i) ||
              (openCanvasIndex === "getting-started" &&
                msg.canvasTitle === GETTING_STARTED_CANVAS_TITLE);

            if (isOutgoingChatMessage(msg, viewingAsAccountant, isMultiPersonThread)) {
              const isLastUserMessage = msg.role === "user" && i === lastUserMessageIndex;
              return (
                <Box
                  key={i}
                  data-element={`copilot-message-${i}`}
                  display="flex"
                  flexDirection="column"
                  alignItems="flex-end"
                  gap="8px"
                  className="sage-copilot-message--outgoing"
                >
                  <div
                    className={`sage-copilot-message--user-wrap${
                      isLastUserMessage && onUndoLastUserTurn
                        ? " sage-copilot-message--user-wrap--undoable"
                        : ""
                    }${
                      msg.referenceAttachments?.length
                        ? " sage-copilot-message--user-wrap--with-reference"
                        : ""
                    }`}
                  >
                    {msg.referenceAttachments?.length ? (
                      <div
                        className="sage-copilot-message-references"
                        role="list"
                        aria-label="Referenced items"
                      >
                        {msg.referenceAttachments.map((reference) => (
                          <button
                            key={`${reference.label}-${reference.subtitle ?? ""}`}
                            type="button"
                            className="sage-copilot-message-reference"
                            role="listitem"
                            aria-label={`Referenced ${reference.label}`}
                            onClick={() => {
                              if (reference.path) navigate(reference.path);
                            }}
                          >
                            <span className="sage-copilot-message-reference__label">
                              {reference.label}
                            </span>
                            <span className="sage-copilot-message-reference__subtitle">
                              {reference.subtitle ?? "Transaction"}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {isLastUserMessage &&
                    onUndoLastUserTurn &&
                    !msg.referenceAttachments?.length ? (
                      <button
                        type="button"
                        className="sage-copilot-message__undo-btn"
                        aria-label="Undo last message"
                        onClick={onUndoLastUserTurn}
                      >
                        <ShellIcon icon={IconArrowBackUp} size={18} />
                      </button>
                    ) : null}
                    {msg.content || (msg.attachmentNames && msg.attachmentNames.length > 0) ? (
                      <div className="sage-copilot-message--user">
                        {msg.content ? (
                          <Typography variant="p" margin={0} className="sage-copilot-message__body">
                            {linkifyMessageContent(msg.content)}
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
                                <Typography
                                  variant="small"
                                  color="var(--colorsUtilityYin065)"
                                  margin={0}
                                >
                                  {name}
                                </Typography>
                              </Box>
                            ))}
                          </Box>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <MessageFollowUpActions
                    msg={msg}
                    messages={messages}
                    messageIndex={i}
                    onSend={onSend}
                    selectedVatTreatment={selectedVatTreatment}
                    invoiceTemplateLayout={invoiceTemplateLayout}
                    invoiceTemplateAccentHex={invoiceTemplateAccentHex}
                    onInvoiceTemplateLayoutChange={onInvoiceTemplateLayoutChange}
                    onInvoiceTemplateAccentHexChange={onInvoiceTemplateAccentHexChange}
                    isWaitingForResponse={isWaitingForResponse}
                    viewingAsAccountant={viewingAsAccountant}
                  />
                </Box>
              );
            }

            if (msg.role === "user" && isMultiPersonThread && viewingAsAccountant) {
              return (
                <Box
                  key={i}
                  data-element={`copilot-message-${i}`}
                  display="flex"
                  flexDirection="column"
                  alignItems="flex-start"
                  gap="8px"
                  className={`sage-copilot-message--participant${
                    msg.workflowStepId === "live-support-offer"
                      ? " sage-copilot-message--live-support-offer"
                      : ""
                  }`}
                >
                  <MessageSpeakerLabel speaker={ROSE_SPEAKER} />
                  <div className="sage-copilot-message--assistant-bubble">
                    {msg.content ? (
                      <Typography variant="p" margin={0} className="sage-copilot-message__body">
                        {msg.content}
                      </Typography>
                    ) : null}
                  </div>
                </Box>
              );
            }

            if (msg.role === "participant") {
              return (
                <Box
                  key={i}
                  data-element={`copilot-message-${i}`}
                  display="flex"
                  flexDirection="column"
                  alignItems="flex-end"
                  gap="8px"
                  className="sage-copilot-message--outgoing"
                >
                  <div className="sage-copilot-message--user">
                    {msg.content ? (
                      <Typography variant="p" margin={0} className="sage-copilot-message__body">
                        <CopilotMessageBody message={msg} />
                      </Typography>
                    ) : null}
                  </div>
                </Box>
              );
            }

            if (msg.role === "assistant" && (msg.paymentReminderReview || msg.paymentReminderResult)) {
              return (
                <div key={i} data-element={`copilot-message-${i}`} className="sage-copilot-message--participant payment-reminders__chat-row">
                  <PaymentReminderResponse
                    mode={msg.paymentReminderResult ? "result" : "review"}
                    onSendReminders={() => onSend(PAYMENT_REMINDER_SEND_PROMPT)}
                    onAction={onPaymentReminderAction}
                  />
                  <CopilotMessageFooter message={msg} feedbackOnly />
                </div>
              );
            }

            if (msg.role === "assistant" && msg.workflowStepId === "show-overdue-invoices") {
              return (
                <div key={i} data-element={`copilot-message-${i}`} className="sage-copilot-message--participant payment-reminders__chat-row">
                  <OverdueChaseResponse onSend={onSend} />
                  <CopilotMessageFooter message={msg} feedbackOnly />
                </div>
              );
            }

            // Priya (and other named participants) + attributed Copilot replies in multi-person threads
            if (isMultiPersonThread && msg.role === "assistant" && msg.speaker) {
              return (
                <Fragment key={i}>
                  {msg.supportHandoffTimestamp ? (
                    <SupportHandoffTimestamp timestamp={msg.supportHandoffTimestamp} />
                  ) : null}
                  <Box
                    data-element={`copilot-message-${i}`}
                    display="flex"
                    flexDirection="column"
                    alignItems="flex-start"
                    gap="8px"
                    className="sage-copilot-message--participant"
                  >
                    <MessageSpeakerLabel speaker={msg.speaker} />
                    <div className="sage-copilot-message--assistant-bubble">
                    {msg.profitTrend ? (
                      <ProfitTrendResponse
                        profitTrend={msg.profitTrend}
                        revealedWords={msg.streamedWordCount}
                      />
                    ) : msg.content ? (
                      <Typography
                        variant="p"
                        margin={0}
                        className="sage-copilot-message__body"
                      >
                        <CopilotMessageBody message={msg} />
                      </Typography>
                    ) : null}
                    {msg.helpSummary ? (
                      <CopilotHelpSummary summary={msg.helpSummary} streaming={msg.streaming} />
                    ) : null}
                    {msg.companiesHouseProfile ? (
                      <CopilotCompanyProfileCard profile={msg.companiesHouseProfile} />
                    ) : null}
                    {msg.suggestedBankConnection &&
                    BANK_STATUS_CARD_STEPS.has(msg.workflowStepId ?? "") ? (
                      <BankConnectionStatusForMessage
                        workflowStepId={msg.workflowStepId}
                        account={msg.suggestedBankConnection}
                      />
                    ) : null}
                    {msg.suggestedBankConnection &&
                    !BANK_STATUS_CARD_STEPS.has(msg.workflowStepId ?? "") ? (
                      <CopilotSuggestedBankCard account={msg.suggestedBankConnection} />
                    ) : null}
                    <MessageSupportingCard
                      msg={msg}
                      messageIndex={i}
                      isCanvasOpen={isCanvasOpen}
                      latestOpenBtnRef={latestOpenBtnRef}
                      isLastMessage={i === messages.length - 1}
                      onOpenCanvas={onOpenCanvas}
                      viewingAsAccountant={viewingAsAccountant}
                      priyaHasReplied={priyaHasReplied}
                    />
                    </div>
                    {msg.messageSources?.length ? (
                      <CopilotMessageSources sources={msg.messageSources} />
                    ) : null}
                    {!msg.streaming ? (
                      <CopilotMessageFooter message={msg} onOpenHelpArticle={onOpenHelpArticle} />
                    ) : null}
                    <MessageFollowUpActions
                      msg={msg}
                      messages={messages}
                      messageIndex={i}
                      onSend={onSend}
                      selectedVatTreatment={selectedVatTreatment}
                      invoiceTemplateLayout={invoiceTemplateLayout}
                      invoiceTemplateAccentHex={invoiceTemplateAccentHex}
                      onInvoiceTemplateLayoutChange={onInvoiceTemplateLayoutChange}
                      onInvoiceTemplateAccentHexChange={onInvoiceTemplateAccentHexChange}
                      isWaitingForResponse={isWaitingForResponse}
                      viewingAsAccountant={viewingAsAccountant}
                    />
                  </Box>
                </Fragment>
              );
            }

            return (
              <Box
                key={i}
                data-element={`copilot-message-${i}`}
                display="flex"
                flexDirection="column"
                alignItems="flex-start"
                gap="8px"
                className={`sage-copilot-message--participant${
                  msg.workflowStepId === "live-support-offer"
                    ? " sage-copilot-message--live-support-offer"
                    : ""
                }${
                  msg.emailDraft?.kind === "template"
                    ? " sage-copilot-message--template"
                    : ""
                }`}
              >
                {isMultiPersonThread && !hasSupportHandoff ? (
                  <MessageSpeakerLabel speaker={msg.speaker ?? COPILOT_SPEAKER} />
                ) : null}
                <div className={`sage-copilot-message--assistant-bubble${msg.emailDraft?.kind === "template" ? " sage-copilot-message--assistant-bubble--template" : ""}`} tabIndex={-1}>
                  {msg.profitTrend ? (
                    <ProfitTrendResponse
                      profitTrend={msg.profitTrend}
                      revealedWords={msg.streamedWordCount}
                    />
                  ) : msg.content || msg.workflowStepId === "email-invoice-draft" ? (
                    <Typography
                      variant="p"
                      margin={0}
                      className="sage-copilot-message__body"
                    >
                      <CopilotMessageBody message={msg} />
                    </Typography>
                  ) : null}
                  {msg.helpSummary ? (
                    <CopilotHelpSummary summary={msg.helpSummary} streaming={msg.streaming} />
                  ) : null}
                  {msg.workflowStepId === "email-invoice-draft" ? (
                    <CopilotEmailDraftCard messages={messages} messageIndex={i} onSend={onSend} />
                  ) : null}
                  {msg.companiesHouseProfile ? (
                    <CopilotCompanyProfileCard profile={msg.companiesHouseProfile} />
                  ) : null}
                  {msg.suggestedBankConnection &&
                  BANK_STATUS_CARD_STEPS.has(msg.workflowStepId ?? "") ? (
                    <BankConnectionStatusForMessage
                      workflowStepId={msg.workflowStepId}
                      account={msg.suggestedBankConnection}
                    />
                  ) : null}
                  {msg.suggestedBankConnection &&
                  !BANK_STATUS_CARD_STEPS.has(msg.workflowStepId ?? "") ? (
                    <CopilotSuggestedBankCard account={msg.suggestedBankConnection} />
                  ) : null}
                  <CanvasPreviewCard
                    msg={msg}
                    messageIndex={i}
                    isCanvasOpen={isCanvasOpen}
                    latestOpenBtnRef={latestOpenBtnRef}
                    isLastMessage={i === messages.length - 1}
                    onOpenCanvas={onOpenCanvas}
                  />
                </div>
                {msg.messageSources?.length ? (
                  <CopilotMessageSources sources={msg.messageSources} />
                ) : null}
                {msg.showAwaitingAccountantTile &&
                !viewingAsAccountant &&
                !hasVatAskPriyaResponse(vatAskPriyaStatus) ? (
                  <AwaitingAccountantTile />
                ) : null}
                {!msg.streaming ? (
                  <CopilotMessageFooter message={msg} onOpenHelpArticle={onOpenHelpArticle} />
                ) : null}
                <MessageFollowUpActions
                  msg={msg}
                  messages={messages}
                  messageIndex={i}
                  onSend={onSend}
                  selectedVatTreatment={selectedVatTreatment}
                  invoiceTemplateLayout={invoiceTemplateLayout}
                  invoiceTemplateAccentHex={invoiceTemplateAccentHex}
                  onInvoiceTemplateLayoutChange={onInvoiceTemplateLayoutChange}
                  onInvoiceTemplateAccentHexChange={onInvoiceTemplateAccentHexChange}
                  isWaitingForResponse={isWaitingForResponse}
                  viewingAsAccountant={viewingAsAccountant}
                />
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
              aria-label={
                loadingKind === "navigate"
                  ? LOADING_NAVIGATE_LABEL
                  : loadingKind === "support"
                    ? SUPPORT_HANDOFF_LOADING_LABEL
                  : LOADING_PHASE_LABELS[loadingPhase]
              }
            >
              {loadingKind === "support" ? (
                <LoaderSpinner size="small" showSpinnerLabel={false} />
              ) : (
                <CopilotWaitIndicator
                  style={loaderStyle}
                  phase={loadingPhase}
                  kind={loadingKind}
                />
              )}
              <Typography variant="p" margin={0}>
                {loadingKind === "navigate"
                  ? LOADING_NAVIGATE_LABEL
                  : loadingKind === "support"
                    ? SUPPORT_HANDOFF_LOADING_LABEL
                  : LOADING_PHASE_LABELS[loadingPhase]}
              </Typography>
            </Box>
          )}
          <div ref={turnSpacerRef} className="sage-copilot-chat-log__turn-spacer" aria-hidden="true" />
        </div>
      </div>

      {messages.length === 0 && !isWaitingForResponse && !quickPickOpen && !isComposerInert && (
        <div className="sage-copilot-chat-footer">
          <Box display="flex" flexDirection="column" gap="var(--global-space-comp-s)" minWidth={0}>
            {footerComposer ?? (
              <CopilotChatComposer
                question={question}
                setQuestion={setQuestion}
                onSend={() => onSend()}
                isWaitingForResponse={isWaitingForResponse}
                isCanvasLoading={isCanvasLoading}
                textareaId={COPILOT_TEXTAREA_ID}
                ariaLabel={composerPlaceholder}
                placeholder={composerPlaceholder}
                showFileUpload={!!onFileSelect}
                onFileSelect={onFileSelect}
                composerPills={composerPills}
                onRemoveComposerPill={onRemoveComposerPill}
                composerPillsPlacement={composerPillsPlacement}
                preserveContextCardHeight={preserveContextCardHeight}
                focusAtEndRequest={focusAtEndRequest}
              />
            )}
            <div className="sage-copilot-chat-footer__disclaimer">
              <CopilotDisclaimer />
            </div>
          </Box>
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
        <div ref={footerRegionRef} className="sage-copilot-chat-footer-region">
          {showJumpToLatest ? (
            <button
              type="button"
              className="sage-copilot-jump-to-latest"
              aria-label={isStreaming ? "Copilot is still responding" : "Jump to latest response"}
              onClick={jumpToLatestResponse}
            >
              {isStreaming ? (
                <span className="sage-copilot-jump-to-latest__loader" aria-hidden="true" />
              ) : (
                <ShellIcon icon={IconChevronDown} size={18} />
              )}
            </button>
          ) : null}
          <div
            className={`sage-copilot-chat-footer${
              chatScrolled ? " sage-copilot-chat-footer--scrolled" : ""
            }`}
          >
            <Box display="flex" flexDirection="column" gap="var(--global-space-comp-s)" minWidth={0}>
              {footerComposer ?? (
                <CopilotChatComposer
                  question={question}
                  setQuestion={setQuestion}
                  onSend={() => onSend()}
                  isWaitingForResponse={isWaitingForResponse}
                  isCanvasLoading={isCanvasLoading}
                  textareaId={COPILOT_TEXTAREA_ID}
                  ariaLabel={composerPlaceholder}
                  placeholder={composerPlaceholder}
                  showFileUpload={!!onFileSelect}
                  onFileSelect={onFileSelect}
                  composerPills={composerPills}
                  onRemoveComposerPill={onRemoveComposerPill}
                  composerPillsPlacement={composerPillsPlacement}
                  preserveContextCardHeight={preserveContextCardHeight}
                  focusAtEndRequest={focusAtEndRequest}
                />
              )}
              <Box className="sage-copilot-chat-footer__disclaimer">
                <CopilotDisclaimer />
              </Box>
            </Box>
          </div>
        </div>
      )}
    </div>
  );
}

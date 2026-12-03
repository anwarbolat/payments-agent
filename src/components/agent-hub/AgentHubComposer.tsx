import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import TokensWrapper from "carbon-react/lib/components/tokens-wrapper";
import { SidebarContext } from "../../context/SidebarContext";
import { CopilotChatComposer } from "../copilot-sidebar/CopilotChatComposer";
import { AGENT_HUB_COMPOSER_TEXTAREA_ID } from "../copilot-sidebar/constants";
import {
  AGENT_HUB_COMPOSER_MY_SKILLS_QUICK_ACTION,
  type AgentHubComposerQuickAction,
} from "../../data/agentHubComposerQuickActions";
import {
  AGENT_HUB_CHASE_PROMPT,
  AGENT_HUB_COMPOSER_SKILLS_BY_QUICK_ACTION,
  getAgentHubComposerSkillPickerListLabel,
  getAgentHubComposerSkillPrompt,
  getAgentHubComposerSkillsForQuickAction,
  type AgentHubComposerSkill,
} from "../../data/agentHubComposerSkills";
import { AgentHubComposerQuickActions } from "./AgentHubComposerQuickActions";
import { AgentHubComposerSkills } from "./AgentHubComposerSkills";
import { AgentHubComposerV4 } from "./composer-v4/AgentHubComposerV4";
import { useAgentHubComposerContext } from "./agentHubComposerContext";
import { useComposerTypewriterPlaceholder } from "../../hooks/useComposerTypewriterPlaceholder";

const AGENT_HUB_COMPOSER_ARIA_LABEL = "Ask Sage Copilot a question or request a task";

function getCreateSkillsMenuGapPx(root: HTMLElement): number {
  const raw = getComputedStyle(root)
    .getPropertyValue("--agent-hub-create-skills-menu-gap")
    .trim();
  const parsed = parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 4;
}

function getComposerTextarea(): HTMLTextAreaElement | null {
  const byId = document.getElementById(AGENT_HUB_COMPOSER_TEXTAREA_ID);
  if (byId instanceof HTMLTextAreaElement) return byId;
  if (byId instanceof HTMLElement) {
    const nested = byId.querySelector("textarea");
    if (nested instanceof HTMLTextAreaElement) return nested;
  }
  return null;
}

function findComposerSkillById(skillId: string | null): AgentHubComposerSkill | undefined {
  if (!skillId) return undefined;
  for (const skills of Object.values(AGENT_HUB_COMPOSER_SKILLS_BY_QUICK_ACTION)) {
    const match = skills.find((skill) => skill.id === skillId);
    if (match) return match;
  }
  return undefined;
}

type SkillsPanelRect = {
  top: number;
  left: number;
  width: number;
};

export type AgentHubComposerSendMetadata = {
  actionId?: string;
};

type AgentHubComposerProps = {
  /** Draft carried into a newly mounted composer, without submitting it. */
  initialPrompt?: string;
  onSend?: (prompt: string, metadata?: AgentHubComposerSendMetadata) => void;
  /** Disable the shared ask box while the active chat is responding. */
  isWaitingForResponse?: boolean;
  /** Disable the shared ask box while a linked canvas is loading. */
  isCanvasLoading?: boolean;
  /** v3 feed — two-line ask box; actions inline (no bottom footer row) */
  variant?: "default" | "feed-v3" | "feed-v4";
  /**
   * Override the ask-box start height. Feed v3 defaults to a two-line landing
   * field; set false for the compact single-line control that grows with text
   * (e.g. New chat in the docked Copilot rail).
   */
  defaultMultilineLayout?: boolean;
  /** Override empty-field textarea height in px (feed Overview uses a taller start). */
  textareaMinHeightPx?: number;
  /**
   * How “Add to Copilot” context renders inside the ask box.
   * Defaults to inline pills when context is enabled; v4 uses attachment cards.
   */
  composerPillsPlacement?: "inline" | "cards";
  /** Ask-box placeholder — v2/v3 use a shorter prompt */
  placeholder?: string;
  /** Accessible name for the ask box — defaults to the Agent Hub wording */
  ariaLabel?: string;
  /**
   * Business feed v2 — cycles “Ask Copilot to …” example suffixes in the placeholder
   * while the field is idle.
   */
  typewriterPlaceholderExamples?: readonly string[];
  /** Business feed v2 — “My workflows” chip before Create / Report / … */
  showMySkillsQuickAction?: boolean;
  /** Show the Create / Report / Chase action row beneath feed-style composers. */
  showQuickActions?: boolean;
  showVoiceInput?: boolean;
  showCopilotIcon?: boolean;
  onExpandSidebar?: (draft: string) => void;
};

export function AgentHubComposer({
  initialPrompt = "",
  onSend,
  isWaitingForResponse = false,
  isCanvasLoading = false,
  variant = "default",
  defaultMultilineLayout,
  textareaMinHeightPx,
  composerPillsPlacement = "inline",
  placeholder = "Ask Copilot to create an invoice, chase a payment, or review your books",
  ariaLabel = AGENT_HUB_COMPOSER_ARIA_LABEL,
  typewriterPlaceholderExamples,
  showMySkillsQuickAction = false,
  showQuickActions = true,
  showVoiceInput = true,
  showCopilotIcon = false,
  onExpandSidebar,
}: AgentHubComposerProps) {
  const [taskPrompt, setTaskPrompt] = useState(initialPrompt);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isStuck, setIsStuck] = useState(false);
  const [openSkillPickerActionId, setOpenSkillPickerActionId] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [previewSkillId, setPreviewSkillId] = useState<string | null>(null);
  const promptBeforeSkillPreviewRef = useRef("");
  const promptWhenSkillPickerOpenedRef = useRef("");
  const sentinelRef = useRef<HTMLDivElement>(null);
  const composerRootRef = useRef<HTMLDivElement>(null);
  const quickActionsLayerRef = useRef<HTMLDivElement>(null);
  const skillsOverlayRef = useRef<HTMLDivElement>(null);
  const [focusAtEndRequest, setFocusAtEndRequest] = useState(0);
  const [skillsPanelRect, setSkillsPanelRect] = useState<SkillsPanelRect | null>(null);
  const [composerFieldFocused, setComposerFieldFocused] = useState(false);
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);
  const composerContext = useAgentHubComposerContext();
  const contextPills = useMemo(
    () => composerContext?.contextPills ?? [],
    [composerContext?.contextPills],
  );
  const focusComposerRequest = composerContext?.focusComposerRequest ?? 0;
  const isFeedV3Composer = variant === "feed-v3";

  const skillPickerOpen = openSkillPickerActionId !== null;

  const typewriterEnabled =
    Boolean(typewriterPlaceholderExamples?.length) && isFeedV3Composer;

  const typewriterPaused =
    taskPrompt.length > 0 ||
    composerFieldFocused ||
    skillPickerOpen ||
    contextPills.length > 0 ||
    isWaitingForResponse ||
    isCanvasLoading;

  const animatedPlaceholder = useComposerTypewriterPlaceholder({
    examples: typewriterPlaceholderExamples ?? [],
    enabled: typewriterEnabled,
    paused: typewriterPaused,
    staticPlaceholder: placeholder,
  });

  const effectivePlaceholder = typewriterEnabled ? animatedPlaceholder : placeholder;

  useEffect(() => {
    if (!typewriterEnabled) {
      setComposerFieldFocused(false);
      return;
    }

    let textarea: HTMLTextAreaElement | null = null;
    let detach: (() => void) | null = null;

    const attach = () => {
      textarea = getComposerTextarea();
      if (!textarea) return false;

      const onFocus = () => setComposerFieldFocused(true);
      const onBlur = () => setComposerFieldFocused(false);
      textarea.addEventListener("focus", onFocus);
      textarea.addEventListener("blur", onBlur);
      detach = () => {
        textarea?.removeEventListener("focus", onFocus);
        textarea?.removeEventListener("blur", onBlur);
      };
      return true;
    };

    if (!attach()) {
      const retryId = window.setTimeout(() => attach(), 120);
      return () => {
        window.clearTimeout(retryId);
        detach?.();
      };
    }

    return () => detach?.();
  }, [typewriterEnabled, focusComposerRequest]);

  const activeSkillPickerSkills = useMemo(
    () =>
      openSkillPickerActionId
        ? getAgentHubComposerSkillsForQuickAction(openSkillPickerActionId)
        : [],
    [openSkillPickerActionId],
  );

  const activeSkillPickerListLabel = openSkillPickerActionId
    ? getAgentHubComposerSkillPickerListLabel(openSkillPickerActionId)
    : "Copilot skills";

  // PROTOTYPE: detect sticky state so we only paint the AI wash while stuck —
  // when free-scrolling, stay transparent so the page wash shows through seamlessly.
  useEffect(() => {
    if (variant === "feed-v3" || variant === "feed-v4") return;

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const root = sentinel.closest(".ask-sage__hub");
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { root: root instanceof Element ? root : null, threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [variant]);

  const composerPrependQuickActions = useMemo(
    (): AgentHubComposerQuickAction[] | undefined =>
      showMySkillsQuickAction
        ? [AGENT_HUB_COMPOSER_MY_SKILLS_QUICK_ACTION]
        : undefined,
    [showMySkillsQuickAction],
  );

  const closeSkillPicker = useCallback(() => {
    setOpenSkillPickerActionId(null);
    setSelectedSkillId(null);
    setPreviewSkillId(null);
    setTaskPrompt(promptWhenSkillPickerOpenedRef.current);
  }, []);

  const dismissSkillPickerPanel = useCallback(() => {
    setOpenSkillPickerActionId(null);
    setPreviewSkillId(null);
  }, []);

  useLayoutEffect(() => {
    if (!isFeedV3Composer || !skillPickerOpen) {
      return;
    }

    const updateSkillsPanelRect = () => {
      const root = composerRootRef.current;
      const layer = quickActionsLayerRef.current;
      const composerField = root?.querySelector(".sage-copilot-chat-composer");
      if (!root || !layer || !(composerField instanceof HTMLElement)) return;

      const layerRect = layer.getBoundingClientRect();
      const composerRect = composerField.getBoundingClientRect();
      const menuGapPx = getCreateSkillsMenuGapPx(root);

      setSkillsPanelRect({
        top: composerRect.bottom + menuGapPx,
        left: layerRect.left,
        width: layerRect.width,
      });
    };

    updateSkillsPanelRect();
    const hub = composerRootRef.current?.closest(".ask-sage__hub");
    hub?.addEventListener("scroll", updateSkillsPanelRect, { passive: true });
    window.addEventListener("resize", updateSkillsPanelRect);
    window.addEventListener("scroll", updateSkillsPanelRect, true);

    return () => {
      hub?.removeEventListener("scroll", updateSkillsPanelRect);
      window.removeEventListener("resize", updateSkillsPanelRect);
      window.removeEventListener("scroll", updateSkillsPanelRect, true);
    };
  }, [isFeedV3Composer, skillPickerOpen]);

  useEffect(() => {
    if (!isFeedV3Composer || !skillPickerOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const root = composerRootRef.current;
      if (!root || !(event.target instanceof Node)) return;
      if (root.contains(event.target)) return;
      if (skillsOverlayRef.current?.contains(event.target)) return;
      closeSkillPicker();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [closeSkillPicker, isFeedV3Composer, skillPickerOpen]);

  useEffect(() => {
    if (!isFeedV3Composer || !skillPickerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeSkillPicker();
      getComposerTextarea()?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [closeSkillPicker, isFeedV3Composer, skillPickerOpen]);

  const restorePromptAfterSkillPreview = useCallback(() => {
    const selected = findComposerSkillById(selectedSkillId);
    if (selected) {
      setTaskPrompt(getAgentHubComposerSkillPrompt(selected));
      return;
    }
    setTaskPrompt(promptWhenSkillPickerOpenedRef.current);
  }, [selectedSkillId]);

  const handleSkillHover = useCallback(
    (skill: AgentHubComposerSkill | null) => {
      if (!skillPickerOpen) return;

      if (skill) {
        setPreviewSkillId(skill.id);
        setTaskPrompt(getAgentHubComposerSkillPrompt(skill));
        return;
      }

      setPreviewSkillId(null);
      restorePromptAfterSkillPreview();
    },
    [restorePromptAfterSkillPreview, skillPickerOpen],
  );

  const handleSkillSelect = useCallback(
    (skill: AgentHubComposerSkill) => {
      getComposerTextarea()?.blur();

      const prompt = getAgentHubComposerSkillPrompt(skill);
      setSelectedSkillId(skill.id);
      setPreviewSkillId(null);
      promptBeforeSkillPreviewRef.current = prompt;
      promptWhenSkillPickerOpenedRef.current = prompt;
      setTaskPrompt(prompt);
      dismissSkillPickerPanel();
      setFocusAtEndRequest((n) => n + 1);
    },
    [dismissSkillPickerPanel],
  );

  const handleQuickActionClick = useCallback(
    (action: AgentHubComposerQuickAction) => {
      if (action.id === "chase") {
        setOpenSkillPickerActionId(null);
        setSelectedSkillId(null);
        setPreviewSkillId(null);
        promptWhenSkillPickerOpenedRef.current = AGENT_HUB_CHASE_PROMPT;
        promptBeforeSkillPreviewRef.current = AGENT_HUB_CHASE_PROMPT;
        setTaskPrompt(AGENT_HUB_CHASE_PROMPT);
        setFocusAtEndRequest((n) => n + 1);
        return;
      }

      if (!action.opensSkillPicker) return;

      if (openSkillPickerActionId === action.id) {
        closeSkillPicker();
        return;
      }

      const switchingPicker =
        openSkillPickerActionId !== null && openSkillPickerActionId !== action.id;
      const baselinePrompt = switchingPicker
        ? promptWhenSkillPickerOpenedRef.current
        : taskPrompt;

      if (switchingPicker) {
        setPreviewSkillId(null);
        setSelectedSkillId(null);
        setTaskPrompt(baselinePrompt);
      }

      promptWhenSkillPickerOpenedRef.current = baselinePrompt;
      promptBeforeSkillPreviewRef.current = baselinePrompt;
      setOpenSkillPickerActionId(action.id);
    },
    [closeSkillPicker, openSkillPickerActionId, taskPrompt],
  );

  const handleCreateSkillFromMySkills = useCallback(() => {
    setPreviewSkillId(null);
    setSelectedSkillId(null);
    promptWhenSkillPickerOpenedRef.current = taskPrompt;
    promptBeforeSkillPreviewRef.current = taskPrompt;
    setOpenSkillPickerActionId("create");
  }, [taskPrompt]);

  const handleSend = () => {
    const trimmed = taskPrompt.trim();
    const contextLabels = contextPills.map((pill) => pill.label);
    if (!trimmed && !attachedFile && contextLabels.length === 0) {
      if (isFeedV3Composer) {
        document.getElementById(AGENT_HUB_COMPOSER_TEXTAREA_ID)?.focus();
      }
      return;
    }

    const contextSuffix =
      contextLabels.length > 0 ? `Context: ${contextLabels.join(", ")}` : "";
    const prompt = trimmed
      ? contextSuffix
        ? `${trimmed}\n\n${contextSuffix}`
        : trimmed
      : attachedFile
        ? `Review the attached file: ${attachedFile.name}`
        : `Help me with: ${contextLabels.join(", ")}`;

    if (onSend) {
      // Preserve the selected skill identity through the send boundary. The
      // Business feed uses it to launch the matching Copilot workflow and add
      // the resulting conversation to Recent activity when it closes.
      onSend(
        prompt,
        selectedSkillId ? { actionId: selectedSkillId } : undefined,
      );
      setTaskPrompt("");
      setAttachedFile(null);
      composerContext?.clearContextPills();
      setOpenSkillPickerActionId(null);
      setSelectedSkillId(null);
      setPreviewSkillId(null);
      promptBeforeSkillPreviewRef.current = "";
      return;
    }

    setChatScenario({
      id: "agent-hub-composer",
      title: "Agent Hub",
      intro: "",
      starterQuestion: prompt,
      autoSend: true,
    });
    setSidebarMode("chat");
    setOpen(true);
    setTaskPrompt("");
    setAttachedFile(null);
    composerContext?.clearContextPills();
    setOpenSkillPickerActionId(null);
    setSelectedSkillId(null);
    setPreviewSkillId(null);
    promptBeforeSkillPreviewRef.current = "";
  };

  const handlePromptChange = (value: string) => {
    setTaskPrompt(value);
    promptBeforeSkillPreviewRef.current = value;
    const selected = findComposerSkillById(selectedSkillId);
    if (selectedSkillId && selected && value !== getAgentHubComposerSkillPrompt(selected)) {
      setSelectedSkillId(null);
    }
  };

  const composerPills = useMemo(() => {
    const pills = contextPills.map((pill) => ({
      ...pill,
      subtitle: pill.subtitle ?? "Task",
    }));
    if (attachedFile) {
      const extension = attachedFile.name.includes(".")
        ? attachedFile.name.split(".").pop()?.toUpperCase()
        : undefined;
      pills.push({
        id: "agent-hub-attachment",
        label: attachedFile.name,
        subtitle: extension ?? "File",
      });
    }
    return pills;
  }, [attachedFile, contextPills]);

  const handleRemoveComposerPill = useCallback(
    (pillId: string) => {
      if (pillId === "agent-hub-attachment") {
        setAttachedFile(null);
        return;
      }
      composerContext?.removeContextPill(pillId);
    },
    [composerContext],
  );

  const combinedFocusAtEndRequest = focusAtEndRequest + focusComposerRequest;

  // After “Add to Copilot”, bring the ask box into view so the new pill is obvious
  useEffect(() => {
    if (variant === "feed-v4") return;
    if (!focusComposerRequest) return;
    const root = composerRootRef.current;
    root?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [focusComposerRequest, variant]);

  if (variant === "feed-v4") {
    return (
      <AgentHubComposerV4
        onSend={onSend}
        composerPillsPlacement={composerPillsPlacement === "inline" ? "inline" : "cards"}
        placeholder={placeholder}
      />
    );
  }

  const skillPickerPortal =
    isFeedV3Composer && skillPickerOpen && skillsPanelRect
      ? createPortal(
          <div
            ref={skillsOverlayRef}
            className="ask-sage ask-sage--feed-v3 agent-hub-composer-skills-overlay"
          >
            <div
              className="agent-hub-composer-skills-portal"
              style={{
                top: skillsPanelRect.top,
                left: skillsPanelRect.left,
                width: skillsPanelRect.width,
              }}
            >
              {/* Portaled to document.body — Carbon scopes its design tokens to
                  TokensWrapper, so components inside need their own wrapper. */}
              <TokensWrapper>
                <AgentHubComposerSkills
                  skills={activeSkillPickerSkills}
                  listAriaLabel={activeSkillPickerListLabel}
                  highlightedSkillId={previewSkillId ?? selectedSkillId}
                  onHoverSkill={handleSkillHover}
                  onSelectSkill={handleSkillSelect}
                  mySkillsEmptyState={openSkillPickerActionId === "my-skills"}
                  onCreateSkill={handleCreateSkillFromMySkills}
                />
              </TokensWrapper>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div
        ref={sentinelRef}
        className="agent-hub-composer-sentinel"
        aria-hidden="true"
      />
      <div
        ref={composerRootRef}
        className={`agent-hub-composer${
          isStuck && !isFeedV3Composer ? " agent-hub-composer--stuck" : ""
        }${isFeedV3Composer ? " agent-hub-composer--scroll-with-page" : ""}${
          skillPickerOpen ? " agent-hub-composer--create-skills-open" : ""
        }${previewSkillId ? " agent-hub-composer--skill-preview" : ""}`}
      >
        <CopilotChatComposer
          question={taskPrompt}
          setQuestion={handlePromptChange}
          onSend={handleSend}
          isWaitingForResponse={isWaitingForResponse}
          variant={isFeedV3Composer ? "feed-v3" : "default"}
          isCanvasLoading={isCanvasLoading}
          textareaId={AGENT_HUB_COMPOSER_TEXTAREA_ID}
          ariaLabel={ariaLabel}
          placeholder={effectivePlaceholder}
          showVoiceInput={showVoiceInput}
          onOpenSidebar={onExpandSidebar ? () => onExpandSidebar(taskPrompt) : undefined}
          showFileUpload={!showCopilotIcon}
          showCopilotIcon={showCopilotIcon}
          onFileSelect={setAttachedFile}
          composerPills={composerPills}
          onRemoveComposerPill={handleRemoveComposerPill}
          {...(composerContext
            ? {
                composerPillsLabel: "Item",
                composerPillsPlacement,
              }
            : {})}
          {...(isFeedV3Composer
            ? {
                // Landing feed keeps a two-line field; docked New chat passes false
                // for the compact single-line control that expands as you type.
                defaultMultilineLayout: defaultMultilineLayout ?? true,
                multilineActionsPlacement: "inline" as const,
                sendAlwaysEnabled: true,
                focusAtEndRequest: combinedFocusAtEndRequest,
                ...(textareaMinHeightPx != null ? { textareaMinHeightPx } : {}),
              }
            : {})}
        />
        {isFeedV3Composer && showQuickActions ? (
          <div ref={quickActionsLayerRef} className="agent-hub-composer__quick-actions-layer">
            <AgentHubComposerQuickActions
              prependActions={composerPrependQuickActions}
              activeActionId={openSkillPickerActionId}
              onActionClick={handleQuickActionClick}
            />
          </div>
        ) : null}
        {/* PROTOTYPE: AgentHubConnectors hidden for now — re-add under the composer when ready */}
      </div>
      {skillPickerPortal}
    </>
  );
}

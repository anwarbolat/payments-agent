import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { IconClipboardList, IconMessageCircle } from "@tabler/icons-react";
import { CopilotChatComposer } from "../../copilot-sidebar/CopilotChatComposer";
import { AGENT_HUB_COMPOSER_TEXTAREA_ID } from "../../copilot-sidebar/constants";
import type { CopilotComposerPill } from "../../copilot-sidebar/types";
import {
  buildWorkflowStarterPrompt,
  type ActionCategory,
  type CopilotAction,
  type CopilotWorkflow,
} from "../../../data/copilotActionCatalog";
import { useCopilotComposerPreferences } from "../../../hooks/useCopilotComposerPreferences";
import { useAgentHubComposerContext } from "../agentHubComposerContext";
import type { AgentHubComposerSendMetadata } from "../AgentHubComposer";
import { AgentHubComposerActionPanel } from "./AgentHubComposerActionPanel";
import {
  AgentHubComposerQuickActionsV4,
  type ComposerQuickPanelId,
} from "./AgentHubComposerQuickActionsV4";
import { AgentHubComposerWorkflowPanel } from "./AgentHubComposerWorkflowPanel";
import {
  createEmptyWorkflowDraft,
  workflowDraftToWorkflow,
  type WorkflowEditorDraft,
} from "../../../utils/copilotWorkflowEditor";
import {
  AgentHubComposerWorkflowEditorDialog,
} from "./AgentHubComposerWorkflowEditorDialog";
import "./copilot-composer-v4.css";

const AGENT_HUB_COMPOSER_ARIA_LABEL = "Ask Sage Copilot a question or request a task";

type ComposerContextKind = "action" | "workflow" | null;

type AgentHubComposerV4Props = {
  onSend?: (prompt: string, metadata?: AgentHubComposerSendMetadata) => void;
  composerPillsPlacement?: "inline" | "cards";
  placeholder?: string;
};

export function AgentHubComposerV4({
  onSend,
  composerPillsPlacement = "cards",
  placeholder = "Message Sage Copilot",
}: AgentHubComposerV4Props) {
  const [taskPrompt, setTaskPrompt] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [activePanelId, setActivePanelId] = useState<ComposerQuickPanelId | null>(null);
  const [composerContextKind, setComposerContextKind] = useState<ComposerContextKind>(null);
  const [composerContextId, setComposerContextId] = useState<string | null>(null);
  const [focusAtEndRequest, setFocusAtEndRequest] = useState(0);
  const [workflowEditorDraft, setWorkflowEditorDraft] = useState<WorkflowEditorDraft | null>(null);
  const [workflowEditorCreatedAt, setWorkflowEditorCreatedAt] = useState<string | null>(null);

  const composerRootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const composerContext = useAgentHubComposerContext();
  const contextPills = composerContext?.contextPills ?? [];
  const focusComposerRequest = composerContext?.focusComposerRequest ?? 0;

  const {
    preferences,
    actionsById,
    pinnedActionIds,
    markActionUsed,
    togglePin,
    upsertWorkflow,
    deleteWorkflow,
    duplicateWorkflow,
  } = useCopilotComposerPreferences();

  const togglePanel = useCallback((panelId: ComposerQuickPanelId) => {
    setActivePanelId((current: ComposerQuickPanelId | null) =>
      current === panelId ? null : panelId,
    );
  }, []);

  const closePanel = useCallback(() => {
    setActivePanelId(null);
  }, []);

  useEffect(() => {
    if (!activePanelId) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (workflowEditorDraft) return;
        closePanel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activePanelId, closePanel, workflowEditorDraft]);

  useEffect(() => {
    if (!activePanelId || workflowEditorDraft) return;

    const handlePointerDown = (event: PointerEvent) => {
      const root = composerRootRef.current;
      if (!root || !(event.target instanceof Node)) return;
      if (root.contains(event.target)) return;
      closePanel();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [activePanelId, closePanel, workflowEditorDraft]);

  const applyActionToComposer = useCallback(
    (action: CopilotAction) => {
      markActionUsed(action.id);
      setComposerContextKind("action");
      setComposerContextId(action.id);
      setTaskPrompt(action.starterPrompt);
      setFocusAtEndRequest((n) => n + 1);
      closePanel();
    },
    [closePanel, markActionUsed],
  );

  const applyWorkflowToComposer = useCallback(
    (workflow: CopilotWorkflow) => {
      setComposerContextKind("workflow");
      setComposerContextId(workflow.id);
      setTaskPrompt(buildWorkflowStarterPrompt(workflow));
      setFocusAtEndRequest((n) => n + 1);
      closePanel();
    },
    [closePanel],
  );

  const structuredContextPill = useMemo((): CopilotComposerPill | null => {
    if (!composerContextKind || !composerContextId) return null;

    if (composerContextKind === "action") {
      const action = actionsById.get(composerContextId);
      if (!action) return null;
      return {
        id: `copilot-action-${action.id}`,
        label: action.name,
        subtitle: "Action",
        icon: IconMessageCircle,
      };
    }

    const workflow = preferences.workflows.find((item) => item.id === composerContextId);
    if (!workflow) return null;
    return {
      id: `copilot-workflow-${workflow.id}`,
      label: workflow.name,
      subtitle: "Task",
      icon: IconClipboardList,
    };
  }, [actionsById, composerContextId, composerContextKind, preferences.workflows]);

  const composerPills = useMemo(() => {
    const pills: CopilotComposerPill[] = contextPills.map((pill) => ({
      ...pill,
      subtitle: pill.subtitle ?? "Task",
    }));
    if (structuredContextPill) {
      pills.push(structuredContextPill);
    }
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
  }, [attachedFile, contextPills, structuredContextPill]);

  const handleRemoveComposerPill = useCallback(
    (pillId: string) => {
      if (pillId === "agent-hub-attachment") {
        setAttachedFile(null);
        return;
      }
      if (pillId.startsWith("copilot-action-") || pillId.startsWith("copilot-workflow-")) {
        setComposerContextKind(null);
        setComposerContextId(null);
        return;
      }
      composerContext?.removeContextPill(pillId);
    },
    [composerContext],
  );

  const handleSend = () => {
    const trimmed = taskPrompt.trim();
    const contextLabels = composerPills.map((pill) => pill.label);
    if (!trimmed && !attachedFile && contextLabels.length === 0) {
      document.getElementById(AGENT_HUB_COMPOSER_TEXTAREA_ID)?.focus();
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

    onSend?.(
      prompt,
      composerContextKind === "action" && composerContextId
        ? { actionId: composerContextId }
        : undefined,
    );
    setTaskPrompt("");
    setAttachedFile(null);
    setComposerContextKind(null);
    setComposerContextId(null);
    composerContext?.clearContextPills();
  };

  const openNewWorkflowEditor = () => {
    setWorkflowEditorCreatedAt(null);
    setWorkflowEditorDraft(createEmptyWorkflowDraft());
  };

  const openEditWorkflowEditor = (workflow: CopilotWorkflow) => {
    setWorkflowEditorCreatedAt(workflow.createdAt);
    setWorkflowEditorDraft({
      id: workflow.id,
      name: workflow.name,
      description: workflow.description,
      icon: (workflow.icon as WorkflowEditorDraft["icon"]) ?? "clipboard-list",
      steps: workflow.steps.map((step) => ({ ...step })),
    });
  };

  const saveWorkflowEditor = () => {
    if (!workflowEditorDraft) return;
    const built = workflowDraftToWorkflow(workflowEditorDraft);
    if (!built) return;
    const existing = workflowEditorDraft.id
      ? preferences.workflows.find((item) => item.id === workflowEditorDraft.id)
      : undefined;
    const workflow: CopilotWorkflow = {
      ...built,
      createdAt: existing?.createdAt ?? workflowEditorCreatedAt ?? built.createdAt,
    };
    upsertWorkflow(workflow);
    setWorkflowEditorDraft(null);
    setWorkflowEditorCreatedAt(null);
  };

  const panelContent =
    activePanelId === "workflow" ? (
      <AgentHubComposerWorkflowPanel
        workflows={preferences.workflows}
        onRunWorkflow={applyWorkflowToComposer}
        onNewWorkflow={openNewWorkflowEditor}
        onEditWorkflow={openEditWorkflowEditor}
        onDuplicateWorkflow={duplicateWorkflow}
        onDeleteWorkflow={deleteWorkflow}
      />
    ) : activePanelId ? (
      <AgentHubComposerActionPanel
        category={activePanelId as ActionCategory}
        pinnedActionIds={pinnedActionIds}
        recentActionIds={preferences.recentActionIds}
        actionsById={actionsById}
        onSelectAction={applyActionToComposer}
        onTogglePin={togglePin}
      />
    ) : null;

  return (
    <>
      <div
        ref={composerRootRef}
        className={`agent-hub-composer agent-hub-composer--scroll-with-page agent-hub-composer--v4${
          activePanelId ? " agent-hub-composer--v4-panel-open" : ""
        }`}
      >
        <CopilotChatComposer
          question={taskPrompt}
          setQuestion={setTaskPrompt}
          onSend={handleSend}
          isWaitingForResponse={false}
          textareaId={AGENT_HUB_COMPOSER_TEXTAREA_ID}
          ariaLabel={AGENT_HUB_COMPOSER_ARIA_LABEL}
          placeholder={placeholder}
          showFileUpload
          onFileSelect={setAttachedFile}
          composerPills={composerPills}
          onRemoveComposerPill={handleRemoveComposerPill}
          composerPillsLabel="Item"
          composerPillsPlacement={composerPillsPlacement}
          defaultMultilineLayout
          multilineActionsPlacement="inline"
          sendAlwaysEnabled
          focusAtEndRequest={focusAtEndRequest + focusComposerRequest}
        />
        <div className="agent-hub-composer__quick-actions-layer">
          <AgentHubComposerQuickActionsV4
            activePanelId={activePanelId}
            onPanelToggle={togglePanel}
          />
          <div
            ref={panelRef}
            className="agent-hub-composer-v4-panel-slot"
            aria-hidden={!activePanelId}
          >
            {panelContent}
          </div>
        </div>
      </div>
      {workflowEditorDraft ? (
        <AgentHubComposerWorkflowEditorDialog
          draft={workflowEditorDraft}
          onChange={setWorkflowEditorDraft}
          onCancel={() => {
            setWorkflowEditorDraft(null);
            setWorkflowEditorCreatedAt(null);
          }}
          onSave={saveWorkflowEditor}
        />
      ) : null}
    </>
  );
}

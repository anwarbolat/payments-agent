import { useState } from "react";
import { Link } from "react-router-dom";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import { ArrowLeft, ChevronRight } from "lucide-react";
import {
  AGENT_HUB_AGENT_SUMMARIES,
  AGENT_HUB_SETTINGS,
  type AgentHubAgentSummary,
} from "../../data/agentHubData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";

type AgentSettings = {
  enabled: boolean;
  approvalRequired: boolean;
};

function initialSettings() {
  return Object.fromEntries(
    AGENT_HUB_AGENT_SUMMARIES.map((agent) => [
      agent.id,
      {
        enabled: agent.enabled,
        approvalRequired: agent.approvalRequired,
      },
    ]),
  ) as Record<string, AgentSettings>;
}

function AgentSummaryRow({
  agent,
  settings,
  onManage,
}: {
  agent: AgentHubAgentSummary;
  settings: AgentSettings;
  onManage: (agent: AgentHubAgentSummary) => void;
}) {
  const displayedStatusLabel = settings.enabled ? "Active" : "Off";

  return (
    <li className="agent-settings-panel__agent">
      <button
        type="button"
        className="agent-settings-panel__agent-button"
        onClick={() => onManage(agent)}
        aria-label={`Manage ${agent.name} agent`}
      >
        <span className="agent-settings-panel__agent-main">
          <span className="agent-settings-panel__agent-name">{agent.name}</span>
          <span className="agent-settings-panel__agent-output">
            {settings.enabled ? agent.output : "Turned off"}
          </span>
        </span>
        <span className="agent-settings-panel__agent-end">
          <span className="agent-settings-panel__status-label">{displayedStatusLabel}</span>
          <ShellIcon icon={ChevronRight} size={16} />
        </span>
      </button>
    </li>
  );
}

export function AgentHubSettingsPanel() {
  const [selectedAgent, setSelectedAgent] = useState<AgentHubAgentSummary | null>(null);
  const [settings, setSettings] = useState<Record<string, AgentSettings>>(initialSettings);
  const [statusMessage, setStatusMessage] = useState("");

  const updateSelectedAgent = (key: keyof AgentSettings) => {
    if (!selectedAgent) return;

    setSettings((current) => ({
      ...current,
      [selectedAgent.id]: {
        ...current[selectedAgent.id],
        [key]: !current[selectedAgent.id][key],
      },
    }));
  };

  if (selectedAgent) {
    const selectedSettings = settings[selectedAgent.id];

    return (
      <aside className="agent-settings-panel" aria-labelledby="agent-settings-detail-title">
        <button
          type="button"
          className="agent-settings-panel__back"
          onClick={() => setSelectedAgent(null)}
        >
          <ShellIcon icon={ArrowLeft} size={16} />
          All agents
        </button>

        <div className="agent-settings-panel__detail-heading">
          <Typography id="agent-settings-detail-title" variant="h3" as="h2" mb={0}>
            {selectedAgent.name}
          </Typography>
          <Typography variant="p" as="p" mb={0}>
            {selectedAgent.description}
          </Typography>
        </div>

        <dl className="agent-settings-panel__facts">
          <div>
            <dt>Schedule</dt>
            <dd>{selectedAgent.schedule}</dd>
          </div>
          <div>
            <dt>Latest result</dt>
            <dd>{selectedAgent.output}</dd>
          </div>
        </dl>

        <div className="agent-settings-panel__controls">
          <Switch
            id={`agent-enabled-${selectedAgent.id}`}
            name={`agent-enabled-${selectedAgent.id}`}
            label="Enable agent"
            checked={selectedSettings.enabled}
            onChange={() => updateSelectedAgent("enabled")}
          />
          <Switch
            id={`agent-approval-${selectedAgent.id}`}
            name={`agent-approval-${selectedAgent.id}`}
            label="Require my approval before finishing tasks"
            checked={selectedSettings.approvalRequired}
            onChange={() => updateSelectedAgent("approvalRequired")}
          />
        </div>

        <ButtonNext
          variantType="secondary"
          onClick={() => {
            setStatusMessage(`${selectedAgent.name} settings saved`);
            setSelectedAgent(null);
          }}
        >
          Save settings
        </ButtonNext>
      </aside>
    );
  }

  const activeCount = AGENT_HUB_AGENT_SUMMARIES.filter(
    (agent) =>
      settings[agent.id].enabled &&
      (agent.status === "running" || agent.status === "attention"),
  ).length;

  return (
    <aside className="agent-settings-panel" aria-labelledby="agent-settings-title">
      <p className="agent-settings-panel__live-status" role="status" aria-live="polite">
        {statusMessage}
      </p>
      <header className="agent-settings-panel__header">
        <div>
          <Typography id="agent-settings-title" variant="h3" as="h2" mb={0}>
            {AGENT_HUB_SETTINGS.title}
          </Typography>
          <Typography variant="small" as="p" mb={0}>
            {AGENT_HUB_AGENT_SUMMARIES.length} agents, {activeCount} active,{" "}
            <Link
              to={PRODUCT_SHELL_ROUTES.settings}
              className="agent-settings-panel__manage-link"
            >
              {AGENT_HUB_SETTINGS.manageAgentsLabel}
            </Link>
          </Typography>
        </div>
      </header>

      <ul className="agent-settings-panel__agents">
        {AGENT_HUB_AGENT_SUMMARIES.map((agent) => (
          <AgentSummaryRow
            key={agent.id}
            agent={agent}
            settings={settings[agent.id]}
            onManage={(selected) => {
              setStatusMessage("");
              setSelectedAgent(selected);
            }}
          />
        ))}
      </ul>
    </aside>
  );
}

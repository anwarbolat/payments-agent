import { useState } from "react";
import { Link } from "react-router-dom";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import {
  IconArrowLeft,
  IconBook,
  IconChevronDown,
  IconChevronRight,
  IconChevronUp,
  IconCreditCard,
  IconPercentage,
  IconSparkles,
} from "@tabler/icons-react";
import {
  AGENT_HUB_CAPABILITIES,
  AGENT_HUB_SETTINGS,
  type AgentHubCapability,
  type AgentHubCapabilityIcon,
} from "../../data/agentHubData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";

type CapabilitySettings = {
  enabled: boolean;
  approvalRequired: boolean;
};

const CAPABILITY_ICONS: Record<AgentHubCapabilityIcon, typeof IconCreditCard> = {
  payments: IconCreditCard,
  bookkeeping: IconBook,
  vat: IconPercentage,
  advisory: IconSparkles,
};

function initialSettings() {
  return Object.fromEntries(
    AGENT_HUB_CAPABILITIES.map((capability) => [
      capability.id,
      {
        enabled: capability.enabled,
        approvalRequired: capability.approvalRequired,
      },
    ]),
  ) as Record<string, CapabilitySettings>;
}

function CopilotSparkleBadge() {
  return (
    <svg
      className="agent-settings-panel__capability-sparkle-icon"
      viewBox="15 8 8 8"
      aria-hidden
    >
      <path
        d="M22.056 12.5306L20.957 12.8691C20.5664 12.9889 20.2643 13.2962 20.1445 13.6816L19.806 14.7806C19.6081 15.4316 18.6862 15.4316 18.4883 14.7806L18.1497 13.6816C18.0299 13.291 17.7227 12.9889 17.3372 12.8691L16.2383 12.5306C15.5872 12.3327 15.5872 11.4108 16.2383 11.2129L17.3372 10.8743C17.7279 10.7546 18.0299 10.4473 18.1497 10.0618L18.4883 8.96289C18.6862 8.31185 19.6081 8.31185 19.806 8.96289L20.1445 10.0618C20.2643 10.4525 20.5716 10.7546 20.957 10.8743L22.056 11.2129C22.707 11.4108 22.707 12.3327 22.056 12.5306Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CapabilityIcon({ icon }: { icon: AgentHubCapabilityIcon }) {
  const Icon = CAPABILITY_ICONS[icon];

  return (
    <span className="agent-settings-panel__capability-icon-wrap">
      <span className="agent-settings-panel__capability-icon" aria-hidden>
        <ShellIcon icon={Icon} size={16} strokeWidth={2} />
      </span>
      <span className="agent-settings-panel__capability-sparkle" aria-hidden>
        <CopilotSparkleBadge />
      </span>
    </span>
  );
}

function CapabilityRow({
  capability,
  capabilitySettings,
  onOpen,
  showStatus = false,
}: {
  capability: AgentHubCapability;
  capabilitySettings: CapabilitySettings;
  onOpen: (capability: AgentHubCapability) => void;
  showStatus?: boolean;
}) {
  const enabled = capabilitySettings.enabled;
  const statusLabel = enabled ? capability.statusLabel : "Off";
  const statusTone = enabled ? capability.status : "paused";

  return (
    <li className="agent-settings-panel__capability">
      <button
        type="button"
        className="agent-settings-panel__capability-button"
        onClick={() => onOpen(capability)}
        aria-label={`Manage ${capability.title}`}
      >
        <CapabilityIcon icon={capability.icon} />
        <div className="agent-settings-panel__capability-content">
          <div className="agent-settings-panel__capability-title-row">
          <Typography
            variant="strong"
            as="p"
            mb={0}
            className="agent-settings-panel__capability-title"
          >
              {capability.title}
            </Typography>
            {capability.badge === "beta" ? (
              <span className="agent-settings-panel__capability-badge">BETA</span>
            ) : null}
            {showStatus ? (
              <span
                className={`agent-settings-panel__status-pill agent-settings-panel__status-pill--${statusTone}`}
              >
                {statusLabel}
              </span>
            ) : null}
          </div>
          <Typography
            variant="small"
            as="p"
            mb={0}
            className="agent-settings-panel__capability-description"
          >
            {capability.description}
          </Typography>
        </div>
        <span className="agent-settings-panel__capability-end" aria-hidden>
          <ShellIcon icon={IconChevronRight} size={18} />
        </span>
      </button>
    </li>
  );
}

export function AgentHubSettingsPanel({
  variant = "panel",
  showCapabilityStatus = false,
  defaultExpanded = true,
}: {
  /** `drawer` strips the card chrome and always shows capabilities (collapse is handled by the Sidebar). */
  variant?: "panel" | "drawer";
  /** When true, each capability row shows Running / Needs review / Off pills (Business feed). */
  showCapabilityStatus?: boolean;
  defaultExpanded?: boolean;
}) {
  const isDrawer = variant === "drawer";
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [selectedCapability, setSelectedCapability] = useState<AgentHubCapability | null>(
    null,
  );
  const [settings, setSettings] = useState<Record<string, CapabilitySettings>>(initialSettings);

  const updateSelectedCapability = (key: keyof CapabilitySettings) => {
    if (!selectedCapability) return;

    setSettings((current) => ({
      ...current,
      [selectedCapability.id]: {
        ...current[selectedCapability.id],
        [key]: !current[selectedCapability.id][key],
      },
    }));
  };

  const showCapabilities = isDrawer || isExpanded;

  if (selectedCapability) {
    const selectedSettings = settings[selectedCapability.id];
    const displayedStatusLabel = selectedSettings.enabled
      ? selectedCapability.statusLabel
      : "Off";
    const statusTone = selectedSettings.enabled ? selectedCapability.status : "paused";

    return (
      <aside
        className={`agent-settings-panel agent-settings-panel--detail${
          isDrawer ? " agent-settings-panel--drawer" : ""
        }`}
        aria-labelledby="agent-settings-detail-title"
      >
        <div className="agent-settings-panel__detail-nav">
          <button
            type="button"
            className="agent-settings-panel__back"
            onClick={() => setSelectedCapability(null)}
          >
            <ShellIcon icon={IconArrowLeft} size={16} />
            All capabilities
          </button>
        </div>

        <div className="agent-settings-panel__detail-body">
          <header className="agent-settings-panel__detail-heading">
            <div className="agent-settings-panel__detail-title-row">
              <CapabilityIcon icon={selectedCapability.icon} />
              <div className="agent-settings-panel__detail-title-block">
                <div className="agent-settings-panel__detail-title-line">
                  <Typography id="agent-settings-detail-title" variant="h3" as="h2" mb={0}>
                    {selectedCapability.title}
                  </Typography>
                  {selectedCapability.badge === "beta" ? (
                    <span className="agent-settings-panel__capability-badge">BETA</span>
                  ) : null}
                </div>
                <span
                  className={`agent-settings-panel__status-pill agent-settings-panel__status-pill--${statusTone}`}
                >
                  {displayedStatusLabel}
                </span>
              </div>
            </div>
            <Typography
              variant="p"
              as="p"
              mb={0}
              className="agent-settings-panel__detail-description"
            >
              {selectedCapability.settingsDescription}
            </Typography>
          </header>

          <dl className="agent-settings-panel__facts">
            <div>
              <dt>Schedule</dt>
              <dd>{selectedCapability.schedule}</dd>
            </div>
            <div>
              <dt>Latest result</dt>
              <dd>
                {selectedSettings.enabled
                  ? selectedCapability.output
                  : "Turned off"}
              </dd>
            </div>
          </dl>

          <div className="agent-settings-panel__controls">
            <Switch
              id={`capability-enabled-${selectedCapability.id}`}
              name={`capability-enabled-${selectedCapability.id}`}
              label="Enable capability"
              checked={selectedSettings.enabled}
              onChange={() => updateSelectedCapability("enabled")}
            />
            <Switch
              id={`capability-approval-${selectedCapability.id}`}
              name={`capability-approval-${selectedCapability.id}`}
              label="Require my approval before finishing tasks"
              checked={selectedSettings.approvalRequired}
              disabled={!selectedSettings.enabled}
              onChange={() => updateSelectedCapability("approvalRequired")}
            />
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className={`agent-settings-panel${
        !isDrawer && !isExpanded ? " agent-settings-panel--collapsed" : ""
      }${isDrawer ? " agent-settings-panel--drawer" : ""}`}
      aria-labelledby="agent-settings-title"
    >
      <header className="agent-settings-panel__header">
        <div className="agent-settings-panel__header-row">
          <Typography id="agent-settings-title" variant="h3" as="h2" mb={0}>
            {AGENT_HUB_SETTINGS.title}
          </Typography>
          {!isDrawer ? (
            <button
              type="button"
              className="agent-settings-panel__toggle"
              onClick={() => setIsExpanded((current) => !current)}
              aria-expanded={isExpanded}
              aria-controls="agent-settings-capabilities"
              aria-label={
                isExpanded
                  ? "Collapse Sage Copilot capabilities"
                  : "Expand Sage Copilot capabilities"
              }
            >
              <ShellIcon icon={isExpanded ? IconChevronUp : IconChevronDown} size={16} />
            </button>
          ) : null}
        </div>
        <Typography
          variant="small"
          as="p"
          mb={0}
          className="agent-settings-panel__subtitle"
        >
          {AGENT_HUB_SETTINGS.subtitle}
        </Typography>
      </header>

      <div
        id="agent-settings-capabilities"
        className={`agent-settings-panel__collapsible${
          showCapabilities ? " agent-settings-panel__collapsible--open" : ""
        }`}
        aria-hidden={!showCapabilities}
      >
        <div className="agent-settings-panel__collapsible-inner">
          <ul className="agent-settings-panel__capabilities">
            {AGENT_HUB_CAPABILITIES.map((capability) => (
              <CapabilityRow
                key={capability.id}
                capability={capability}
                capabilitySettings={settings[capability.id]}
                showStatus={showCapabilityStatus}
                onOpen={setSelectedCapability}
              />
            ))}
          </ul>

          <Link
            to={PRODUCT_SHELL_ROUTES.settings}
            className="agent-settings-panel__learn-more agent-settings-panel__learn-more--footer"
          >
            {AGENT_HUB_SETTINGS.exploreLabel}
          </Link>
        </div>
      </div>
    </aside>
  );
}

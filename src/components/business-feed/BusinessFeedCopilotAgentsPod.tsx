import { useMemo } from "react";
import { Link } from "react-router-dom";
import Pill from "carbon-react/lib/components/pill";
import Typography from "carbon-react/lib/components/typography";
import {
  BUSINESS_FEED_COPILOT_AGENTS_RAIL_SUMMARY,
  getBusinessFeedCopilotAgents,
} from "../../data/businessFeedCopilotAgentsData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";

/**
 * Business Feed rail — single pod with heading, agent rows, and link to Agents.
 */
export default function BusinessFeedCopilotAgentsPod() {
  const agents = useMemo(() => getBusinessFeedCopilotAgents(), []);

  return (
    <section className="business-feed-copilot-agents" aria-labelledby="business-feed-copilot-agents-title">
      <div className="business-feed-copilot-agents__surface">
        <header className="business-feed-copilot-agents__header agent-hub-priority-pod__heading">
          <div className="agent-hub-priority-pod__title-row">
            <Typography
              id="business-feed-copilot-agents-title"
              className="agent-hub-priority-pod__title business-feed-copilot-agents__title"
              variant="h3"
              as="h3"
              mb={0}
            >
              Agents
            </Typography>
          </div>
          <Typography
            className="business-feed-copilot-agents__summary"
            variant="small"
            as="p"
            mb={0}
            color="blackOpacity65"
          >
            {BUSINESS_FEED_COPILOT_AGENTS_RAIL_SUMMARY}
          </Typography>
        </header>

        <ul className="business-feed-copilot-agents__list">
          {agents.map((agent) => {
            const statusLabel = agent.enabled ? "Enabled" : "Disabled";
            return (
              <li key={agent.id} className="business-feed-copilot-agents__item">
                <span className="business-feed-copilot-agents__icon-wrap" aria-hidden>
                  <img
                    className="business-feed-copilot-agents__icon"
                    src={agent.imageSrc}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                  />
                </span>
                <div className="business-feed-copilot-agents__meta">
                  <Typography
                    className="business-feed-copilot-agents__name"
                    variant="strong"
                    as="span"
                    mb={0}
                  >
                    {agent.name}
                  </Typography>
                  <span
                    className={[
                      "business-feed-copilot-agents__status-wrap",
                      agent.enabled ? "" : "business-feed-copilot-agents__status-wrap--off",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <Pill
                      data-role="business-feed-copilot-agent-status"
                      pillRole="status"
                      size="S"
                      colorVariant="neutral"
                    >
                      {statusLabel}
                    </Pill>
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="business-feed-copilot-agents__footer">
          <Link to={PRODUCT_SHELL_ROUTES.agents} className="business-feed-copilot-agents__link">
            Manage all agents
          </Link>
        </div>
      </div>
    </section>
  );
}

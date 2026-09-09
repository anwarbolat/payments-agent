import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import ExpandableToolbarSearch from "../../components/toolbar/ExpandableToolbarSearch";
import {
  AGENTS_EMPTY_STATES,
  AGENTS_PAGE,
  AGENTS_TABS,
  type AgentsTabId,
} from "../../data/agentsPageData";
import SageBuiltAgentsCatalogue from "../../components/agents/SageBuiltAgentsCatalogue";
import AgentsHeroCarousel from "./AgentsHeroCarousel";
import "../../components/agent-hub/agent-hub.css";
import "../../components/list-page/list-page.css";
import "./agents-page.css";

export default function AgentsPage() {
  const [activeTab, setActiveTab] = useState<AgentsTabId>("recently-used");
  const [searchQuery, setSearchQuery] = useState("");

  const activePanel = AGENTS_TABS.find((tab) => tab.id === activeTab);
  const emptyState = AGENTS_EMPTY_STATES[activeTab];

  return (
    <div className="agents-page" aria-label="Agents">
      <div className="agents-page__wrapper">
        <header className="agents-page__header agent-hub-page__hero">
          <div className="agents-page__heading agent-hub-page__intro">
            <div className="agent-hub-page__title-block">
              <Typography variant="h1" as="h1" mb={0}>
                {AGENTS_PAGE.title}
              </Typography>
              <Typography
                className="agents-page__subtitle"
                variant="p"
                as="p"
                mb={0}
                color="blackOpacity65"
              >
                {AGENTS_PAGE.subtitle}
              </Typography>
            </div>
          </div>

          <div className="agents-page__header-actions" role="toolbar" aria-label="Agents page controls">
            <ExpandableToolbarSearch
              value={searchQuery}
              onChange={setSearchQuery}
              ariaLabel={AGENTS_PAGE.searchAriaLabel}
            />
            <ButtonNext variantType="secondary" size="medium" className="agents-page__create-button">
              {AGENTS_PAGE.createLabel}
            </ButtonNext>
          </div>
        </header>

        <AgentsHeroCarousel className="agents-page__hero" />

        <div className="agents-page__tabs-bar">
          <ListPageStatusControl
            activeId={activeTab}
            ariaLabel="Agent collections"
            onChange={setActiveTab}
            options={AGENTS_TABS}
          />
        </div>

        <div
          id={activePanel?.panelId}
          role="tabpanel"
          aria-labelledby={`agents-tab-${activeTab}`}
          className="agents-page__panel"
        >
          {activeTab === "sage-built" ? (
            <SageBuiltAgentsCatalogue searchQuery={searchQuery} />
          ) : (
            <div className="agents-page__empty">
              <Typography variant="h3" as="h2" mb={1}>
                {emptyState.title}
              </Typography>
              <Typography variant="p" as="p" m={0} className="agents-page__empty-description">
                {emptyState.description}
              </Typography>
              <div className="agents-page__empty-actions">
                <ButtonNext variantType="primary" size="medium">
                  {emptyState.primaryAction}
                </ButtonNext>
                {emptyState.secondaryAction ? (
                  <ButtonNext
                    variantType="secondary"
                    size="medium"
                    onClick={() => setActiveTab("sage-built")}
                  >
                    {emptyState.secondaryAction}
                  </ButtonNext>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

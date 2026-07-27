import {
  Tabs,
  Tab,
  TabList,
} from "carbon-react/lib/components/tabs/__next__";
import {
  AGENT_HUB_FEED_TABS,
  type AgentHubFeedTabId,
} from "../../data/agentHubFeedTabsData";

type AgentHubFeedTabBarProps = {
  activeTab: AgentHubFeedTabId;
  onTabChange: (tabId: AgentHubFeedTabId) => void;
};

/** Primary destinations for Business feed v2 — To do and Activity */
export function AgentHubFeedTabBar({ activeTab, onTabChange }: AgentHubFeedTabBarProps) {
  const panelId = AGENT_HUB_FEED_TABS.find((tab) => tab.id === activeTab)?.panelId;

  return (
    <div className="agent-hub-feed-tabs">
      <Tabs selectedTabId={activeTab} size="medium">
        <TabList
          ariaLabel="Business feed views"
          onTabChange={(tabId) => onTabChange(tabId as AgentHubFeedTabId)}
        >
          {AGENT_HUB_FEED_TABS.map((tab) => (
            <Tab
              key={tab.id}
              id={tab.id}
              controls={tab.panelId}
              label={tab.label}
            />
          ))}
        </TabList>
      </Tabs>
      {panelId ? <span className="agent-hub-feed-tabs__panel-anchor" id={panelId} /> : null}
    </div>
  );
}

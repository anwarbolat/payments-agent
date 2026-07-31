import {
  Tabs,
  Tab,
  TabList,
} from "carbon-react/lib/components/tabs/__next__";
import {
  AGENT_HUB_FEED_TABS,
  AGENT_HUB_FEED_V3_TABS,
  type AgentHubFeedTabId,
  type AgentHubFeedV3TabId,
} from "../../data/agentHubFeedTabsData";

type AgentHubFeedTabBarProps = {
  activeTab: AgentHubFeedTabId;
  onTabChange: (tabId: AgentHubFeedTabId) => void;
};

/** Primary destinations for Business feed v2 — To do and Activity */
export function AgentHubFeedTabBar({ activeTab, onTabChange }: AgentHubFeedTabBarProps) {
  const panelId = AGENT_HUB_FEED_TABS.find((tab) => tab.id === activeTab)?.panelId;

  return (
    <div className="agent-hub-feed-tabs product-shell-tabs">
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

type AgentHubFeedV3TabBarProps = {
  activeTab: AgentHubFeedV3TabId;
  pinnedCount: number;
  snoozedCount: number;
  onTabChange: (tabId: AgentHubFeedV3TabId) => void;
};

/** v3 feed destinations shown in place of the former For you heading. */
export function AgentHubFeedV3TabBar({
  activeTab,
  pinnedCount,
  snoozedCount,
  onTabChange,
}: AgentHubFeedV3TabBarProps) {
  const panelId = AGENT_HUB_FEED_V3_TABS.find((tab) => tab.id === activeTab)?.panelId;
  const getTabLabel = (tab: (typeof AGENT_HUB_FEED_V3_TABS)[number]) => {
    const count =
      tab.id === "pinned" ? pinnedCount : tab.id === "snoozed" ? snoozedCount : 0;
    return count > 0 ? `${tab.label} (${count})` : tab.label;
  };

  return (
    <div className="agent-hub-feed-tabs agent-hub-feed-tabs--v3 product-shell-tabs">
      <Tabs selectedTabId={activeTab} size="medium">
        <TabList
          ariaLabel="Business feed items"
          onTabChange={(tabId) => onTabChange(tabId as AgentHubFeedV3TabId)}
        >
          {AGENT_HUB_FEED_V3_TABS.map((tab) => (
            <Tab
              key={tab.id}
              id={tab.id}
              controls={tab.panelId}
              label={getTabLabel(tab)}
            />
          ))}
        </TabList>
      </Tabs>
      {panelId ? <span className="agent-hub-feed-tabs__panel-anchor" id={panelId} /> : null}
    </div>
  );
}

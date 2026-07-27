import {
  ButtonToggle,
  ButtonToggleGroup,
} from "carbon-react/lib/components/button-toggle";
import {
  AGENT_HUB_TODO_FILTERS,
  type AgentHubTodoFilterId,
} from "../../data/agentHubFeedTabsData";

type AgentHubFeedTodoFiltersProps = {
  activeFilter: AgentHubTodoFilterId;
  onFilterChange: (filterId: AgentHubTodoFilterId) => void;
};

/**
 * Filters inside To do — Pinned and Snoozed live here, not as top-level tabs.
 * Think of these like Figma’s layer filters: same canvas, different visibility.
 */
export function AgentHubFeedTodoFilters({
  activeFilter,
  onFilterChange,
}: AgentHubFeedTodoFiltersProps) {
  return (
    <div className="agent-hub-todo-filters">
      <ButtonToggleGroup
        id="agent-hub-todo-filters"
        aria-label="Filter To do"
        size="small"
        value={activeFilter}
        onChange={(_e, value) => {
          if (value) onFilterChange(value as AgentHubTodoFilterId);
        }}
      >
        {AGENT_HUB_TODO_FILTERS.map((filter) => (
          <ButtonToggle key={filter.id} value={filter.id}>
            {filter.label}
          </ButtonToggle>
        ))}
      </ButtonToggleGroup>
    </div>
  );
}

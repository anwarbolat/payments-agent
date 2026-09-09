import { AgentHubActivityPanel } from "../agent-hub/AgentHubActivityPanel";
import type { AgentHubTask } from "../../data/agentHubData";
import { ACCOUNTANT_HOME_ACTIVITY_TASKS } from "../../data/accountantHomeActivityData";
import AccountantHomeSummary from "./AccountantHomeSummary";
import "./accountant-home-summary.css";

type AccountantHomeRailProps = {
  onStartTask: (task: AgentHubTask) => void;
};

/**
 * Accountant Home right column — Client summary, then the existing Recent activity timeline.
 */
export default function AccountantHomeRail({ onStartTask }: AccountantHomeRailProps) {
  return (
    <div className="accountant-home-rail">
      <AccountantHomeSummary />
      <AgentHubActivityPanel
        tasks={ACCOUNTANT_HOME_ACTIVITY_TASKS}
        maxItems={ACCOUNTANT_HOME_ACTIVITY_TASKS.length}
        viewAllLabel="View all activity"
        onStartTask={onStartTask}
      />
    </div>
  );
}

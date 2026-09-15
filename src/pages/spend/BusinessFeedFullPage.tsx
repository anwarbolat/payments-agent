import { useCallback, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import BusinessFeedBriefingCashChart from "../../components/business-feed/BusinessFeedBriefingCashChart";
import BusinessFeedConnectorsPod from "../../components/business-feed/BusinessFeedConnectorsPod";
import BusinessFeedCopilotAgentsPod from "../../components/business-feed/BusinessFeedCopilotAgentsPod";
import { AgentHubComposerProvider } from "../../components/agent-hub/agentHubComposerContext";
import {
  AGENT_HUB_PRIORITY_POD_V2_BANKING,
  formatBankReviewChatTitle,
} from "../../data/agentHubPriorityPodData";
import { findAgentHubTaskById } from "../../data/agentHubData";
import {
  buildBusinessFeedFullPodEntries,
  BUSINESS_FEED_FULL_PAGE,
  type BusinessFeedFullPodEntry,
} from "../../data/businessFeedFullPageData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useBusinessFeedUiforkVersion } from "../../hooks/useBusinessFeedNavLabel";
import { formatTimeOfDayBriefingPodTitle } from "../../utils/timeOfDayGreeting";
import { formatClockTime } from "../../utils/mockDates";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";
import "./business-feed-full-page.css";

/**
 * Business feed v2 — full-page feed (Overview For you is the compact snapshot).
 * Uses AgentHubPriorityPod with checklists, matching the v1/v2 workflow card pattern.
 */
export default function BusinessFeedFullPage() {
  const feedVersion = useBusinessFeedUiforkVersion();
  const navigate = useNavigate();
  const { startAgentHubTask, dismissChatIfOpen } = useAskSageCopilot();
  const [pinnedPodIds, setPinnedPodIds] = useState<ReadonlySet<string>>(() => new Set());
  const [snoozedPodReturnTimes, setSnoozedPodReturnTimes] = useState<
    ReadonlyMap<string, Date>
  >(() => new Map());

  const podEntries = useMemo(
    () => buildBusinessFeedFullPodEntries(formatTimeOfDayBriefingPodTitle()),
    [],
  );

  const togglePriorityPodPin = useCallback((podId: string) => {
    setPinnedPodIds((previous) => {
      const next = new Set(previous);
      if (next.has(podId)) {
        next.delete(podId);
      } else {
        next.add(podId);
      }
      return next;
    });
    setSnoozedPodReturnTimes((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Map(previous);
      next.delete(podId);
      return next;
    });
  }, []);

  const snoozePriorityPod = useCallback((podId: string, returnsAt: Date) => {
    setSnoozedPodReturnTimes((previous) => new Map(previous).set(podId, returnsAt));
    setPinnedPodIds((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Set(previous);
      next.delete(podId);
      return next;
    });
  }, []);

  const unsnoozePriorityPod = useCallback((podId: string) => {
    setSnoozedPodReturnTimes((previous) => {
      if (!previous.has(podId)) return previous;
      const next = new Map(previous);
      next.delete(podId);
      return next;
    });
  }, []);

  const resumePodInCopilot = useCallback(
    (entry: BusinessFeedFullPodEntry, prompt: string) => {
      dismissChatIfOpen();

      if (entry.routePath) {
        navigate(entry.routePath);
        return;
      }

      const pod = entry.pod;
      const podId = pod.id ?? pod.title;

      if (podId === "v2-daily-briefing") {
        const task = findAgentHubTaskById("task-1");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      if (podId === "v2-vat-return") {
        const task = findAgentHubTaskById("task-2");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      if (podId === "v3-supplier-bank") {
        const task = findAgentHubTaskById("task-paying-suppliers");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      if (podId === "feed-canny-cakes") {
        const task = findAgentHubTaskById("task-canny-cakes-invoice");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      if (podId === "feed-belmont-quote") {
        const task = findAgentHubTaskById("task-4");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      if (podId === "v2-bank-transaction-review") {
        startAgentHubTask({
          id: podId,
          title: formatBankReviewChatTitle(),
          timestamp: formatClockTime(7, 40),
          daysAgo: 0,
          lastMessage: AGENT_HUB_PRIORITY_POD_V2_BANKING.subtitle,
          status: "attention",
          workflowPrompt: prompt,
        });
        return;
      }

      if (podId === "v3-vat-registration-threshold") {
        const task = findAgentHubTaskById("task-5");
        if (task) {
          startAgentHubTask(task);
          return;
        }
      }

      startAgentHubTask({
        id: podId,
        title: pod.title,
        timestamp: formatClockTime(9, 0),
        daysAgo: 0,
        lastMessage: pod.subtitle,
        status: "attention",
        workflowPrompt: prompt,
        seededWorkflowId: pod.seededWorkflowId,
      });
    },
    [dismissChatIfOpen, navigate, startAgentHubTask],
  );

  if (feedVersion !== "v2") {
    return <Navigate to={PRODUCT_SHELL_ROUTES.home} replace />;
  }

  return (
    <AgentHubComposerProvider>
      <div className="business-feed-full-page ask-sage--feed-v3 ask-sage--feed-v4" aria-label={BUSINESS_FEED_FULL_PAGE.title}>
        <div className="business-feed-full-page__canvas">
          <div className="business-feed-full-page__wrapper">
          <header className="business-feed-full-page__header agent-hub-page__hero">
            <div className="business-feed-full-page__heading agent-hub-page__intro">
              <div className="agent-hub-page__title-block">
                <Typography variant="h1" as="h1" mb={0}>
                  {BUSINESS_FEED_FULL_PAGE.title}
                </Typography>
                <Typography
                  className="business-feed-full-page__subtitle"
                  variant="p"
                  as="p"
                  mb={0}
                  color="blackOpacity65"
                >
                  {BUSINESS_FEED_FULL_PAGE.intro}
                </Typography>
              </div>
            </div>
          </header>

          <div className="business-feed-full-page__body">
            <div className="business-feed-full-page__main">
              <ul className="business-feed-full-page__list">
                {podEntries.map((entry) => {
                  const podId = entry.pod.id ?? entry.pod.title;
                  return (
                    <li key={podId}>
                      <AgentHubPriorityPod
                        titleAs="h3"
                        showActionsMenu
                        actionsMenuPlacement="footer"
                        showAddToCopilot
                        visual={
                          podId === "v2-daily-briefing" ? (
                            <BusinessFeedBriefingCashChart />
                          ) : undefined
                        }
                        pod={entry.pod}
                        pinned={pinnedPodIds.has(podId)}
                        onTogglePin={() => togglePriorityPodPin(podId)}
                        snoozedUntil={snoozedPodReturnTimes.get(podId) ?? null}
                        onSnooze={(returnsAt) => snoozePriorityPod(podId, returnsAt)}
                        onUnsnooze={() => unsnoozePriorityPod(podId)}
                        onContinue={(prompt) => resumePodInCopilot(entry, prompt)}
                      />
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="business-feed-full-page__agents" aria-label="Agents and connectors">
              <div className="business-feed-full-page__rail-stack">
                <BusinessFeedCopilotAgentsPod />
                <BusinessFeedConnectorsPod />
              </div>
            </aside>
          </div>
          </div>
        </div>
      </div>
    </AgentHubComposerProvider>
  );
}

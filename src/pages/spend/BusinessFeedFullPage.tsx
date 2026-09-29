import { useCallback, useMemo, useState } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { AgentHubPriorityPod } from "../../components/agent-hub/AgentHubPriorityPod";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import { AgentHubComposerProvider } from "../../components/agent-hub/agentHubComposerContext";
import {
  buildBusinessFeedFullPodEntries,
  BUSINESS_FEED_FULL_PAGE,
  type BusinessFeedFullPodEntry,
} from "../../data/businessFeedFullPageData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { formatClockTime } from "../../utils/mockDates";
import { buildDeferredCopilotOpenLocationState } from "../../utils/deferredCopilotOpen";
import "../../components/agent-hub/agent-hub.css";
import "./ask-sage-copilot.css";
import "./business-feed-full-page.css";

/**
 * Business feed v2 — full-page feed (Overview For you is the compact snapshot).
 * PROTOTYPE: Agents and Connectors right rail hidden for July target — restore aside when needed.
 */
export default function BusinessFeedFullPage() {
  const navigate = useNavigate();
  const { startAgentHubTask, dismissChatIfOpen } = useAskSageCopilot();
  const [pinnedPodIds, setPinnedPodIds] = useState<ReadonlySet<string>>(() => new Set());
  const [snoozedPodReturnTimes, setSnoozedPodReturnTimes] = useState<
    ReadonlyMap<string, Date>
  >(() => new Map());

  const podEntries = useMemo(() => buildBusinessFeedFullPodEntries(), []);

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
      // PROTOTYPE: some For you CTAs are visual only (no destination yet).
      if (entry.ctaInert) {
        return;
      }

      dismissChatIfOpen();

      const pod = entry.pod;
      const podId = pod.id ?? pod.title;
      const task = {
        id: podId,
        title: pod.title,
        timestamp: formatClockTime(9, 0),
        daysAgo: 0,
        lastMessage: pod.subtitle,
        status: "attention" as const,
        workflowPrompt: prompt,
        seededWorkflowId: entry.seededWorkflowId ?? pod.seededWorkflowId,
        seededState: entry.seededState,
      };

      if (entry.routePath) {
        if (entry.openCopilot) {
          navigate(entry.routePath, {
            state: buildDeferredCopilotOpenLocationState({
              task,
              returnPath: entry.routePath,
            }),
          });
          return;
        }
        navigate(entry.routePath);
        return;
      }

      startAgentHubTask(task);
    },
    [dismissChatIfOpen, navigate, startAgentHubTask],
  );

  return (
    <AgentHubComposerProvider>
      <div className="business-feed-full-page ask-sage--feed-v3 ask-sage--feed-v4" aria-label={BUSINESS_FEED_FULL_PAGE.title}>
        <div className="business-feed-full-page__canvas">
          <div className="business-feed-full-page__wrapper">
          <header className="business-feed-full-page__header agent-hub-page__hero">
            <Link
              to={PRODUCT_SHELL_ROUTES.businessFeed}
              className="product-shell-page__back-link business-feed-full-page__back-link"
            >
              <ShellIcon icon={IconArrowLeft} size={13} />
              {BUSINESS_FEED_FULL_PAGE.backLinkLabel}
            </Link>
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

          <div className="business-feed-full-page__body business-feed-full-page__body--no-agents-rail">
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
          </div>
          </div>
        </div>
      </div>
    </AgentHubComposerProvider>
  );
}

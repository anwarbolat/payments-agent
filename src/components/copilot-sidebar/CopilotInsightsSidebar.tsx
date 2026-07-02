import { useState } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import Icon from "carbon-react/lib/components/icon";
import Button from "carbon-react/lib/components/button";
import Link from "carbon-react/lib/components/link";
import Sidebar from "carbon-react/lib/components/sidebar";
import copilotLogo from "../../assets/copilot-logo.png";
import { INSIGHT_CARDS } from "./mockData";
import { CopilotDisclaimer } from "./CopilotDisclaimer";

type CopilotInsightsSidebarProps = {
  open: boolean;
  onClose: () => void;
};

export function CopilotInsightsSidebar({ open, onClose }: CopilotInsightsSidebarProps) {
  const [dismissedInsights, setDismissedInsights] = useState<Set<number>>(new Set());
  const [feedbackGiven, setFeedbackGiven] = useState<Record<number, "yes" | "no">>({});

  return (
    <Sidebar
      open={open}
      onCancel={onClose}
      topModalOverride
      disableAutoFocus
      className="sage-copilot-sidebar"
      aria-label="Sage Copilot Insights"
      header={
        <Box className="sage-copilot-sidebar__header-brand">
          <img
            src={copilotLogo}
            alt=""
            aria-hidden="true"
            className="sage-copilot-sidebar__header-logo"
          />
          <Typography
            as="h2"
            className="sage-copilot-sidebar__header-title"
            margin={0}
          >
            Sage Copilot
          </Typography>
        </Box>
      }
      headerVariant="dark"
      headerPadding={{ p: 3 }}
    >
      <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: "100%", background: "#F4F5F6" }}>
        <div style={{ flex: 1, overflow: "auto", padding: "24px 16px" }}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            marginBottom="24px"
          >
            <Typography variant="h2" as="h2" margin={0}>
              Insights
            </Typography>
            <Button
              buttonType="tertiary"
              size="small"
              iconType="settings"
              iconPosition="before"
              aria-label="Open insights settings"
            >
              Insights settings
            </Button>
          </Box>

          {INSIGHT_CARDS.map((card, idx) =>
            dismissedInsights.has(idx) ? null : (
              <div key={idx} style={{ marginBottom: "16px" }}>
                <div className="insight-card">
                  <div className="insight-card__border" />
                  <div className="insight-card__content">
                    <Typography variant="h3" as="h3" marginBottom="8px">{card.title}</Typography>
                    {card.description.map((line, li) => (
                      <Typography key={li} variant="p" marginBottom="8px">
                        {line.bold ? <><b>{line.bold}</b> {line.rest}</> : line.rest}
                      </Typography>
                    ))}
                    {card.guidance && (
                      <Typography variant="p" marginBottom="8px">{card.guidance}</Typography>
                    )}
                    {card.link && (
                      <Box marginBottom="8px">
                        <Link href={card.link.href} target="_blank" rel="noopener noreferrer">
                          {card.link.text}
                        </Link>
                      </Box>
                    )}
                    <Box marginTop="8px">
                      <Button
                        buttonType="secondary"
                        size="small"
                        onClick={() => {
                          if (card.dismissible) {
                            setDismissedInsights((prev) => new Set(prev).add(idx));
                          }
                        }}
                      >
                        {card.action}
                      </Button>
                    </Box>
                  </div>
                </div>
                <div className="insight-card__feedback">
                  <Typography variant="small" color="var(--colorsUtilityYin065)">
                    Was this useful?
                  </Typography>
                  <button
                    className={`insight-card__feedback-btn ${feedbackGiven[idx] === "yes" ? "insight-card__feedback-btn--active" : ""}`}
                    onClick={() => setFeedbackGiven((prev) => ({ ...prev, [idx]: "yes" }))}
                    aria-label="Yes, this was useful"
                  >
                    <Icon type="like" color={feedbackGiven[idx] === "yes" ? "var(--colorsSemanticPositive500)" : "var(--colorsActionMajor500)"} />
                    <span style={{ color: "var(--colorsActionMajor500)", fontWeight: 500, fontSize: "14px" }}>Yes</span>
                  </button>
                  <button
                    className={`insight-card__feedback-btn ${feedbackGiven[idx] === "no" ? "insight-card__feedback-btn--active" : ""}`}
                    onClick={() => setFeedbackGiven((prev) => ({ ...prev, [idx]: "no" }))}
                    aria-label="No, this was not useful"
                  >
                    <Icon type="like_no" color={feedbackGiven[idx] === "no" ? "var(--colorsSemanticNegative500)" : "var(--colorsActionMajor500)"} />
                    <span style={{ color: "var(--colorsActionMajor500)", fontWeight: 500, fontSize: "14px" }}>No</span>
                  </button>
                </div>
              </div>
            )
          )}
        </div>

        <div className="insight-sidebar__footer">
          <CopilotDisclaimer />
        </div>
      </div>
    </Sidebar>
  );
}

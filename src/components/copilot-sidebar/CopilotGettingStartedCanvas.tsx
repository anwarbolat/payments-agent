import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import Button from "carbon-react/lib/components/button";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import askCopilotImage from "../../assets/ask-copilot-image.svg";
import graphDemoImage from "../../assets/graph-demo.svg";
import gridImage from "../../assets/grid-image.svg";

type CopilotGettingStartedCanvasProps = {
  isMobile: boolean;
  isFullScreen: boolean;
  chatPosition: "left" | "right";
  isCanvasLoading: boolean;
  gettingStartedPrompts: string[];
  onBackToChat: () => void;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  onSendPrompt: (label: string) => void;
};

export function CopilotGettingStartedCanvas({
  isMobile,
  isFullScreen,
  chatPosition,
  isCanvasLoading,
  gettingStartedPrompts,
  onBackToChat,
  onMinimise,
  onExpand,
  onHide,
  onSendPrompt,
}: CopilotGettingStartedCanvasProps) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        backgroundColor: isFullScreen ? "transparent" : "#F4F5F6",
        padding: isMobile
          ? "0"
          : isFullScreen
          ? 0
          : chatPosition === "left"
          ? "24px 24px 24px 0"
          : "24px 0 24px 24px",
        overflow: "hidden",
        position: isMobile ? "absolute" : "relative",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: isMobile ? 10 : 1,
      }}
    >
      {isMobile && (
        <div
          style={{
            padding: "16px 24px",
            backgroundColor: "#FFFFFF",
            borderBottom: "1px solid var(--colorsUtilityMajor100)",
            width: "100%",
          }}
        >
          <Button
            buttonType="tertiary"
            size="small"
            iconType="chevron_left"
            onClick={onBackToChat}
            aria-label="Back to chat"
          >
            Back to chat
          </Button>
        </div>
      )}
      <div
        className="sage-copilot-canvas"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          backgroundColor: "#FFFFFF",
          borderRadius: isMobile ? "0" : isFullScreen ? 0 : "12px",
          border: isMobile ? "none" : isFullScreen ? "none" : "1px solid #A3ADB5",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        <div style={{ borderBottom: "1px solid #A3ADB5" }}>
          <Box padding="24px 24px 16px" display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="8px">
            <Typography variant="h2" as="h2" margin={0}>
              Sage Copilot is your AI finance agent
            </Typography>
            {!isMobile && (
              <Box display="flex" alignItems="center" gap="8px">
                {isFullScreen ? (
                  <ButtonNext
                    variant="default"
                    variantType="subtle"
                    size="small"
                    iconType="minimise"
                    aria-label="Minimise canvas"
                    onClick={onMinimise}
                  >
                    Minimise
                  </ButtonNext>
                ) : (
                  <ButtonNext
                    variant="default"
                    variantType="subtle"
                    size="small"
                    iconType="expand"
                    aria-label="Expand canvas to full screen"
                    onClick={onExpand}
                  >
                    Expand
                  </ButtonNext>
                )}
                <ButtonNext
                  variant="default"
                  variantType="subtle"
                  size="small"
                  iconType="box_arrow_right"
                  onClick={onHide}
                  aria-label="Hide canvas"
                >
                  Hide
                </ButtonNext>
              </Box>
            )}
          </Box>
        </div>

        <Box padding="24px 24px 32px" overflow="auto" flex={1} minHeight={0}>
          {isCanvasLoading ? (
            <Box flex={1} display="flex" alignItems="center" justifyContent="center" padding="24px" role="status" aria-live="polite">
              <LoaderSpinner spinnerLabel="Working on it..." size="small" />
            </Box>
          ) : (
            <>
              <Typography variant="p" marginBottom="24px" marginTop={0} color="var(--colorsUtilityYin075)">
                Sage Copilot answers questions about your business finances—cash flow, invoices, profit, expenses, and more. Ask in plain language or try a suggestion below.
              </Typography>
              <div
                style={{
                  padding: "20px",
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--borderRadius200)",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                  marginBottom: "24px",
                }}
              >
                <Typography variant="h4" as="h4" marginBottom="8px">
                  Here&apos;s some prompts to try
                </Typography>
                <Typography variant="p" marginBottom="16px" color="var(--colorsUtilityYin065)">
                  Click one of the prompts below to generate a result.
                </Typography>
                <Box display="flex" flexWrap="wrap" gap="12px">
                  {gettingStartedPrompts.map((label) => (
                    <ButtonNext
                      key={label}
                      variant="default"
                      variantType="secondary"
                      size="small"
                      noWrap={false}
                      onClick={() => onSendPrompt(label)}
                      className="sage-copilot-getting-started-prompt"
                    >
                      {label}
                    </ButtonNext>
                  ))}
                </Box>
              </div>
              <div
                style={{
                  padding: 0,
                  overflow: "hidden",
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--borderRadius200)",
                  border: "1px solid rgba(0, 0, 0, 0.1)",
                  marginBottom: "40px",
                }}
              >
                <Box display="flex" flexDirection={isMobile ? "column" : "row"} gap={0} alignItems={isMobile ? "stretch" : "center"}>
                  <Box flex={1} minWidth={0} padding="20px">
                    <Typography variant="h4" as="h4" marginBottom="8px">
                      Ask questions and get answers
                    </Typography>
                    <Typography variant="p" margin={0} color="var(--colorsUtilityYin065)">
                      Got different questions about your business? Get answers in a simple conversation, using chat.
                    </Typography>
                  </Box>
                  <div style={{ flex: 1, minWidth: 0, maxWidth: isMobile ? "100%" : "320px", lineHeight: 0 }}>
                    <img
                      src={askCopilotImage}
                      alt="Ask Copilot a question – chat composer with add files and send controls"
                      style={{ width: "100%", height: "auto", display: "block", verticalAlign: "middle" }}
                    />
                  </div>
                </Box>
              </div>

              <Typography variant="h3" as="h3" marginBottom="8px">
                What&apos;s new?
              </Typography>
              <Typography variant="p" marginBottom="24px" color="var(--colorsUtilityYin075)">
                Explore a completely new way to interact with Sage Copilot.
              </Typography>
              <Box display="flex" flexDirection={isMobile ? "column" : "row"} gap="24px">
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: "20px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--borderRadius200)",
                    border: "1px solid rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <Typography variant="h4" as="h4" marginBottom="8px">
                    Visualise your data
                  </Typography>
                  <Typography variant="p" marginBottom="16px" color="var(--colorsUtilityYin065)">
                    Don&apos;t just view your data, see your data in new charts and graphs.
                  </Typography>
                  <img
                    src={graphDemoImage}
                    alt="Charts and graphs visualisation example"
                    style={{ width: "100%", height: "auto", display: "block", borderRadius: "var(--borderRadius200)" }}
                  />
                </div>
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: "20px",
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--borderRadius200)",
                    border: "1px solid rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <Typography variant="h4" as="h4" marginBottom="8px">
                    Ask for specific requests and view it in a table
                  </Typography>
                  <Typography variant="p" marginBottom="16px" color="var(--colorsUtilityYin065)">
                    Want to do this? Want to view that in a certain way? Just ask.
                  </Typography>
                  <img
                    src={gridImage}
                    alt="Table view example for specific requests"
                    style={{ width: "100%", height: "auto", display: "block", borderRadius: "var(--borderRadius200)" }}
                  />
                </div>
              </Box>
            </>
          )}
        </Box>
      </div>
    </div>
  );
}

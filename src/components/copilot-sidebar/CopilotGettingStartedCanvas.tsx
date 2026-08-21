import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import askCopilotImage from "../../assets/ask-copilot-image.svg";
import graphDemoImage from "../../assets/graph-demo.svg";
import gridImage from "../../assets/grid-image.svg";
import { CanvasPanelHeader } from "./CanvasPanelHeader";
import { CanvasMobileBack } from "./CanvasMobileBack";
import "./copilot-sidebar.css";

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
      className="sage-copilot-getting-started-canvas"
      data-mobile={isMobile ? "true" : "false"}
      data-fullscreen={isFullScreen ? "true" : "false"}
      data-chat-position={chatPosition}
    >
      {isMobile ? <CanvasMobileBack onBackToChat={onBackToChat} /> : null}
      <div className="sage-copilot-canvas sage-copilot-getting-started-canvas__panel">
        <CanvasPanelHeader
          title="Sage Copilot is your AI finance agent"
          isMobile={isMobile}
          isFullScreen={isFullScreen}
          onMinimise={onMinimise}
          onExpand={onExpand}
          onHide={onHide}
        />

        <div className="sage-copilot-getting-started-canvas__body">
          {isCanvasLoading ? (
            <Box
              flex={1}
              display="flex"
              alignItems="center"
              justifyContent="center"
              padding="24px"
              role="status"
              aria-live="polite"
            >
              <LoaderSpinner spinnerLabel="Working on it..." size="small" />
            </Box>
          ) : (
            <>
              <Typography variant="p" marginBottom="24px" marginTop={0} className="sage-copilot-getting-started-canvas__intro">
                Sage Copilot answers questions about your business finances—cash flow, invoices, profit, expenses, and more. Ask in plain language or try a suggestion below.
              </Typography>
              <div className="sage-copilot-getting-started-canvas__card">
                <Typography variant="h4" as="h4" marginBottom="8px" className="sage-copilot-getting-started-canvas__section-title">
                  Here&apos;s some prompts to try
                </Typography>
                <Typography
                  variant="p"
                  marginBottom="16px"
                  className="sage-copilot-getting-started-canvas__body-copy"
                >
                  Click one of the prompts below to generate a result.
                </Typography>
                <Box display="flex" flexWrap="wrap" gap="12px">
                  {gettingStartedPrompts.map((label) => (
                    <ButtonNext
                      key={label}
                      variant="default"
                      variantType="subtle"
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
              <div className="sage-copilot-getting-started-canvas__card sage-copilot-getting-started-canvas__card--flush">
                <div
                  className="sage-copilot-getting-started-canvas__section-grid"
                  data-mobile={isMobile ? "true" : "false"}
                >
                  <div className="sage-copilot-getting-started-canvas__card-inner">
                    <Typography variant="h4" as="h4" marginBottom="8px" className="sage-copilot-getting-started-canvas__section-title">
                      Ask questions and get answers
                    </Typography>
                    <Typography
                      variant="p"
                      margin={0}
                      className="sage-copilot-getting-started-canvas__body-copy"
                    >
                      Got different questions about your business? Get answers in a simple conversation, using chat.
                    </Typography>
                  </div>
                  <div
                    className="sage-copilot-getting-started-canvas__illustration"
                    data-mobile={isMobile ? "true" : "false"}
                  >
                    <img
                      src={askCopilotImage}
                      alt="Ask Copilot a question – chat composer with add files and send controls"
                    />
                  </div>
                </div>
              </div>

              <Typography variant="h3" as="h3" marginBottom="8px" className="sage-copilot-getting-started-canvas__section-title">
                What&apos;s new?
              </Typography>
              <Typography
                variant="p"
                marginBottom="24px"
                className="sage-copilot-getting-started-canvas__body-copy"
              >
                Explore a completely new way to interact with Sage Copilot.
              </Typography>
              <Box display="flex" flexDirection={isMobile ? "column" : "row"} gap="24px">
                <div className="sage-copilot-getting-started-canvas__card">
                  <Typography variant="h4" as="h4" marginBottom="8px" className="sage-copilot-getting-started-canvas__section-title">
                    Visualise your data
                  </Typography>
                  <Typography
                    variant="p"
                    marginBottom="16px"
                    className="sage-copilot-getting-started-canvas__body-copy"
                  >
                    Don&apos;t just view your data, see your data in new charts and graphs.
                  </Typography>
                  <img src={graphDemoImage} alt="Charts and graphs visualisation example" />
                </div>
                <div className="sage-copilot-getting-started-canvas__card">
                  <Typography variant="h4" as="h4" marginBottom="8px" className="sage-copilot-getting-started-canvas__section-title">
                    Ask for specific requests and view it in a table
                  </Typography>
                  <Typography
                    variant="p"
                    marginBottom="16px"
                    className="sage-copilot-getting-started-canvas__body-copy"
                  >
                    Want to do this? Want to view that in a certain way? Just ask.
                  </Typography>
                  <img src={gridImage} alt="Table view example for specific requests" />
                </div>
              </Box>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

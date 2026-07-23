import Box from "carbon-react/lib/components/box";
import Preview from "carbon-react/lib/components/preview";

type CanvasPanelHeaderSkeletonProps = {
  /** Width of the title placeholder — tune per canvas title length */
  titleWidth?: string;
  /** Ghost the status pill beside the title (sales invoice canvas) */
  showStatusPill?: boolean;
  /** Ghost the Download text button */
  showDownload?: boolean;
  /** Ghost the Listen text button (business brief canvas) */
  showListen?: boolean;
};

/**
 * Skeleton for CanvasPanelHeader — mirrors title row, optional pill, and action buttons.
 */
export function CanvasPanelHeaderSkeleton({
  titleWidth = "140px",
  showStatusPill = false,
  showDownload = false,
  showListen = false,
}: CanvasPanelHeaderSkeletonProps) {
  return (
    <div className="sage-copilot-invoice-canvas__header">
      <Box
        className="sage-copilot-canvas__header-row"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" alignItems="center" gap="8px" minWidth="0">
          <Preview loading width={titleWidth} height="17px" shape="text" />
          {showStatusPill ? (
            <Preview loading width="55px" height="20px" shape="rectangle-round" />
          ) : null}
        </Box>
        <Box display="flex" gap="4px" className="sage-copilot-canvas-skeleton__header-actions">
          {showListen ? (
            <span className="sage-copilot-canvas-skeleton__action sage-copilot-canvas-skeleton__action--text" />
          ) : null}
          {showDownload ? (
            <span className="sage-copilot-canvas-skeleton__action sage-copilot-canvas-skeleton__action--text" />
          ) : null}
          <span className="sage-copilot-canvas-skeleton__action sage-copilot-canvas-skeleton__action--icon" />
          <span className="sage-copilot-canvas-skeleton__action sage-copilot-canvas-skeleton__action--icon" />
        </Box>
      </Box>
    </div>
  );
}

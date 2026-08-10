import type { ReactNode } from "react";
import {
  IconArrowsMaximize,
  IconArrowsMinimize,
  IconDownload,
  IconLayoutSidebarRightCollapse,
} from "@tabler/icons-react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import ShellIcon from "../product-shell/ShellIcon";

export const CANVAS_ACTION_ICON_SIZE = 16;

type CanvasPanelHeaderProps = {
  title: string;
  isMobile: boolean;
  isFullScreen: boolean;
  onMinimise: () => void;
  onExpand: () => void;
  onHide: () => void;
  titleAdornment?: ReactNode;
  showDownload?: boolean;
  downloadLabel?: string;
  onDownload?: () => void;
  downloadPlacement?: "before-expand" | "after-expand";
  /** Slot for contextual actions (e.g. Listen on business health canvas) */
  extraActions?: ReactNode;
};

export function CanvasPanelHeader({
  title,
  isMobile,
  isFullScreen,
  onMinimise,
  onExpand,
  onHide,
  titleAdornment,
  showDownload = false,
  downloadLabel = "Download",
  onDownload,
  downloadPlacement = "before-expand",
  extraActions,
}: CanvasPanelHeaderProps) {
  const downloadAction = showDownload && onDownload ? (
    <ButtonNext
      variant="default"
      variantType="subtle"
      size="small"
      onClick={onDownload}
      aria-label={downloadLabel}
    >
      Download
      <ShellIcon icon={IconDownload} size={CANVAS_ACTION_ICON_SIZE} />
    </ButtonNext>
  ) : null;

  return (
    <div className="sage-copilot-invoice-canvas__header">
      <Box
        className="sage-copilot-canvas__header-row"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box display="flex" alignItems="center" gap="8px" minWidth="0">
          <Typography
            variant="h2"
            as="h2"
            margin={0}
            className="sage-copilot-canvas__title"
          >
            {title}
          </Typography>
          {titleAdornment}
        </Box>
        {!isMobile ? (
          <Box display="flex" gap="4px">
            {extraActions}
            {downloadPlacement === "before-expand" ? downloadAction : null}
            {isFullScreen ? (
              <ButtonNext
                variant="default"
                variantType="subtle"
                size="small"
                aria-label="Minimise canvas"
                onClick={onMinimise}
              >
                <ShellIcon icon={IconArrowsMinimize} size={CANVAS_ACTION_ICON_SIZE} />
              </ButtonNext>
            ) : (
              <ButtonNext
                variant="default"
                variantType="subtle"
                size="small"
                aria-label="Expand canvas to full screen"
                onClick={onExpand}
              >
                <ShellIcon icon={IconArrowsMaximize} size={CANVAS_ACTION_ICON_SIZE} />
              </ButtonNext>
            )}
            {downloadPlacement === "after-expand" ? downloadAction : null}
            <ButtonNext
              variant="default"
              variantType="subtle"
              size="small"
              onClick={onHide}
              aria-label="Hide canvas"
            >
              <ShellIcon icon={IconLayoutSidebarRightCollapse} size={CANVAS_ACTION_ICON_SIZE} />
            </ButtonNext>
          </Box>
        ) : null}
      </Box>
    </div>
  );
}

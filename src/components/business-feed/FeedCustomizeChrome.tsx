import type { DragEvent, ReactNode } from "react";
import { IconGripVertical, IconX } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";

/** Tracks which drag group is active — getData is unreliable during dragover. */
let activeCustomizeDragGroup: string | null = null;

type FeedCustomizeChromeProps = {
  active: boolean;
  label: string;
  itemId: string;
  dragGroup: string;
  draggingId: string | null;
  dragOverId: string | null;
  onDragStart: (itemId: string) => void;
  onDragOver: (itemId: string) => void;
  onDragLeave: () => void;
  onDrop: (itemId: string) => void;
  onDragEnd: () => void;
  onRemove?: () => void;
  canRemove?: boolean;
  className?: string;
  children: ReactNode;
};

export default function FeedCustomizeChrome({
  active,
  label,
  itemId,
  dragGroup,
  draggingId,
  dragOverId,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onRemove,
  canRemove = true,
  className,
  children,
}: FeedCustomizeChromeProps) {
  if (!active) {
    return <div className={className}>{children}</div>;
  }

  const isDragging = draggingId === itemId;
  const isDragOver = dragOverId === itemId && draggingId !== itemId;

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", itemId);
    activeCustomizeDragGroup = dragGroup;
    onDragStart(itemId);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (activeCustomizeDragGroup && activeCustomizeDragGroup !== dragGroup) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    onDragOver(itemId);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const fromId = event.dataTransfer.getData("text/plain") || draggingId;
    if (!fromId || fromId === itemId) {
      return;
    }
    onDrop(itemId);
  };

  const handleDragEnd = () => {
    activeCustomizeDragGroup = null;
    onDragEnd();
  };

  return (
    <div
      className={[
        "feed-customize-chrome",
        isDragging ? "feed-customize-chrome--dragging" : "",
        isDragOver ? "feed-customize-chrome--drag-over" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-feed-customize-id={itemId}
      onDragOver={handleDragOver}
      onDragLeave={onDragLeave}
      onDrop={handleDrop}
    >
      <div className="feed-customize-chrome__toolbar">
        <div
          className="feed-customize-chrome__grip"
          draggable
          role="button"
          tabIndex={0}
          aria-label={`Drag to reorder ${label}`}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <ShellIcon icon={IconGripVertical} size={16} />
        </div>
        <span className="feed-customize-chrome__label">{label}</span>
        {onRemove ? (
          <button
            type="button"
            className="feed-customize-chrome__remove"
            aria-label={`Remove ${label}`}
            disabled={!canRemove}
            onClick={onRemove}
          >
            <ShellIcon icon={IconX} size={16} />
          </button>
        ) : null}
      </div>
      <div className="feed-customize-chrome__body">{children}</div>
    </div>
  );
}

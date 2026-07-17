import { useEffect, useRef, useState } from "react";
import {
  CANVAS_SPLIT_MIN_PX,
  CHAT_COLUMN_WIDTH_CANVAS_OPEN_MAX_PX,
  CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX,
} from "./constants";

type CanvasResizeHandleProps = {
  chatColumnWidthPx: number;
  onChatColumnWidthChange: (widthPx: number) => void;
  /**
   * Which side of the canvas sits against the chat column.
   * Ask Sage always uses left; the sidebar shell may flip to right.
   */
  edge?: "left" | "right";
  disabled?: boolean;
};

/**
 * Drag handle on the canvas edge facing chat — grows/shrinks the chat column;
 * the canvas flex-fills whatever space remains (like resizing a Figma frame).
 */
export function CanvasResizeHandle({
  chatColumnWidthPx,
  onChatColumnWidthChange,
  edge = "left",
  disabled = false,
}: CanvasResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    startX: number;
    startWidth: number;
    rowWidth: number;
  } | null>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const deltaX = event.clientX - drag.startX;
      const signedDelta = edge === "left" ? deltaX : -deltaX;
      const maxForCanvas = Math.max(
        CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX,
        drag.rowWidth - CANVAS_SPLIT_MIN_PX
      );
      const nextWidth = Math.min(
        CHAT_COLUMN_WIDTH_CANVAS_OPEN_MAX_PX,
        Math.max(
          CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX,
          Math.min(maxForCanvas, drag.startWidth + signedDelta)
        )
      );
      onChatColumnWidthChange(nextWidth);
    };

    const endDrag = () => {
      dragRef.current = null;
      setIsDragging(false);
      document.body.classList.remove("sage-copilot-canvas-resizing");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      document.body.classList.remove("sage-copilot-canvas-resizing");
    };
  }, [edge, isDragging, onChatColumnWidthChange]);

  if (disabled) return null;

  return (
    <button
      type="button"
      className={[
        "sage-copilot-canvas-resize-handle",
        `sage-copilot-canvas-resize-handle--${edge}`,
        isDragging ? "sage-copilot-canvas-resize-handle--dragging" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-label="Resize canvas"
      aria-orientation="vertical"
      aria-valuenow={Math.round(chatColumnWidthPx)}
      aria-valuemin={CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX}
      aria-valuemax={CHAT_COLUMN_WIDTH_CANVAS_OPEN_MAX_PX}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const row = event.currentTarget.closest(
          ".ask-sage__chat-row, .sage-copilot-chat-row, [data-copilot-chat-row]"
        );
        const rowWidth =
          row instanceof HTMLElement ? row.getBoundingClientRect().width : window.innerWidth;
        dragRef.current = {
          startX: event.clientX,
          startWidth: chatColumnWidthPx,
          rowWidth,
        };
        setIsDragging(true);
        document.body.classList.add("sage-copilot-canvas-resizing");
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 32 : 16;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onChatColumnWidthChange(
            Math.max(
              CHAT_COLUMN_WIDTH_CANVAS_OPEN_MIN_PX,
              chatColumnWidthPx - (edge === "left" ? step : -step)
            )
          );
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          onChatColumnWidthChange(
            Math.min(
              CHAT_COLUMN_WIDTH_CANVAS_OPEN_MAX_PX,
              chatColumnWidthPx + (edge === "left" ? step : -step)
            )
          );
        }
      }}
    />
  );
}

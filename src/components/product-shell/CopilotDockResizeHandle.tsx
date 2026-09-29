import { useEffect, useRef, useState } from "react";

export const COPILOT_DOCK_WIDTH_DEFAULT_PX = 320;
export const COPILOT_DOCK_WIDTH_MIN_PX = 280;
export const COPILOT_DOCK_WIDTH_MAX_PX = 640;

type CopilotDockResizeHandleProps = {
  widthPx: number;
  onWidthChange: (widthPx: number) => void;
};

/**
 * Drag handle on the left edge of the docked Copilot rail —
 * like grabbing the edge of a Figma frame to change its width.
 */
export default function CopilotDockResizeHandle({
  widthPx,
  onWidthChange,
}: CopilotDockResizeHandleProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startWidth: number } | null>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      // Dragging left grows the dock (it sits on the right).
      const nextWidth = Math.round(
        Math.min(
          COPILOT_DOCK_WIDTH_MAX_PX,
          Math.max(COPILOT_DOCK_WIDTH_MIN_PX, drag.startWidth - (event.clientX - drag.startX)),
        ),
      );
      onWidthChange(nextWidth);
    };

    const endDrag = () => {
      dragRef.current = null;
      setIsDragging(false);
      document.body.classList.remove("product-shell-copilot-dock-resizing");
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      document.body.classList.remove("product-shell-copilot-dock-resizing");
    };
  }, [isDragging, onWidthChange]);

  return (
    <button
      type="button"
      className={`product-shell-copilot-dock-resize${
        isDragging ? " product-shell-copilot-dock-resize--dragging" : ""
      }`}
      aria-label="Resize Copilot"
      aria-orientation="vertical"
      aria-valuenow={Math.round(widthPx)}
      aria-valuemin={COPILOT_DOCK_WIDTH_MIN_PX}
      aria-valuemax={COPILOT_DOCK_WIDTH_MAX_PX}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        dragRef.current = {
          startX: event.clientX,
          startWidth: widthPx,
        };
        setIsDragging(true);
        document.body.classList.add("product-shell-copilot-dock-resizing");
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 32 : 16;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          onWidthChange(Math.min(COPILOT_DOCK_WIDTH_MAX_PX, widthPx + step));
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          onWidthChange(Math.max(COPILOT_DOCK_WIDTH_MIN_PX, widthPx - step));
        }
      }}
    />
  );
}

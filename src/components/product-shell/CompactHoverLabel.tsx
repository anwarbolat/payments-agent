import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type ReactElement,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import "./compact-hover-label.css";

type CompactHoverLabelProps = {
  /** Short label — same copy as data-compact-label on nav icons */
  label: string;
  /** Single focusable/hoverable control (button, link, etc.) */
  children: ReactElement<{
    ref?: Ref<HTMLElement>;
    onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
    onMouseLeave?: (event: MouseEvent<HTMLElement>) => void;
    onFocus?: (event: FocusEvent<HTMLElement>) => void;
    onBlur?: (event: FocusEvent<HTMLElement>) => void;
    "aria-describedby"?: string;
  }>;
  /** Prefer above the control (message actions); header/nav sit below */
  placement?: "top" | "bottom";
};

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (value: T | null) => {
    refs.forEach((ref) => {
      if (typeof ref === "function") {
        ref(value);
      } else if (ref && typeof ref === "object") {
        (ref as { current: T | null }).current = value;
      }
    });
  };
}

/**
 * Same visual language as icons-only nav / header `[data-compact-label]` hints,
 * portaled to `document.body` so scroll containers cannot clip the label.
 */
export default function CompactHoverLabel({
  label,
  children,
  placement = "top",
}: CompactHoverLabelProps) {
  const triggerRef = useRef<HTMLElement | null>(null);
  const labelId = useId();
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({});
  const showTimeoutRef = useRef<number | null>(null);
  const hideTimeoutRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (showTimeoutRef.current !== null) {
      window.clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }
    if (hideTimeoutRef.current !== null) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  }, []);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const gap = 8;
    setStyle({
      left: rect.left + rect.width / 2,
      top: placement === "top" ? rect.top - gap : rect.bottom + gap,
      transform:
        placement === "top"
          ? "translate(-50%, -100%)"
          : "translate(-50%, 0)",
    });
  }, [placement]);

  const show = useCallback(() => {
    clearTimers();
    showTimeoutRef.current = window.setTimeout(() => {
      updatePosition();
      setOpen(true);
    }, 40);
  }, [clearTimers, updatePosition]);

  const hide = useCallback(() => {
    clearTimers();
    hideTimeoutRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 40);
  }, [clearTimers]);

  useEffect(() => {
    if (!open) {
      return;
    }
    updatePosition();
    const onReposition = () => updatePosition();
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
    };
  }, [open, updatePosition]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const child = cloneElement(children, {
    ref: mergeRefs(triggerRef, children.props.ref),
    onMouseEnter: (event: MouseEvent<HTMLElement>) => {
      children.props.onMouseEnter?.(event);
      show();
    },
    onMouseLeave: (event: MouseEvent<HTMLElement>) => {
      children.props.onMouseLeave?.(event);
      hide();
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      children.props.onFocus?.(event);
      show();
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      children.props.onBlur?.(event);
      hide();
    },
    "aria-describedby": open ? labelId : children.props["aria-describedby"],
  });

  return (
    <>
      {child}
      {open && typeof document !== "undefined"
        ? createPortal(
            <span
              id={labelId}
              role="tooltip"
              className={`product-shell-compact-hover-label product-shell-compact-hover-label--${placement}`}
              style={style}
            >
              {label}
            </span>,
            document.body,
          )
        : null}
    </>
  );
}

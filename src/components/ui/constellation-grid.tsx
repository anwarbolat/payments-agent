import { useEffect, useRef } from "react";
import "./constellation-grid.css";

type ConstellationTone = "light" | "dark";

type ConstellationGridProps = {
  className?: string;
  tone?: ConstellationTone;
  /** Stronger lines and nodes — for feed hero overlays on busy backgrounds */
  visibility?: "default" | "strong" | "hero";
};

type GridNode = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  radius: number;
  pulse: number;
  row: number;
  column: number;
};

type RgbTriplet = readonly [number, number, number];

function hexChannelToRgb(hex: string): RgbTriplet | null {
  const normalized = hex.trim().replace("#", "").slice(0, 6);
  if (normalized.length !== 6) return null;

  return [
    Number.parseInt(normalized.slice(0, 2), 16),
    Number.parseInt(normalized.slice(2, 4), 16),
    Number.parseInt(normalized.slice(4, 6), 16),
  ];
}

function readAiGradientRgb(root: HTMLElement): RgbTriplet[] {
  const style = getComputedStyle(root);
  const stops = [1, 2, 3]
    .map((index) => {
      const modeStop = hexChannelToRgb(style.getPropertyValue(`--mode-color-ai-stop-${index}`));
      if (modeStop) return modeStop;
      const sageStop = style.getPropertyValue(`--sage-ai-stop-${index}`).trim();
      return hexChannelToRgb(sageStop);
    })
    .filter((value): value is RgbTriplet => value !== null);

  return stops.length === 3 ? stops : [[19, 160, 56], [0, 180, 170], [108, 65, 242]];
}

export default function ConstellationGrid({
  className = "",
  tone = "light",
  visibility = "default",
}: ConstellationGridProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const copilotColours = readAiGradientRgb(root);
    const colourForNode = (node: GridNode) =>
      copilotColours[(node.row * 2 + node.column) % copilotColours.length];
    const visibilityBoost =
      visibility === "hero" ? 3.25 : visibility === "strong" ? 2.15 : 1;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = {
      x: -1_000,
      y: -1_000,
      previousX: -1_000,
      previousY: -1_000,
      speed: 0,
      radius: 190,
    };

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let columns = 0;
    let rows = 0;
    let nodes: GridNode[] = [];
    let lastTime = performance.now();

    const initialiseNodes = () => {
      const spacing = Math.max(82, Math.min(108, width / 13));
      columns = Math.ceil(width / spacing) + 2;
      rows = Math.ceil(height / spacing) + 2;
      nodes = [];

      for (let column = 0; column < columns; column += 1) {
        for (let row = 0; row < rows; row += 1) {
          const baseX = (column - 0.5) * spacing;
          const baseY = (row - 0.5) * spacing;
          const seed = ((column + 1) * 37 + (row + 1) * 61) % 97;

          nodes.push({
            x: baseX,
            y: baseY,
            vx: 0,
            vy: 0,
            baseX,
            baseY,
            radius: 1 + (seed % 4) * 0.18,
            pulse: (seed / 97) * Math.PI * 2,
            row,
            column,
          });
        }
      }
    };

    const resize = () => {
      const bounds = root.getBoundingClientRect();
      const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * devicePixelRatio);
      canvas.height = Math.round(height * devicePixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      initialiseNodes();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const bounds = root.getBoundingClientRect();
      const isInside =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom;

      if (!isInside) {
        mouse.x = -1_000;
        mouse.y = -1_000;
        return;
      }

      mouse.x = event.clientX - bounds.left;
      mouse.y = event.clientY - bounds.top;
    };

    const drawConnection = (node: GridNode, neighbour: GridNode) => {
      const [red, green, blue] = colourForNode(node);
      const displacement = Math.hypot(node.x - node.baseX, node.y - node.baseY);
      const alpha =
        ((tone === "dark" ? 0.115 : 0.075) + Math.min(displacement / 520, 0.045)) *
        visibilityBoost;

      context.strokeStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
      context.lineWidth = 0.75;
      context.beginPath();
      context.moveTo(node.x, node.y);
      context.lineTo(neighbour.x, neighbour.y);
      context.stroke();
    };

    const render = (now: number) => {
      const deltaTime = Math.min((now - lastTime) / 1_000, 0.04);
      lastTime = now;
      context.clearRect(0, 0, width, height);

      const pointerVelocity = Math.hypot(
        mouse.x - mouse.previousX,
        mouse.y - mouse.previousY,
      );
      mouse.speed += (Math.min(pointerVelocity, 36) - mouse.speed) * 0.12;
      mouse.previousX = mouse.x;
      mouse.previousY = mouse.y;

      nodes.forEach((node) => {
        node.pulse += deltaTime * 0.42;

        if (!reducedMotion) {
          const deltaX = mouse.x - node.x;
          const deltaY = mouse.y - node.y;
          const distance = Math.hypot(deltaX, deltaY);

          if (distance < mouse.radius && distance > 0) {
            const proximity = 1 - distance / mouse.radius;
            const force = proximity * (135 + mouse.speed * 7);
            node.vx -= (deltaX / distance) * force * deltaTime;
            node.vy -= (deltaY / distance) * force * deltaTime;
          }

          node.vx += (node.baseX - node.x) * 11 * deltaTime;
          node.vy += (node.baseY - node.y) * 11 * deltaTime;
          const damping = Math.pow(0.08, deltaTime);
          node.vx *= damping;
          node.vy *= damping;
          node.x += node.vx * deltaTime;
          node.y += node.vy * deltaTime;
        }
      });

      nodes.forEach((node, index) => {
        const right = node.column + 1 < columns ? nodes[index + rows] : undefined;
        const below = node.row + 1 < rows ? nodes[index + 1] : undefined;
        const diagonal =
          (node.row + node.column) % 3 === 0 && right && node.row + 1 < rows
            ? nodes[index + rows + 1]
            : undefined;

        if (right) drawConnection(node, right);
        if (below) drawConnection(node, below);
        if (diagonal) drawConnection(node, diagonal);
      });

      nodes.forEach((node) => {
        const [red, green, blue] = colourForNode(node);
        const distanceToPointer = Math.hypot(mouse.x - node.x, mouse.y - node.y);
        const proximity = Math.max(0, 1 - distanceToPointer / mouse.radius);
        const pulse = Math.sin(node.pulse) * 0.018;
        const alpha =
          ((tone === "dark" ? 0.29 : 0.2) + pulse + proximity * 0.28) * visibilityBoost;
        const radius = node.radius + proximity * 0.82;

        context.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        context.beginPath();
        context.arc(node.x, node.y, radius, 0, Math.PI * 2);
        context.fill();
      });

      if (!reducedMotion) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) render(performance.now());
    });

    resize();
    resizeObserver.observe(root);
    if (!reducedMotion) window.addEventListener("pointermove", handlePointerMove, { passive: true });
    render(performance.now());

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [tone, visibility]);

  return (
    <div
      ref={rootRef}
      className={`constellation-grid constellation-grid--${tone} ${className}`.trim()}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="constellation-grid__canvas" />
    </div>
  );
}

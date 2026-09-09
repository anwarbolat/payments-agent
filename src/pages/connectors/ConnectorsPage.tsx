import { forwardRef, useEffect, useRef } from "react";
import Typography from "carbon-react/lib/components/typography";
import {
  IconBolt,
  IconBrandGoogleDrive,
  IconBrandMessenger,
  IconBrandNotion,
  IconBrandWhatsapp,
  IconFileText,
  type Icon,
} from "@tabler/icons-react";
import AnimatedBeam from "../../components/connectors/AnimatedBeam";
import ConnectorCatalogue from "../../components/connectors/ConnectorCatalogue";
import ShellIcon from "../../components/product-shell/ShellIcon";
import ConstellationGrid from "../../components/ui/constellation-grid";
import "../../components/agent-hub/agent-hub.css";
import "./connectors.css";

type ConnectorNodeProps = {
  icon: Icon;
  label: string;
  position: string;
};

const ConnectorNode = forwardRef<HTMLDivElement, ConnectorNodeProps>(
  ({ icon, label, position }, ref) => (
    <div
      ref={ref}
      className={`connectors-network__node connectors-network__node--${position}`}
      aria-label={label}
      role="img"
    >
      <ShellIcon icon={icon} size={24} />
      <span>{label}</span>
    </div>
  ),
);

ConnectorNode.displayName = "ConnectorNode";

export default function ConnectorsPage() {
  const workspaceRef = useRef<HTMLElement>(null);
  const networkRef = useRef<HTMLDivElement>(null);
  const driveRef = useRef<HTMLDivElement>(null);
  const docsRef = useRef<HTMLDivElement>(null);
  const notionRef = useRef<HTMLDivElement>(null);
  const sageRef = useRef<HTMLDivElement>(null);
  const automationRef = useRef<HTMLDivElement>(null);
  const whatsappRef = useRef<HTMLDivElement>(null);
  const messengerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let animationFrame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;
    let pointerWeight = 0;
    let pointerActiveUntil = 0;
    let currentX = 0;
    let currentY = 0;
    let velocityX = 0;
    let velocityY = 0;
    let previousTime = performance.now();

    const renderOrbPosition = (time: number) => {
      const frameScale = Math.min((time - previousTime) / (1000 / 60), 2);
      previousTime = time;

      const idleX = Math.sin(time * 0.00011) * 0.46 + Math.sin(time * 0.000037 + 1.4) * 0.14;
      const idleY = Math.cos(time * 0.00009 + 0.7) * 0.4 + Math.sin(time * 0.000043) * 0.12;
      const desiredPointerWeight = time < pointerActiveUntil ? 1 : 0;
      pointerWeight += (desiredPointerWeight - pointerWeight) * 0.035 * frameScale;

      const targetX = idleX * (1 - pointerWeight) + pointerX * pointerWeight;
      const targetY = idleY * (1 - pointerWeight) + pointerY * pointerWeight;

      velocityX += (targetX - currentX) * 0.022 * frameScale;
      velocityY += (targetY - currentY) * 0.022 * frameScale;
      velocityX *= Math.pow(0.9, frameScale);
      velocityY *= Math.pow(0.9, frameScale);
      currentX += velocityX * frameScale;
      currentY += velocityY * frameScale;

      workspace.style.setProperty("--connectors-orb-x", `${currentX * 86}px`);
      workspace.style.setProperty("--connectors-orb-y", `${currentY * 62}px`);
      workspace.style.setProperty("--connectors-orb-x-far", `${currentX * 122}px`);
      workspace.style.setProperty("--connectors-orb-y-far", `${currentY * 88}px`);
      workspace.style.setProperty("--connectors-orb-x-reverse", `${currentX * -56}px`);
      workspace.style.setProperty("--connectors-orb-y-reverse", `${currentY * -40}px`);

      animationFrame = window.requestAnimationFrame(renderOrbPosition);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const bounds = workspace.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      pointerActiveUntil = performance.now() + 1400;
    };

    const resetOrbPosition = () => {
      pointerActiveUntil = 0;
    };

    workspace.addEventListener("pointermove", handlePointerMove, { passive: true });
    workspace.addEventListener("pointerleave", resetOrbPosition);
    animationFrame = window.requestAnimationFrame(renderOrbPosition);

    return () => {
      workspace.removeEventListener("pointermove", handlePointerMove);
      workspace.removeEventListener("pointerleave", resetOrbPosition);
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div className="connectors-page" aria-label="Connectors">
      <div className="connectors-page__content">
      <header className="connectors-page__header agent-hub-page__hero">
        <div className="connectors-page__heading agent-hub-page__intro">
          <div className="agent-hub-page__title-block">
            <Typography variant="h1" as="h1" mb={0}>
              Connect your tools to Sage
            </Typography>
            <Typography
              className="connectors-page__subtitle"
              variant="p"
              as="p"
              mb={0}
              color="blackOpacity65"
            >
              Explore how familiar services can feed information into one Sage workspace.
            </Typography>
          </div>
        </div>
      </header>

      <section ref={workspaceRef} className="connectors-page__workspace" aria-labelledby="connector-map-title">
        <span className="connectors-page__orb connectors-page__orb--green" aria-hidden />
        <span className="connectors-page__orb connectors-page__orb--violet" aria-hidden />
        <span className="connectors-page__orb connectors-page__orb--teal" aria-hidden />
        <ConstellationGrid />

        <div className="connectors-page__workspace-copy">
          <Typography variant="h2" as="h2" id="connector-map-title" m={0}>
            Your connected workspace
          </Typography>
          <Typography
            className="connectors-page__workspace-description"
            variant="p"
            as="p"
            m={0}
          >
            Bring documents, messages and automated workflows together around your business.
          </Typography>
        </div>

        <div
          ref={networkRef}
          className="connectors-network"
          aria-label="Illustrative map of services connecting to Sage"
        >
          <ConnectorNode ref={driveRef} icon={IconBrandGoogleDrive} label="Google Drive" position="top-left" />
          <ConnectorNode ref={docsRef} icon={IconFileText} label="Google Docs" position="top-right" />
          <ConnectorNode ref={notionRef} icon={IconBrandNotion} label="Notion" position="middle-left" />

          <div ref={sageRef} className="connectors-network__hub" aria-label="Sage" role="img">
            <img src="/sage-logo-brilliant-green.png" alt="" />
          </div>

          <ConnectorNode ref={automationRef} icon={IconBolt} label="Automation" position="middle-right" />
          <ConnectorNode ref={whatsappRef} icon={IconBrandWhatsapp} label="WhatsApp" position="bottom-left" />
          <ConnectorNode ref={messengerRef} icon={IconBrandMessenger} label="Messenger" position="bottom-right" />

          <AnimatedBeam containerRef={networkRef} fromRef={driveRef} toRef={sageRef} curvature={-36} />
          <AnimatedBeam containerRef={networkRef} fromRef={notionRef} toRef={sageRef} pulseDelay="short" />
          <AnimatedBeam containerRef={networkRef} fromRef={whatsappRef} toRef={sageRef} curvature={36} pulseDelay="long" />
          <AnimatedBeam containerRef={networkRef} fromRef={docsRef} toRef={sageRef} curvature={-36} reverse pulseDelay="long" />
          <AnimatedBeam containerRef={networkRef} fromRef={automationRef} toRef={sageRef} reverse />
          <AnimatedBeam containerRef={networkRef} fromRef={messengerRef} toRef={sageRef} curvature={36} reverse pulseDelay="short" />
        </div>

      </section>

      <ConnectorCatalogue />
      </div>
    </div>
  );
}

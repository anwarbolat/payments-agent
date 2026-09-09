import { useEffect, useRef, useState } from "react";
import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import { Tile } from "carbon-react/lib/components/tile";
import Typography from "carbon-react/lib/components/typography";
import {
  filterSageBuiltAgents,
  SAGE_BUILT_AGENT_DOMAINS,
  SAGE_BUILT_AGENTS,
  type SageBuiltAgent,
} from "../../data/sageBuiltAgentsData";

type SetupStatus = "available" | "setting-up" | "ready";

type SageBuiltAgentCardProps = {
  agent: SageBuiltAgent;
  status: SetupStatus;
  onSetUp: (agent: SageBuiltAgent) => void;
};

function SageBuiltAgentCard({ agent, status, onSetUp }: SageBuiltAgentCardProps) {
  const descriptionId = `${agent.id}-description`;
  const buttonLabel =
    status === "setting-up"
      ? `Setting up ${agent.name}`
      : status === "ready"
        ? `${agent.name} ready`
        : `Set up ${agent.name}`;

  return (
    <li className="agents-catalogue-card">
      <Tile
        orientation="horizontal"
        variant="tile"
        borderWidth="borderWidth100"
        roundness="default"
        width="100%"
        p={2}
        m={0}
      >
        <Box
          className="agents-catalogue-card__layout"
          display="grid"
          alignItems="center"
          gap={2}
          minWidth={0}
        >
          <span className="agents-catalogue-card__image-wrap" aria-hidden>
            <img
              className="agents-catalogue-card__image"
              src={agent.imageSrc}
              alt=""
              width={48}
              height={48}
            />
          </span>
          <Box
            className="agents-catalogue-card__copy"
            display="flex"
            flexDirection="column"
            gap={0}
            minWidth={0}
          >
            <Typography variant="strong" as="h3" m={0}>
              {agent.name}
            </Typography>
            <Typography variant="p" size="M" tint="alt" as="p" id={descriptionId} m={0}>
              {agent.description}
            </Typography>
          </Box>
          <ButtonNext
            variantType="tertiary"
            size="small"
            disabled={status !== "available"}
            aria-label={buttonLabel}
            aria-describedby={descriptionId}
            onClick={() => onSetUp(agent)}
          >
            {status === "setting-up" ? (
              <span className="agents-catalogue-card__setting-up">
                <LoaderSpinner
                  spinnerLabel={`Setting up ${agent.name}`}
                  showSpinnerLabel={false}
                  size="small"
                />
                Setting up
              </span>
            ) : status === "ready" ? (
              "Ready"
            ) : (
              "Set up"
            )}
          </ButtonNext>
        </Box>
      </Tile>
    </li>
  );
}

type SageBuiltAgentsCatalogueProps = {
  searchQuery: string;
};

export default function SageBuiltAgentsCatalogue({ searchQuery }: SageBuiltAgentsCatalogueProps) {
  const [setupStatus, setSetupStatus] = useState<Record<string, SetupStatus>>({});
  const timers = useRef<number[]>([]);
  const filteredAgents = filterSageBuiltAgents(SAGE_BUILT_AGENTS, searchQuery);
  const domainOrder = SAGE_BUILT_AGENT_DOMAINS.map((domain) => domain.id);
  const orderedAgents = [...filteredAgents].sort(
    (left, right) => domainOrder.indexOf(left.domain) - domainOrder.indexOf(right.domain),
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const setUpAgent = (agent: SageBuiltAgent) => {
    // PROTOTYPE: simulated agent setup — replace with real configuration flow.
    setSetupStatus((current) => ({ ...current, [agent.id]: "setting-up" }));

    const timer = window.setTimeout(() => {
      setSetupStatus((current) => ({ ...current, [agent.id]: "ready" }));
    }, 1200);
    timers.current.push(timer);
  };

  if (orderedAgents.length === 0) {
    return (
      <div className="agents-page__empty">
        <Typography variant="h3" as="h2" mb={1}>
          No Sage agents match your search
        </Typography>
        <Typography variant="p" as="p" m={0} className="agents-page__empty-description">
          Try a different keyword or browse all potential agents by Sage.
        </Typography>
      </div>
    );
  }

  return (
    <section className="agents-catalogue" aria-label="Sage built agents">
      <Box as="ul" className="agents-catalogue__grid" display="grid" gap={3}>
        {orderedAgents.map((agent) => (
          <SageBuiltAgentCard
            key={agent.id}
            agent={agent}
            status={setupStatus[agent.id] ?? "available"}
            onSetUp={setUpAgent}
          />
        ))}
      </Box>

      <Typography
        className="agents-catalogue__status"
        variant="p"
        as="p"
        role="status"
        aria-live="polite"
        m={0}
      >
        {Object.entries(setupStatus).find(([, status]) => status === "ready")
          ? "Agent added to this prototype workspace."
          : ""}
      </Typography>
    </section>
  );
}

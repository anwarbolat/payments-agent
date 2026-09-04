import { useEffect, useRef, useState } from "react";
import Box from "carbon-react/lib/components/box";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import { Tile } from "carbon-react/lib/components/tile";
import Typography from "carbon-react/lib/components/typography";
import ConnectorBrandIcon from "./ConnectorBrandIcon";
import {
  CONNECTOR_CATALOGUE_ITEMS,
  CONNECTOR_CATALOGUE_TOTAL,
  type ConnectorCatalogueItem,
} from "../../data/connectorCatalogueData";

type ConnectionStatus = "available" | "connecting" | "connected";

function ConnectorCatalogueCard({
  connector,
  status,
  onConnect,
}: {
  connector: ConnectorCatalogueItem;
  status: ConnectionStatus;
  onConnect: (connector: ConnectorCatalogueItem) => void;
}) {
  const descriptionId = `${connector.id}-description`;
  const buttonLabel =
    status === "connecting"
      ? `Connecting ${connector.name}`
      : status === "connected"
        ? `${connector.name} connected`
        : `Connect ${connector.name}`;

  return (
    <li className="connector-catalogue-card">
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
          className="connector-catalogue-card__layout"
          display="grid"
          alignItems="center"
          gap={2}
          minWidth={0}
        >
          <span className="connector-catalogue-card__logo" aria-hidden>
            <ConnectorBrandIcon
              brandSlug={connector.brandSlug}
              fallbackIcon={connector.fallbackIcon}
              size={28}
              color={connector.brandColor}
              title={connector.name}
            />
          </span>
          <Box
            className="connector-catalogue-card__copy"
            display="flex"
            flexDirection="column"
            gap={0}
            minWidth={0}
          >
            <Typography variant="strong" as="h3" m={0}>
              {connector.name}
            </Typography>
            <Typography variant="p" size="M" tint="alt" as="p" id={descriptionId} m={0}>
              {connector.description}
            </Typography>
          </Box>
          <ButtonNext
            variantType="tertiary"
            size="small"
            disabled={status !== "available"}
            aria-label={buttonLabel}
            aria-describedby={descriptionId}
            onClick={() => onConnect(connector)}
          >
            {status === "connecting" ? (
              <span className="connector-catalogue-card__connecting">
                <LoaderSpinner
                  spinnerLabel={`Connecting ${connector.name}`}
                  showSpinnerLabel={false}
                  size="small"
                />
                Connecting
              </span>
            ) : status === "connected" ? (
              "Connected"
            ) : (
              "Connect"
            )}
          </ButtonNext>
        </Box>
      </Tile>
    </li>
  );
}

export default function ConnectorCatalogue() {
  const [connectionStatus, setConnectionStatus] = useState<Record<string, ConnectionStatus>>({});
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const connectService = (connector: ConnectorCatalogueItem) => {
    // PROTOTYPE: simulated provider authorisation; replace with the real OAuth flow.
    // Onboarding-4 sent Stripe into /onboarding/copilot — that journey is not on this branch.
    setConnectionStatus((current) => ({ ...current, [connector.id]: "connecting" }));

    const timer = window.setTimeout(() => {
      setConnectionStatus((current) => ({ ...current, [connector.id]: "connected" }));
    }, 1200);
    timers.current.push(timer);
  };

  return (
    <section className="connector-catalogue" aria-labelledby="connector-catalogue-title">
      <Box display="flex" flexDirection="column" gap={1}>
        <Typography variant="section-heading" as="h2" id="connector-catalogue-title" m={0}>
          Available to connect <span>· {CONNECTOR_CATALOGUE_TOTAL}</span>
        </Typography>
        <Typography
          className="connector-catalogue__summary"
          variant="p"
          size="M"
          tint="alt"
          as="p"
          m={0}
        >
          Showing {CONNECTOR_CATALOGUE_ITEMS.length} featured integrations from the catalogue.
        </Typography>
      </Box>

      <Box as="ul" className="connector-catalogue__grid" display="grid" gap={3}>
        {CONNECTOR_CATALOGUE_ITEMS.map((connector) => (
          <ConnectorCatalogueCard
            key={connector.id}
            connector={connector}
            status={connectionStatus[connector.id] ?? "available"}
            onConnect={connectService}
          />
        ))}
      </Box>

      <section className="connector-catalogue__mcp" aria-labelledby="mcp-servers-title">
        <Typography variant="section-heading" as="h2" id="mcp-servers-title" m={0}>
          MCP servers <span>· 0</span>
        </Typography>
        <Tile
          orientation="horizontal"
          variant="grey"
          borderWidth="borderWidth100"
          roundness="default"
          width="100%"
          p={3}
          m={0}
        >
          <Typography variant="p" size="M" tint="alt" as="p" m={0}>
            No MCP servers connected yet. Connect one to bring an external tool into the room.
          </Typography>
        </Tile>
      </section>

      <Typography
        className="connector-catalogue__status"
        variant="p"
        as="p"
        role="status"
        aria-live="polite"
        m={0}
      >
        {Object.entries(connectionStatus).find(([, status]) => status === "connected")
          ? "Connection added to this prototype workspace."
          : ""}
      </Typography>
    </section>
  );
}

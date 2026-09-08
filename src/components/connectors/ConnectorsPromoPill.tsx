import { Link } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowRight } from "@tabler/icons-react";
import {
  CONNECTOR_CATALOGUE_ITEMS,
  type ConnectorCatalogueItem,
} from "../../data/connectorCatalogueData";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import ShellIcon from "../product-shell/ShellIcon";
import ConnectorBrandIcon from "./ConnectorBrandIcon";
import "./connectors-promo-pill.css";

const PROMO_CONNECTOR_IDS = ["gmail", "slack", "google-calendar"] as const;

const promoConnectors = PROMO_CONNECTOR_IDS.map((id) =>
  CONNECTOR_CATALOGUE_ITEMS.find((item) => item.id === id),
).filter((item): item is ConnectorCatalogueItem => item !== undefined);

export default function ConnectorsPromoPill() {
  return (
    <Link
      to={PRODUCT_SHELL_ROUTES.connectors}
      className="connectors-promo-pill"
      aria-label="Connect all your tools — go to Connectors"
    >
      <span className="connectors-promo-pill__icons" aria-hidden>
        {promoConnectors.map((connector) => (
          <span key={connector.id} className="connectors-promo-pill__icon">
            <ConnectorBrandIcon
              brandSlug={connector.brandSlug}
              fallbackIcon={connector.fallbackIcon}
              size={14}
              color={connector.brandColor}
              title={connector.name}
            />
          </span>
        ))}
      </span>
      <Typography
        className="connectors-promo-pill__label"
        variant="p"
        size="M"
        as="span"
        mb={0}
      >
        Connect all your tools
      </Typography>
      <ShellIcon
        icon={IconArrowRight}
        size={16}
        strokeWidth={1.75}
        className="connectors-promo-pill__arrow"
      />
    </Link>
  );
}

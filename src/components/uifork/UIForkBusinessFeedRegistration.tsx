import { ForkedComponent, type VersionsType } from "uifork";
import { VERSIONS } from "../../pages/spend/BusinessFeed.versions";

function UIForkRegistrationPlaceholder() {
  return null;
}

const REGISTRATION_VERSIONS = Object.fromEntries(
  Object.entries(VERSIONS).map(([versionId, version]) => [
    versionId,
    {
      render: UIForkRegistrationPlaceholder,
      label: version.label,
    },
  ]),
) as VersionsType;

/**
 * Keeps the app-level BusinessFeed versions available to UIFork on routes that
 * do not render BusinessFeed itself. The registered versions intentionally
 * render nothing; selecting one still updates UIFork's shared local-storage key.
 */
export default function UIForkBusinessFeedRegistration() {
  return (
    <ForkedComponent
      id="BusinessFeed"
      versions={REGISTRATION_VERSIONS}
      props={{}}
    />
  );
}

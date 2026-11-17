import { ForkedComponent, type VersionsType } from "uifork";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { VERSIONS } from "../../pages/spend/HelpInCopilot.versions";

/**
 * Keeps the Copilot Help variants available in UIFork before the chat panel
 * opens. The real chat takes over the same component ID once it is visible.
 */
const registryVersions: VersionsType = Object.fromEntries(
  Object.entries(VERSIONS).map(([versionId, version]) => [
    versionId,
    { label: version.label, render: () => null },
  ]),
);

export default function CopilotHelpVariantsRegistry() {
  const { view } = useAskSageCopilot();

  if (view === "chat") return null;

  return (
    <ForkedComponent
      id="HelpInCopilot"
      versions={registryVersions}
      props={{}}
    />
  );
}

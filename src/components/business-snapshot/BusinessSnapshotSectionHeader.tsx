import Typography from "carbon-react/lib/components/typography";
import BusinessSnapshotWidgetMenu from "./BusinessSnapshotWidgetMenu";

type BusinessSnapshotSectionHeaderProps = {
  id: string;
  title: string;
  menuActionLabel: string;
  menuActionHref: string;
};

export default function BusinessSnapshotSectionHeader({
  id,
  title,
  menuActionLabel,
  menuActionHref,
}: BusinessSnapshotSectionHeaderProps) {
  return (
    <div className="business-snapshot-panel__widget-header">
      <Typography
        id={id}
        className="business-snapshot-panel__section-title"
        variant="h3"
        as="h3"
        mb={0}
      >
        {title}
      </Typography>

      <BusinessSnapshotWidgetMenu
        title={title}
        menuActionLabel={menuActionLabel}
        menuActionHref={menuActionHref}
      />
    </div>
  );
}

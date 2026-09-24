import { useCallback, useId, useMemo, useState } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconGripVertical,
} from "@tabler/icons-react";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Typography from "carbon-react/lib/components/typography";
import {
  FLAT_NAV_TAB_CONFIG_ENTRIES,
  type FlatNavTabId,
} from "../../data/flatNavTabsConfig";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import ShellIcon from "../../components/product-shell/ShellIcon";
import "./navigation-settings.css";

type NavigationTabsConfigureHeadingLevel = "section" | "subsection";

const HEADING_TYPOGRAPHY: Record<
  NavigationTabsConfigureHeadingLevel,
  { variant: "section-heading" | "section-subheading"; as: "h2" | "h3" }
> = {
  section: { variant: "section-heading", as: "h2" },
  subsection: { variant: "section-subheading", as: "h3" },
};

type NavigationTabsConfigureSettingsProps = {
  headingLevel?: NavigationTabsConfigureHeadingLevel;
};

export default function NavigationTabsConfigureSettings({
  headingLevel = "section",
}: NavigationTabsConfigureSettingsProps) {
  const checkboxIdPrefix = useId();
  const headingTypography = HEADING_TYPOGRAPHY[headingLevel];
  const {
    flatNavTabOrder,
    flatNavTabVisibility,
    setFlatNavTabVisible,
    moveFlatNavTab,
    reorderFlatNavTab,
  } = useNavigationPreferences();

  const [draggingId, setDraggingId] = useState<FlatNavTabId | null>(null);
  const [dragOverId, setDragOverId] = useState<FlatNavTabId | null>(null);

  const entriesById = useMemo(
    () => new Map(FLAT_NAV_TAB_CONFIG_ENTRIES.map((entry) => [entry.id, entry])),
    [],
  );

  const orderedEntries = useMemo(
    () =>
      flatNavTabOrder
        .map((id) => entriesById.get(id))
        .filter((entry): entry is (typeof FLAT_NAV_TAB_CONFIG_ENTRIES)[number] => Boolean(entry)),
    [entriesById, flatNavTabOrder],
  );

  const handleDragEnd = useCallback(() => {
    setDraggingId(null);
    setDragOverId(null);
  }, []);

  const handleDrop = useCallback(
    (toId: FlatNavTabId) => {
      if (draggingId && draggingId !== toId) {
        reorderFlatNavTab(draggingId, toId);
      }
      handleDragEnd();
    },
    [draggingId, handleDragEnd, reorderFlatNavTab],
  );

  return (
    <section
      className="navigation-settings__section navigation-tabs-configure"
      aria-labelledby="navigation-tabs-configure-heading"
    >
      <Typography
        id="navigation-tabs-configure-heading"
        variant={headingTypography.variant}
        as={headingTypography.as}
        mb={0}
      >
        Configure these tabs in the navigation bar
      </Typography>
      <Typography variant="p" as="p" tint="alt" m={0} mb={2}>
        Select the tabs you want to show, and drag to reorder them. At smaller window sizes, not
        all selected tabs may appear.
      </Typography>

      <ul className="navigation-tabs-configure__list">
        {orderedEntries.map((entry, index) => {
          const checked = flatNavTabVisibility[entry.id] !== false;
          const isLast = index === orderedEntries.length - 1;
          const isDragging = draggingId === entry.id;
          const isDragOver = dragOverId === entry.id && draggingId !== entry.id;

          return (
            <li
              key={entry.id}
              className={[
                "navigation-tabs-configure__row",
                isDragging ? "navigation-tabs-configure__row--dragging" : "",
                isDragOver ? "navigation-tabs-configure__row--drag-over" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onDragOver={(event) => {
                if (!draggingId || entry.locked) return;
                event.preventDefault();
                setDragOverId(entry.id);
              }}
              onDragLeave={() => {
                if (dragOverId === entry.id) setDragOverId(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                handleDrop(entry.id);
              }}
            >
              <button
                type="button"
                className="navigation-tabs-configure__drag"
                aria-label={`Drag to reorder ${entry.label}`}
                draggable={!entry.locked}
                disabled={entry.locked}
                onDragStart={() => setDraggingId(entry.id)}
                onDragEnd={handleDragEnd}
              >
                <ShellIcon icon={IconGripVertical} size={16} />
              </button>

              <span className="navigation-tabs-configure__checkbox">
                <Checkbox
                  id={`${checkboxIdPrefix}-${entry.id}`}
                  name={`flat-nav-tab-${entry.id}`}
                  checked={checked}
                  disabled={entry.locked}
                  onChange={(event) => setFlatNavTabVisible(entry.id, event.target.checked)}
                  label={entry.label}
                  aria-labelledby={`${checkboxIdPrefix}-${entry.id}-label`}
                />
              </span>

              <span className="navigation-tabs-configure__icon" aria-hidden>
                <ShellIcon icon={entry.icon} size={18} />
              </span>

              <span id={`${checkboxIdPrefix}-${entry.id}-label`} className="navigation-tabs-configure__label">
                {entry.label}
              </span>

              <div className="navigation-tabs-configure__reorder">
                <button
                  type="button"
                  className="navigation-tabs-configure__reorder-btn"
                  aria-label={`Move ${entry.label} up`}
                  disabled={entry.locked || index <= 1}
                  onClick={() => moveFlatNavTab(entry.id, -1)}
                >
                  <ShellIcon icon={IconChevronUp} size={16} />
                </button>
                <button
                  type="button"
                  className="navigation-tabs-configure__reorder-btn"
                  aria-label={`Move ${entry.label} down`}
                  disabled={entry.locked || isLast}
                  onClick={() => moveFlatNavTab(entry.id, 1)}
                >
                  <ShellIcon icon={IconChevronDown} size={16} />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

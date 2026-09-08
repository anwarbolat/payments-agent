import { useId, useState } from "react";
import { IconPlus } from "@tabler/icons-react";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../product-shell/ShellIcon";

export type FeedCustomizeAddOption = {
  id: string;
  label: string;
  groupLabel?: string;
};

type FeedCustomizeAddMenuProps = {
  options: FeedCustomizeAddOption[];
  onAdd: (id: string) => void;
};

export default function FeedCustomizeAddMenu({ options, onAdd }: FeedCustomizeAddMenuProps) {
  const headingId = useId();
  const [isOpen, setIsOpen] = useState(false);

  if (options.length === 0) {
    return null;
  }

  const grouped = options.reduce<Map<string, FeedCustomizeAddOption[]>>((acc, option) => {
    const key = option.groupLabel ?? "Widgets";
    const list = acc.get(key) ?? [];
    list.push(option);
    acc.set(key, list);
    return acc;
  }, new Map());

  return (
    <PopoverContainer
      position="left"
      open={isOpen}
      onOpen={() => setIsOpen(true)}
      onClose={() => setIsOpen(false)}
      openButtonAriaLabel="Add widgets back to your feed"
      containerAriaLabel="Hidden widgets"
      p={0}
      borderRadius="borderRadius200"
      renderOpenComponent={({
        tabIndex,
        onClick,
        ref,
        "aria-label": ariaLabel,
        "aria-expanded": ariaExpanded,
        "aria-haspopup": ariaHasPopup,
        "data-element": dataElement,
        id,
      }) => (
        <button
          type="button"
          className="feed-customize-add-menu__trigger"
          ref={ref}
          tabIndex={tabIndex}
          onClick={onClick}
          id={id}
          data-element={dataElement}
          aria-label={ariaLabel}
          aria-expanded={ariaExpanded}
          aria-haspopup={ariaHasPopup}
        >
          <ShellIcon icon={IconPlus} size={16} />
          Add widgets
        </button>
      )}
    >
      <div className="feed-customize-add-menu" role="menu" aria-labelledby={headingId}>
        <Typography id={headingId} variant="strong" as="p" mb={1}>
          Add back to your feed
        </Typography>
        {[...grouped.entries()].map(([groupLabel, groupOptions]) => (
          <div key={groupLabel} className="feed-customize-add-menu__group">
            <Typography
              className="feed-customize-add-menu__group-label"
              variant="small"
              as="p"
              mb={0}
              color="blackOpacity65"
            >
              {groupLabel}
            </Typography>
            <ul className="feed-customize-add-menu__list">
              {groupOptions.map((option) => (
                <li key={option.id}>
                  <button
                    type="button"
                    className="feed-customize-add-menu__option"
                    role="menuitem"
                    onClick={() => {
                      onAdd(option.id);
                      setIsOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </PopoverContainer>
  );
}

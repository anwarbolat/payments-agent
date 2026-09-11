import { IconFlag2, IconPencil, type Icon as TablerIcon } from "@tabler/icons-react";

/** Tabler icon for a bank transaction row action menu item. */
export function bankTransactionRowActionIcon(actionId: string): TablerIcon {
  switch (actionId) {
    case "flag":
      return IconFlag2;
    default:
      return IconPencil;
  }
}

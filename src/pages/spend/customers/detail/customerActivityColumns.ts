import type { EntityListColumn } from "../../../../data/entityListPagesData";

export type CustomerActivityColumnId =
  | "invoice"
  | "issued"
  | "due"
  | "status"
  | "total"
  | "outstanding";

export const CUSTOMER_ACTIVITY_COLUMNS: readonly EntityListColumn[] = [
  { id: "invoice", label: "Invoice" },
  { id: "issued", label: "Issued" },
  { id: "due", label: "Due" },
  { id: "status", label: "Status" },
  { id: "total", label: "Total", align: "right" },
  { id: "outstanding", label: "Outstanding", align: "right" },
];

export const CUSTOMER_ACTIVITY_LOCKED_COLUMN_IDS: readonly CustomerActivityColumnId[] = ["invoice"];

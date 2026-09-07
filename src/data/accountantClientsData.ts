// MOCK DATA — replace with real practice client API responses.

export type AccountantClient = {
  id: string;
  name: string;
};

export const ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY =
  "Star a client below to keep them here.";

/** Practice clients shown in Global Navigation V2 → Clients (Accountant preview). */
export const ACCOUNTANT_CLIENTS: AccountantClient[] = [
  { id: "rose-rye-bakery", name: "Rose & Rye Bakery Ltd" },
  { id: "northbridge-design", name: "Northbridge Design Studio Ltd" },
  { id: "calder-shaw", name: "Calder & Shaw Consulting LLP" },
  { id: "greenleaf-landscapes", name: "Greenleaf Landscapes Ltd" },
  { id: "meridian-property", name: "Meridian Property Services Ltd" },
  { id: "harbor-view", name: "Harbor View Hospitality Ltd" },
  { id: "finchley-motors", name: "Finchley Motor Services Ltd" },
  { id: "brightwave-digital", name: "Brightwave Digital Ltd" },
];

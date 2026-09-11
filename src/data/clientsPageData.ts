// MOCK DATA — replace with real practice client API responses.

import {
  ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL,
  ACCOUNTANT_CLIENT_FOLDERS,
  findAccountantClientFolder,
  isAccountantClientId,
  type AccountantClientFolder,
} from "./accountantClientsData";
import {
  ACCOUNTANT_CLIENT_LIST_VIEW_LABELS,
  ACCOUNTANT_PRACTICE_CLIENTS,
  practiceClientMatchesView,
  type AccountantClientListView,
  type AccountantPracticeClient,
} from "./accountantPracticeClientsData";
import type { EntityListPageConfig, EntityListRow } from "./entityListPagesData";

const EMPTY_VALUE = "—";

type ClientListDetails = {
  reference: string;
  portal: string;
  yearEnd: string;
  products: string;
  shortcuts: string;
  phone: string;
  email: string;
};

/**
 * Table cells for the All clients list.
 * Column set follows the Periodic Data Review client list content
 * (https://www.figma.com/design/IHEImZQEobbhSX7AAK7JBQ/Periodic-Data-Review?node-id=9034-372574),
 * rendered in the Invoices list table rather than that file's tile layout.
 * Folder comes from Clients panel seed folders, not the Figma per-client folder name.
 */
const CLIENT_LIST_DETAILS: Record<string, ClientListDetails> = {
  "rose-rye-bakery": {
    reference: "RR-1842-A",
    portal: "Connected",
    yearEnd: "31 Mar",
    products: "Accounting, Payroll 50, Individual, GoProposal, Transaction review",
    shortcuts: "Review transactions",
    phone: "020 7946 0182",
    email: "accounts@roseandrye.co.uk",
  },
  "northbridge-design": {
    reference: "ND-2201-B",
    portal: "Connected",
    yearEnd: "30 Apr",
    products: "Accounting, Payroll 50, Individual",
    shortcuts: "Review transactions",
    phone: "0161 496 0281",
    email: "hello@northbridgedesign.co.uk",
  },
  "calder-shaw": {
    reference: "CS-3104-A",
    portal: "Connected",
    yearEnd: "31 Dec",
    products: "Accounting, Individual, GoProposal",
    shortcuts: EMPTY_VALUE,
    phone: "0113 496 0419",
    email: "finance@caldershaw.co.uk",
  },
  "greenleaf-landscapes": {
    reference: "GL-0912-C",
    portal: "Connected",
    yearEnd: "09 Dec",
    products: "Accounting, Payroll 50, Individual",
    shortcuts: "Review transactions",
    phone: "01273 496 0550",
    email: "accounts@greenleaflandscapes.co.uk",
  },
  "meridian-property": {
    reference: "MP-4471-A",
    portal: "Not connected",
    yearEnd: "30 Jun",
    products: "Accounting, GoProposal",
    shortcuts: EMPTY_VALUE,
    phone: "0117 496 0673",
    email: "accounts@meridianproperty.co.uk",
  },
  "harbor-view": {
    reference: "HV-5580-B",
    portal: "Connected",
    yearEnd: "31 Jan",
    products: "Accounting, Payroll 50, Transaction review",
    shortcuts: "VAT return",
    phone: "023 8212 0744",
    email: "finance@harborview.co.uk",
  },
  "finchley-motors": {
    reference: "FM-6618-A",
    portal: "Connected",
    yearEnd: "31 Mar",
    products: "Accounting, Payroll, Individual",
    shortcuts: EMPTY_VALUE,
    phone: "020 8346 0815",
    email: "accounts@finchleymotors.co.uk",
  },
  "brightwave-digital": {
    reference: "BD-7733-C",
    portal: "Connected",
    yearEnd: "30 Sep",
    products: "Accounting, Individual, GoProposal, Transaction review",
    shortcuts: "Review transactions",
    phone: "0114 496 0926",
    email: "hello@brightwavedigital.co.uk",
  },
  "oakwell-advisory-ltd": {
    reference: "OA-8010-A",
    portal: "Invite sent",
    yearEnd: "31 Mar",
    products: EMPTY_VALUE,
    shortcuts: EMPTY_VALUE,
    phone: "01865 496 1037",
    email: "enquiries@oakwelladvisory.co.uk",
  },
  "harrow-lane-dental-practice": {
    reference: "HD-8122-B",
    portal: "Not connected",
    yearEnd: "30 Apr",
    products: EMPTY_VALUE,
    shortcuts: EMPTY_VALUE,
    phone: "020 8864 1148",
    email: "practice@harrowlanedental.co.uk",
  },
  "quay-street-studios-ltd": {
    reference: "QS-8234-A",
    portal: "Invite sent",
    yearEnd: "31 Dec",
    products: EMPTY_VALUE,
    shortcuts: EMPTY_VALUE,
    phone: "0151 496 1259",
    email: "hello@quaystreetstudios.co.uk",
  },
  "pinnacle-roofing-co": {
    reference: "PR-8345-C",
    portal: "Not connected",
    yearEnd: "30 Jun",
    products: EMPTY_VALUE,
    shortcuts: EMPTY_VALUE,
    phone: "0191 496 1360",
    email: "office@pinnacleroofing.co.uk",
  },
};

export const CLIENTS_PAGE_SUBTITLE =
  "Review every client and prospect in your practice, then open their books when you need to work.";

function detailsFor(client: AccountantPracticeClient): ClientListDetails {
  return (
    CLIENT_LIST_DETAILS[client.id] ?? {
      reference: EMPTY_VALUE,
      portal: "Not connected",
      yearEnd: EMPTY_VALUE,
      products: EMPTY_VALUE,
      shortcuts: EMPTY_VALUE,
      phone: EMPTY_VALUE,
      email: EMPTY_VALUE,
    }
  );
}

function folderCellFor(
  client: AccountantPracticeClient,
  folders: readonly AccountantClientFolder[] = ACCOUNTANT_CLIENT_FOLDERS,
): Pick<EntityListRow, "cells" | "linkCells"> {
  const folder = findAccountantClientFolder(client.id, folders);
  if (folder) {
    return { cells: { folder: folder.name } };
  }

  return {
    cells: { folder: ACCOUNTANT_CLIENT_ADD_TO_FOLDER_LABEL },
    linkCells: {
      folder: `Add ${client.name} to a folder`,
    },
  };
}

function toRow(
  client: AccountantPracticeClient,
  folders: readonly AccountantClientFolder[] = ACCOUNTANT_CLIENT_FOLDERS,
): EntityListRow {
  const details = detailsFor(client);
  const isClient = client.kind === "client";
  const folderCell = folderCellFor(client, folders);

  return {
    id: client.id,
    tabIds: isClient ? ["all", "clients"] : ["all", "prospects"],
    clickable: isAccountantClientId(client.id),
    cells: {
      client: client.name,
      portal: details.portal,
      ...folderCell.cells,
      yearEnd: details.yearEnd,
      products: details.products,
      shortcuts: details.shortcuts,
      phone: details.phone,
      email: details.email,
    },
    secondaryCells: {
      client: details.reference,
    },
    linkCells: folderCell.linkCells,
  };
}

export function getClientsPageConfig(
  view?: AccountantClientListView,
  folderId?: string,
  folders: readonly AccountantClientFolder[] = ACCOUNTANT_CLIENT_FOLDERS,
): EntityListPageConfig {
  let clients = view
    ? ACCOUNTANT_PRACTICE_CLIENTS.filter((client) => practiceClientMatchesView(client, view))
    : ACCOUNTANT_PRACTICE_CLIENTS;

  const activeFolder = folderId ? folders.find((folder) => folder.id === folderId) : undefined;
  if (activeFolder) {
    clients = clients.filter((client) => activeFolder.clientIds.includes(client.id));
  }

  const subtitle = activeFolder
    ? `Showing clients in ${activeFolder.name}.`
    : view
      ? `Showing ${ACCOUNTANT_CLIENT_LIST_VIEW_LABELS[view]} clients in your practice.`
      : CLIENTS_PAGE_SUBTITLE;

  return {
    ariaLabel: "All clients",
    sectionLabel: "Clients",
    title: activeFolder ? activeFolder.name : "All clients",
    subtitle,
    defaultTabId: "all",
    tabs: [
      { id: "all", label: "All", panelId: "clients-panel-all" },
      { id: "clients", label: "Clients", panelId: "clients-panel-clients" },
      { id: "prospects", label: "Prospects", panelId: "clients-panel-prospects" },
    ],
    lockedColumnIds: ["client"],
    defaultHiddenColumnIds: ["products"],
    columns: [
      { id: "client", label: "Client" },
      { id: "portal", label: "Client portal" },
      { id: "folder", label: "Folder" },
      { id: "yearEnd", label: "Year end" },
      { id: "products", label: "Products" },
      { id: "shortcuts", label: "Shortcuts" },
      { id: "phone", label: "Phone" },
      { id: "email", label: "Email" },
    ],
    rows: clients.map((client) => toRow(client, folders)),
    primaryActionLabel: "Add client",
    secondaryActionLabel: "Export list",
    menuAriaLabel: "More client actions",
    menuActions: ["Import clients", "Email clients", "Manage views"],
    searchAriaLabel: "Search clients",
    filterAriaLabel: "Filter clients",
    settingsAriaLabel: "Client table settings",
    emptyTitle: activeFolder
      ? `No clients in ${activeFolder.name}`
      : view
        ? `No ${ACCOUNTANT_CLIENT_LIST_VIEW_LABELS[view].toLowerCase()} clients`
        : "No clients here",
    emptyBody: activeFolder
      ? "Clients in this folder will appear here."
      : view
        ? "Clients matching this filter will appear here."
        : "Clients and prospects matching this view will appear here.",
  };
}

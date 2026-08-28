// MOCK DATA — replace with real API responses

export type ConnectorCatalogueItem = {
  id: string;
  name: string;
  description: string;
  logoSrc: string;
};

export const CONNECTOR_CATALOGUE_TOTAL = 58;

export const CONNECTOR_CATALOGUE_ITEMS: ConnectorCatalogueItem[] = [
  {
    id: "outlook-calendar",
    name: "Outlook Calendar",
    description: "Let your agent see your availability and manage meetings.",
    logoSrc: "https://www.figma.com/api/mcp/asset/532c9f03-ab6d-4cc0-8636-6212201a734a.png",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Accept online payments and bring payment activity into Sage.",
    logoSrc: "https://www.figma.com/api/mcp/asset/9c57d28b-9e55-491e-bb53-e019fdf104e8.svg",
  },
  {
    id: "square",
    name: "Square",
    description: "Connect payment processing and point-of-sale information.",
    logoSrc: "https://www.figma.com/api/mcp/asset/900f4e50-8f1a-4fa0-8226-261f2b93c07f.svg",
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "Read, send and organise email in your Gmail inbox.",
    logoSrc: "https://www.figma.com/api/mcp/asset/c834318d-4fbe-44d9-9f07-278fea121b6b.svg",
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    description: "Let your agent see your availability and manage meetings.",
    logoSrc: "https://www.figma.com/api/mcp/asset/b98b1b5f-0be3-4109-b4a2-8a467d88ac98.png",
  },
  {
    id: "apple-calendar",
    name: "Apple Calendar",
    description: "Let your agent see your availability and manage meetings.",
    logoSrc: "https://www.figma.com/api/mcp/asset/fc040aad-5eaf-45bc-bd8e-9fb03436ad86.png",
  },
  {
    id: "outlook-mail",
    name: "Outlook Mail",
    description: "Read, send and organise email in your Outlook inbox.",
    logoSrc: "https://www.figma.com/api/mcp/asset/6d258f44-d646-46bb-b6e7-636846875d66.svg",
  },
  {
    id: "google-docs",
    name: "Google Docs",
    description: "Create and edit documents in Google Workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/6628bdd9-b403-443e-98e1-9fdc57503bbe.svg",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Send messages and read channels in your Slack workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/4922a251-0df2-4dd0-9f1e-6a45d27c8e28.svg",
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Read and update spreadsheets in Google Workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/4dd91919-49cb-41ce-aa56-005b89d2d9e8.svg",
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Read and update records in your Airtable bases.",
    logoSrc: "https://www.figma.com/api/mcp/asset/848b1b26-ddcb-456a-9603-fffcbcf5b9bd.svg",
  },
  {
    id: "asana",
    name: "Asana",
    description: "Help your team organise, track and complete work.",
    logoSrc: "https://www.figma.com/api/mcp/asset/b2d38320-6959-404c-9641-f8fe53700a62.svg",
  },
  {
    id: "box",
    name: "Box",
    description: "Access and manage content stored in your Box account.",
    logoSrc: "https://www.figma.com/api/mcp/asset/01c4912d-2fab-4198-afb9-b843c846aa2d.svg",
  },
  {
    id: "calendly",
    name: "Calendly",
    description: "Coordinate appointment scheduling with your agent.",
    logoSrc: "https://www.figma.com/api/mcp/asset/8de207a7-de93-4cfd-893d-da33e7b35218.svg",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Access and manage files stored in your Dropbox.",
    logoSrc: "https://www.figma.com/api/mcp/asset/e8b0981c-baf8-43e2-b2fa-52ffd62995ae.svg",
  },
  {
    id: "excel",
    name: "Excel",
    description: "Read and update Microsoft Excel workbooks.",
    logoSrc: "https://www.figma.com/api/mcp/asset/1e24778e-1f9e-4111-8e3d-e5898242ec7e.svg",
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    description: "Read website and reporting data from Google Analytics.",
    logoSrc: "https://www.figma.com/api/mcp/asset/50a71319-047d-413c-a7cd-a8c7f1c46edd.svg",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Access and manage files stored in your Google Drive.",
    logoSrc: "https://www.figma.com/api/mcp/asset/2353e31f-8e1d-46ad-9a5e-6b4a84b09197.svg",
  },
  {
    id: "intercom",
    name: "Intercom",
    description: "Bring customer conversations and support context into Sage.",
    logoSrc: "https://www.figma.com/api/mcp/asset/01df2d6b-2da6-44fd-afbf-e83cff5494c9.svg",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description: "Connect campaign and audience information from Mailchimp.",
    logoSrc: "https://www.figma.com/api/mcp/asset/184ddcfd-cdcd-442c-9223-1bccb4a43f9e.svg",
  },
  {
    id: "microsoft-teams",
    name: "Microsoft Teams",
    description: "Connect chats, meetings and collaboration activity.",
    logoSrc: "https://www.figma.com/api/mcp/asset/2df85215-320b-40db-82ed-7330654d6a70.svg",
  },
  {
    id: "monday",
    name: "Monday",
    description: "Track and update items in your monday.com workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/86c8dc1c-a093-4433-a236-1185471c64a9.svg",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Read and update pages and databases in your workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/2c03120e-f621-4180-8fd2-b46dc3323226.svg",
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Access and manage files stored in your OneDrive.",
    logoSrc: "https://www.figma.com/api/mcp/asset/2897e1ac-5175-46ad-bf66-b7ba93e6f4bc.svg",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Bring customer relationship information into your workspace.",
    logoSrc: "https://www.figma.com/api/mcp/asset/3ed67e90-a061-4dee-996f-0346b6b5d9c8.svg",
  },
  {
    id: "sharepoint",
    name: "SharePoint",
    description: "Access documents and shared knowledge from SharePoint.",
    logoSrc: "https://www.figma.com/api/mcp/asset/8714e4d7-d5ce-4537-a5db-475e86c6b750.svg",
  },
];

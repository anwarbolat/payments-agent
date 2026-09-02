// MOCK DATA — replace with real API responses

import type { Icon } from "@tabler/icons-react";
import {
  IconBrandAirtable,
  IconBrandApple,
  IconBrandAsana,
  IconBrandDropbox,
  IconBrandGmail,
  IconBrandGoogleAnalytics,
  IconBrandGoogleDrive,
  IconBrandIntercom,
  IconBrandMonday,
  IconBrandNotion,
  IconBrandOnedrive,
  IconBrandSlack,
  IconBrandStripe,
  IconBrandTeams,
  IconBox,
  IconCalendar,
  IconCalendarEvent,
  IconCloud,
  IconFileSpreadsheet,
  IconFileText,
  IconMail,
  IconShare,
  IconSquareRounded,
  IconTable,
} from "@tabler/icons-react";

export type ConnectorCatalogueItem = {
  id: string;
  name: string;
  description: string;
  icon: Icon;
  /** Official brand colour for the catalogue mark. */
  brandColor: string;
};

export const CONNECTOR_CATALOGUE_TOTAL = 58;

export const CONNECTOR_CATALOGUE_ITEMS: ConnectorCatalogueItem[] = [
  {
    id: "outlook-calendar",
    name: "Outlook Calendar",
    description: "Let your agent see your availability and manage meetings.",
    icon: IconCalendar,
    brandColor: "#0078D4",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Accept online payments and bring payment activity into Sage.",
    icon: IconBrandStripe,
    brandColor: "#635BFF",
  },
  {
    id: "square",
    name: "Square",
    description: "Connect payment processing and point-of-sale information.",
    icon: IconSquareRounded,
    brandColor: "#3E4348",
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "Read, send and organise email in your Gmail inbox.",
    icon: IconBrandGmail,
    brandColor: "#EA4335",
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    description: "Let your agent see your availability and manage meetings.",
    icon: IconCalendarEvent,
    brandColor: "#4285F4",
  },
  {
    id: "apple-calendar",
    name: "Apple Calendar",
    description: "Let your agent see your availability and manage meetings.",
    icon: IconBrandApple,
    brandColor: "#000000",
  },
  {
    id: "outlook-mail",
    name: "Outlook Mail",
    description: "Read, send and organise email in your Outlook inbox.",
    icon: IconMail,
    brandColor: "#0078D4",
  },
  {
    id: "google-docs",
    name: "Google Docs",
    description: "Create and edit documents in Google Workspace.",
    icon: IconFileText,
    brandColor: "#4285F4",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Send messages and read channels in your Slack workspace.",
    icon: IconBrandSlack,
    brandColor: "#4A154B",
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Read and update spreadsheets in Google Workspace.",
    icon: IconTable,
    brandColor: "#34A853",
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Read and update records in your Airtable bases.",
    icon: IconBrandAirtable,
    brandColor: "#18BFFF",
  },
  {
    id: "asana",
    name: "Asana",
    description: "Help your team organise, track and complete work.",
    icon: IconBrandAsana,
    brandColor: "#F06A6A",
  },
  {
    id: "box",
    name: "Box",
    description: "Access and manage content stored in your Box account.",
    icon: IconBox,
    brandColor: "#0061D5",
  },
  {
    id: "calendly",
    name: "Calendly",
    description: "Coordinate appointment scheduling with your agent.",
    icon: IconCalendarEvent,
    brandColor: "#006BFF",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Access and manage files stored in your Dropbox.",
    icon: IconBrandDropbox,
    brandColor: "#0061FF",
  },
  {
    id: "excel",
    name: "Excel",
    description: "Read and update Microsoft Excel workbooks.",
    icon: IconFileSpreadsheet,
    brandColor: "#217346",
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    description: "Read website and reporting data from Google Analytics.",
    icon: IconBrandGoogleAnalytics,
    brandColor: "#E37400",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Access and manage files stored in your Google Drive.",
    icon: IconBrandGoogleDrive,
    brandColor: "#4285F4",
  },
  {
    id: "intercom",
    name: "Intercom",
    description: "Bring customer conversations and support context into Sage.",
    icon: IconBrandIntercom,
    brandColor: "#1F8DED",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description: "Connect campaign and audience information from Mailchimp.",
    icon: IconMail,
    brandColor: "#241C15",
  },
  {
    id: "microsoft-teams",
    name: "Microsoft Teams",
    description: "Connect chats, meetings and collaboration activity.",
    icon: IconBrandTeams,
    brandColor: "#6264A7",
  },
  {
    id: "monday",
    name: "Monday",
    description: "Track and update items in your monday.com workspace.",
    icon: IconBrandMonday,
    brandColor: "#FF3D57",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Read and update pages and databases in your workspace.",
    icon: IconBrandNotion,
    brandColor: "#000000",
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Access and manage files stored in your OneDrive.",
    icon: IconBrandOnedrive,
    brandColor: "#0078D4",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Bring customer relationship information into your workspace.",
    icon: IconCloud,
    brandColor: "#00A1E0",
  },
  {
    id: "sharepoint",
    name: "SharePoint",
    description: "Access documents and shared knowledge from SharePoint.",
    icon: IconShare,
    brandColor: "#038387",
  },
];

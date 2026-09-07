// MOCK DATA — replace with real API responses.
// brandColor values are third-party logo colours (not Sage design tokens).

import type { Icon } from "@tabler/icons-react";
import { IconBrandMonday } from "@tabler/icons-react";

export type ConnectorCatalogueItem = {
  id: string;
  name: string;
  description: string;
  /** Simple Icons slug — see https://simpleicons.org */
  brandSlug?: string;
  /** Used when Simple Icons has no mark for the service (e.g. monday.com). */
  fallbackIcon?: Icon;
  /** Official brand colour for the catalogue mark. */
  brandColor: string;
};

export const CONNECTOR_CATALOGUE_TOTAL = 58;

export const CONNECTOR_CATALOGUE_ITEMS: ConnectorCatalogueItem[] = [
  {
    id: "outlook-calendar",
    name: "Outlook Calendar",
    description: "Let your agent see your availability and manage meetings.",
    brandSlug: "microsoftoutlook",
    brandColor: "#0078D4",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Accept online payments and bring payment activity into Sage.",
    brandSlug: "stripe",
    brandColor: "#635BFF",
  },
  {
    id: "square",
    name: "Square",
    description: "Connect payment processing and point-of-sale information.",
    brandSlug: "square",
    brandColor: "#3E4348",
  },
  {
    id: "gmail",
    name: "Gmail",
    description: "Read, send and organise email in your Gmail inbox.",
    brandSlug: "gmail",
    brandColor: "#EA4335",
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    description: "Let your agent see your availability and manage meetings.",
    brandSlug: "googlecalendar",
    brandColor: "#4285F4",
  },
  {
    id: "apple-calendar",
    name: "Apple Calendar",
    description: "Let your agent see your availability and manage meetings.",
    brandSlug: "apple",
    brandColor: "#000000",
  },
  {
    id: "outlook-mail",
    name: "Outlook Mail",
    description: "Read, send and organise email in your Outlook inbox.",
    brandSlug: "microsoftoutlook",
    brandColor: "#0078D4",
  },
  {
    id: "google-docs",
    name: "Google Docs",
    description: "Create and edit documents in Google Workspace.",
    brandSlug: "googledocs",
    brandColor: "#4285F4",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Send messages and read channels in your Slack workspace.",
    brandSlug: "slack",
    brandColor: "#4A154B",
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Read and update spreadsheets in Google Workspace.",
    brandSlug: "googlesheets",
    brandColor: "#34A853",
  },
  {
    id: "airtable",
    name: "Airtable",
    description: "Read and update records in your Airtable bases.",
    brandSlug: "airtable",
    brandColor: "#18BFFF",
  },
  {
    id: "asana",
    name: "Asana",
    description: "Help your team organise, track and complete work.",
    brandSlug: "asana",
    brandColor: "#F06A6A",
  },
  {
    id: "box",
    name: "Box",
    description: "Access and manage content stored in your Box account.",
    brandSlug: "box",
    brandColor: "#0061D5",
  },
  {
    id: "calendly",
    name: "Calendly",
    description: "Coordinate appointment scheduling with your agent.",
    brandSlug: "calendly",
    brandColor: "#006BFF",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Access and manage files stored in your Dropbox.",
    brandSlug: "dropbox",
    brandColor: "#0061FF",
  },
  {
    id: "excel",
    name: "Excel",
    description: "Read and update Microsoft Excel workbooks.",
    brandSlug: "microsoftexcel",
    brandColor: "#217346",
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    description: "Read website and reporting data from Google Analytics.",
    brandSlug: "googleanalytics",
    brandColor: "#E37400",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Access and manage files stored in your Google Drive.",
    brandSlug: "googledrive",
    brandColor: "#4285F4",
  },
  {
    id: "intercom",
    name: "Intercom",
    description: "Bring customer conversations and support context into Sage.",
    brandSlug: "intercom",
    brandColor: "#1F8DED",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    description: "Connect campaign and audience information from Mailchimp.",
    brandSlug: "mailchimp",
    brandColor: "#241C15",
  },
  {
    id: "microsoft-teams",
    name: "Microsoft Teams",
    description: "Connect chats, meetings and collaboration activity.",
    brandSlug: "microsoftteams",
    brandColor: "#6264A7",
  },
  {
    id: "monday",
    name: "Monday",
    description: "Track and update items in your monday.com workspace.",
    fallbackIcon: IconBrandMonday,
    brandColor: "#FF3D57",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Read and update pages and databases in your workspace.",
    brandSlug: "notion",
    brandColor: "#000000",
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Access and manage files stored in your OneDrive.",
    brandSlug: "microsoftonedrive",
    brandColor: "#0078D4",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "Bring customer relationship information into your workspace.",
    brandSlug: "salesforce",
    brandColor: "#00A1E0",
  },
  {
    id: "sharepoint",
    name: "SharePoint",
    description: "Access documents and shared knowledge from SharePoint.",
    brandSlug: "microsoftsharepoint",
    brandColor: "#038387",
  },
];

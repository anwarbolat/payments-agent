import { describe, expect, it } from "vitest";
import { ASK_SAGE_CHAT_HISTORY } from "./askSageCopilotData";
import { AGENT_HUB_TASK_SECTIONS } from "./agentHubData";
import { CUSTOMERS_PAGE_CONFIG } from "./entityListPagesData";
import { PRODUCT_SHELL_ROUTES } from "./productShellNav";
import {
  conversationFromTask,
  FLAT_NAV_SEARCH_INDEX,
  FLAT_NAV_SEARCH_SUGGESTIONS,
  getUniversalSearchConfig,
  searchUniversalIndex,
  UNIVERSAL_SEARCH_INDEX,
  UNIVERSAL_SEARCH_SUGGESTIONS,
} from "./universalSearchData";

function typesFor(query: string, extras?: Parameters<typeof searchUniversalIndex>[1]) {
  return searchUniversalIndex(query, extras).map((group) => group.type);
}

function titlesFor(query: string, type: string) {
  return (
    searchUniversalIndex(query).find((group) => group.type === type)?.results.map(
      (result) => result.title,
    ) ?? []
  );
}

describe("universal search index", () => {
  it("indexes pages, business data, and Copilot conversations", () => {
    const types = new Set(UNIVERSAL_SEARCH_INDEX.map((result) => result.type));

    expect(types.has("page")).toBe(true);
    expect(types.has("customer")).toBe(true);
    expect(types.has("invoice")).toBe(true);
    expect(types.has("bill")).toBe(true);
    expect(types.has("expense")).toBe(true);
    expect(types.has("transaction")).toBe(true);
    expect(types.has("supplier")).toBe(true);
    expect(types.has("employee")).toBe(true);
    expect(types.has("chat")).toBe(true);
  });

  it("covers every sidebar history chat and feed conversation", () => {
    const chatIds = new Set(
      UNIVERSAL_SEARCH_INDEX.filter((result) => result.type === "chat").map(
        (result) => result.chatHistoryId ?? result.agentHubTaskId,
      ),
    );

    ASK_SAGE_CHAT_HISTORY.forEach((chat) => {
      expect(chatIds.has(chat.id)).toBe(true);
    });
    AGENT_HUB_TASK_SECTIONS.flatMap((section) => section.tasks).forEach((task) => {
      expect(chatIds.has(task.id)).toBe(true);
    });
  });

  it("includes customers from the customers page, not a separate stub list", () => {
    expect(titlesFor("greenfield", "customer")).toContain("Greenfield Café");
    expect(CUSTOMERS_PAGE_CONFIG.rows.some((row) => row.cells.customer === "Greenfield Café")).toBe(
      true,
    );
  });

  it("finds invoices by number and customer together", () => {
    const invoices = titlesFor("SI-2851", "invoice");
    expect(invoices.some((title) => title.includes("SI-2851"))).toBe(true);
    expect(invoices.some((title) => title.includes("Greenwich"))).toBe(true);
  });

  it("finds pages across the product and settings IA", () => {
    expect(titlesFor("pay runs", "page")).toContain("Pay runs");
    expect(titlesFor("keyboard shortcuts", "page")).toContain("Keyboard shortcuts");
    expect(titlesFor("connectors", "page")).toContain("Connectors");
    expect(
      searchUniversalIndex("vat returns").some((group) =>
        group.results.some((result) => result.path === PRODUCT_SHELL_ROUTES.vat),
      ),
    ).toBe(true);
  });

  it("finds Copilot conversations by title and spoken content", () => {
    expect(typesFor("anderton")).toContain("chat");
    expect(titlesFor("anderton", "chat").some((title) => /anderton/i.test(title))).toBe(true);
    expect(typesFor("who owes")).toContain("chat");
  });

  it("returns data and conversations together for a shared name", () => {
    const types = typesFor("canny");
    expect(types).toContain("customer");
    expect(types).toContain("invoice");
    expect(types).toContain("chat");
  });

  it("matches every query token so mixed page + record queries still hit", () => {
    expect(titlesFor("invoice canny", "invoice").some((title) => /canny/i.test(title))).toBe(true);
  });

  it("includes live Copilot conversations that are not in the static index", () => {
    const live = conversationFromTask({
      id: "task-new-session",
      title: "Forecast weekend flour spend",
      timestamp: "16:02",
      lastMessage: "I can draft a purchase order for extra flour.",
      status: "attention",
      workflowPrompt: "Forecast weekend flour spend",
    });

    const groups = searchUniversalIndex("flour spend", [live]);
    const chats = groups.find((group) => group.type === "chat")?.results ?? [];
    expect(chats.some((result) => result.agentHubTaskId === "task-new-session")).toBe(true);
  });

  it("shows a mixed recent set before the user types", () => {
    const suggestionTypes = new Set(UNIVERSAL_SEARCH_SUGGESTIONS.map((result) => result.type));
    expect(suggestionTypes.has("chat")).toBe(true);
    expect(suggestionTypes.has("page")).toBe(true);
    expect(suggestionTypes.has("customer") || suggestionTypes.has("invoice")).toBe(true);
  });

  it("returns nothing for a blank query", () => {
    expect(searchUniversalIndex("   ")).toEqual([]);
  });

  it("sends records to a filtered page rather than a generic list", () => {
    const customer = searchUniversalIndex("greenfield").find((group) => group.type === "customer")
      ?.results[0];
    expect(customer?.path).toContain("q=Greenfield");

    const invoice = searchUniversalIndex("SI-2851").find((group) => group.type === "invoice")
      ?.results[0];
    expect(invoice?.path).toMatch(/\/invoices\//);
  });
});

describe("flat nav universal search", () => {
  const flatConfig = getUniversalSearchConfig("business-owner", "new-product");

  it("excludes Copilot chats from the flat index and suggestions", () => {
    expect(FLAT_NAV_SEARCH_INDEX.some((result) => result.type === "chat")).toBe(false);
    expect(FLAT_NAV_SEARCH_SUGGESTIONS.some((result) => result.type === "chat")).toBe(false);
    expect(flatConfig.allowLiveChats).toBe(false);
  });

  it("indexes flat nav destinations including Get paid children", () => {
    const pageTitles = FLAT_NAV_SEARCH_INDEX.filter((result) => result.type === "page").map(
      (result) => result.title,
    );

    expect(pageTitles).toContain("Home");
    expect(pageTitles).toContain("Transactions");
    expect(pageTitles).toContain("Payment links");
    expect(pageTitles).toContain("Invoices");
    expect(pageTitles).toContain("Customers");
    expect(pageTitles).toContain("Reports");
    expect(pageTitles).toContain("Income tax");
    expect(pageTitles).toContain("Settings");
    expect(pageTitles).toContain("Setup guide");
  });

  it("does not index payroll, bills, or Copilot-only pages for flat nav", () => {
    const types = new Set(FLAT_NAV_SEARCH_INDEX.map((result) => result.type));
    expect(types.has("chat")).toBe(false);
    expect(types.has("bill")).toBe(false);
    expect(types.has("employee")).toBe(false);
    expect(types.has("supplier")).toBe(false);
    expect(types.has("expense")).toBe(false);

    const pageTitles = FLAT_NAV_SEARCH_INDEX.filter((result) => result.type === "page").map(
      (result) => result.title,
    );
    expect(pageTitles).not.toContain("Pay runs");
    expect(pageTitles).not.toContain("Connectors");
  });

  it("finds flat nav pages and records without chat results", () => {
    expect(
      searchUniversalIndex("income tax", [], FLAT_NAV_SEARCH_INDEX).some(
        (group) => group.type === "page",
      ),
    ).toBe(true);
    expect(typesFor("anderton", [])).toContain("chat");
    expect(
      searchUniversalIndex("anderton", [], FLAT_NAV_SEARCH_INDEX).some(
        (group) => group.type === "chat",
      ),
    ).toBe(false);
  });
});

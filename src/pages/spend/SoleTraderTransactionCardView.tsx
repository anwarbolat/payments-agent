import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Typography from "carbon-react/lib/components/typography";
import {
  ButtonToggle,
  ButtonToggleGroup,
} from "carbon-react/lib/components/button-toggle";
import ButtonNext from "carbon-react/lib/components/button/__next__";
// SplitButton/MultiActionButton style their menu children themselves, and only
// recognise the standard Button — the __next__ variant renders as a solid
// primary button inside the menu instead of a flat menu item.
import Button from "carbon-react/lib/components/button";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import PopoverContainer from "carbon-react/lib/components/popover-container";
import {
  ActionPopover,
  ActionPopoverItem,
  ActionPopoverDivider,
} from "carbon-react/lib/components/action-popover";
import Pill from "carbon-react/lib/components/pill";
import Box from "carbon-react/lib/components/box";
import { Select, FilterableSelect, Option, MultiSelect } from "carbon-react/lib/components/select";
import Link from "carbon-react/lib/components/link";
import { Checkbox, CheckboxGroup } from "carbon-react/lib/components/checkbox";
import { RadioButton, RadioButtonGroup } from "carbon-react/lib/components/radio-button";
import Textbox from "carbon-react/lib/components/textbox";
import Sidebar from "carbon-react/lib/components/sidebar";
import DateRange from "carbon-react/lib/components/date-range";
import Decimal from "carbon-react/lib/components/decimal";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Badge from "carbon-react/lib/components/badge";
import {
  IconAlertCircle,
  IconArrowUp,
  IconArrowsExchange,
  IconArrowsSplit2,
  IconChecks,
  IconCircleCheck,
  IconDownload,
  IconDots,
  IconFilter2,
  IconHelp,
  IconMessage,
  IconMicrophone,
  IconPaperclip,
  IconPencil,
  IconPlus,
  IconReceiptRefund,
  IconSparkles,
  IconTrash,
  IconX,
  type Icon as TablerIcon,
} from "@tabler/icons-react";
import { Tile, TileContent, TileFooter } from "carbon-react/lib/components/tile";
import {
  CONNECTED_BANKS,
  type ConnectedBank,
  MONEY_IN_CATEGORIES,
  MONEY_OUT_CATEGORIES,
  TRANSACTIONS,
  COPILOT_WEEK_REVIEW_QUERY_VALUE,
  isCopilotReviewedThisWeekTransaction,
  type Transaction,
  type TransactionDateGroup,
  formatCurrency,
  formatTransactionAmount,
  getCategoryOptions,
  getHelpDecideScript,
  getCategoryLabel,
  transactionDateValue,
  buildDateRangeOptions,
  getDateRangeBounds,
  isTransactionInRange,
  sumTransactionTotals,
  TRANSACTIONS_LAST_SYNCED,
  formatSyncedNow,
  type TransactionStatus,
} from "../../data/transactionsPageData";
import BankTransactionMatchWorkspace from "../../components/bank-account/BankTransactionMatchWorkspace";
import type { BankTransactionSplitPost } from "../../components/bank-account/BankTransactionSplitWorkspace";
import type { BankAccountTransaction } from "../../data/bankAccountsData";
import BankAccountHeaderLogoStack from "../../components/bank-account/BankAccountHeaderLogoStack";
import { CopilotDisclaimer } from "../../components/copilot-sidebar/CopilotDisclaimer";
import ListPageStatusControl from "../../components/list-page/ListPageStatusControl";
import ShellIcon from "../../components/product-shell/ShellIcon";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useCopilotShowMode } from "../../hooks/useCopilotShowMode";
import {
  OPEN_SPLIT_LOCATION_STATE_KEY,
  OPEN_SPLIT_WORKSPACE_EVENT,
  readOpenSplitTransactionId,
  type OpenSplitWorkspaceDetail,
} from "../../utils/openSplitWorkspace";
import "../../components/list-page/list-page.css";
import "./bank-accounts.css";
import "./transactions.css";

const NON_SPLIT_ACTIONS = [
  { id: "attach", label: "Attach", icon: IconPaperclip },
  { id: "comment", label: "Comment", icon: IconMessage },
] as const;

const SAVING_DELAY_MS = 900;
const SAVED_VISIBLE_MS = 3000;

// Kept in sync manually with the `@media (max-width: 430px)` breakpoint in
// transactions.css/product-shell.css. Carbon's ButtonToggle only goes down
// to "small" — there's no smaller "extra-small"/"xs" size — so that's the
// most compact the Draft/Completed toggle can get at this width.
// Drives the size prop on the title-row controls (they take a size prop, so
// this can't be done in CSS). Matches the 800px breakpoint the stylesheet uses
// for the same layout step-down, where the header stacks and the tiles tighten.
const COMPACT_CONTROLS_QUERY = "(max-width: 800px)";

// Labels carry live example dates, so they stay correct as time passes
// rather than going stale the way the old hardcoded quarter did. Built once
// at module load — the page isn't long-lived enough to cross midnight.
// The list no longer offers an "all time" option, so both selects open on the
// current month — the only preset guaranteed to describe "now".
const DEFAULT_DATE_RANGE = "this-week";

// Carbon's DateRange exchanges dates as ISO "yyyy-mm-dd" strings (or null),
// so translate at the boundary and keep real Dates in state.
function toRawDate(date: Date | null) {
  if (!date) return null;
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function fromRawDate(raw: string | null) {
  if (!raw) return null;
  const parsed = new Date(`${raw}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

const SORT_OPTIONS = [
  { value: "newest", text: "Newest first" },
  { value: "oldest", text: "Oldest first" },
  { value: "highest", text: "Highest amount" },
  { value: "lowest", text: "Lowest amount" },
] as const;

/* Carbon's Select displays its current value in a plain read-only <input>,
   and HTML text inputs never size themselves to their `value` — only to an
   explicit width/`size` attribute. Left unset, the browser just falls back
   to its generic default (~185px), so every Select ends up the same width
   regardless of what's actually selected: "no min-width, let it shrink to
   content" (a rule this file has tried before) can't work here, because
   there's no *content* the input's own intrinsic size is aware of.
   To make "Sort by" and "Date range" flex to fit their content, measure
   every option's label with Canvas and take the largest — a *fixed* width
   per select, based on the widest thing it could ever show, not the
   current selection. Sizing to the current selection instead was tried
   first, but it made the box visibly resize every time you picked a new
   option, which reads as janky rather than "flexed to content". Capped at
   TOOLBAR_SELECT_MAX_WIDTH_PX as a safety net for any future long option
   text. */
const TOOLBAR_SELECT_CHROME_PX = 50;
const TOOLBAR_SELECT_FONT = '14px "Sage UI", sans-serif';
const TOOLBAR_SELECT_MAX_WIDTH_PX = 260;

// Kept in sync manually with .toolbar-search's fixed `width` in
// transactions.css. (The toolbar's item gap isn't a constant here — it
// comes from --tile-gap, which changes at the 800px breakpoint, so it's
// read live from computed style instead.)
const TOOLBAR_SEARCH_WIDTH_PX = 200;


let toolbarSelectMeasureContext: CanvasRenderingContext2D | null | undefined;

function measureToolbarSelectWidth(text: string): number {
  if (toolbarSelectMeasureContext === undefined) {
    toolbarSelectMeasureContext = document.createElement("canvas").getContext("2d");
  }
  if (!toolbarSelectMeasureContext) return 0;
  toolbarSelectMeasureContext.font = TOOLBAR_SELECT_FONT;
  // +2px buffer against subpixel rounding differences between Canvas'
  // measurement and the browser's own text layout.
  return Math.ceil(toolbarSelectMeasureContext.measureText(text).width + 2) + TOOLBAR_SELECT_CHROME_PX;
}

function measureMaxToolbarSelectWidth(options: readonly { text: string }[]): number {
  const widest = Math.max(...options.map((option) => measureToolbarSelectWidth(option.text)));
  return Math.min(widest, TOOLBAR_SELECT_MAX_WIDTH_PX);
}

const SOURCE_OPTIONS = [
  { value: "manual", text: "Manually entered" },
  { value: "connected-bank", text: "Connected bank" },
  { value: "imported", text: "Imported from statement" },
] as const;

const TRANSACTION_TYPE_OPTIONS = [
  { value: "money-in", label: "Money in" },
  { value: "money-out", label: "Money out" },
  { value: "transfers", label: "Bank, credit card or cash transfer" },
  { value: "refunds", label: "Refunds" },
  { value: "journals", label: "Journals" },
] as const;

/** Four filters that are all the same shape — an off-by-default checkbox
    that narrows the list to just that kind of transaction — driven from
    one array + one state object rather than four near-identical blocks. */
const BOOLEAN_FILTERS = [
  { id: "attachments", label: "Attachments only" },
  { id: "comments", label: "Unread comments only" },
  { id: "disallowable", label: "Disallowable transactions only" },
  { id: "categorised-by-ai", label: "Categorised by AI only" },
] as const;

const TRANSACTION_STATUS_OPTIONS = [
  { id: "draft", label: "Draft", panelId: "transactions-panel-draft" },
  { id: "completed", label: "Completed", panelId: "transactions-panel-completed" },
] as const;

function isTransactionStatus(value: string | null): value is TransactionStatus {
  return value === "draft" || value === "completed";
}

/** Carbon types ActionPopoverItem children as `string`. Tabler icons keep labels aligned. */
function menuItemLabel(icon: TablerIcon, label: string) {
  return (
    <span className="transactions-page__menu-item">
      <span className="transactions-page__menu-item-icon" aria-hidden>
        <ShellIcon icon={icon} size={16} />
      </span>
      <span className="transactions-page__menu-item-label">{label}</span>
    </span>
  ) as unknown as string;
}

/**
 * PROTOTYPE: map a sole-trader card transaction into the shared banking split
 * workspace shape from ai-accounting (BankTransactionMatchWorkspace / Split).
 */
function toBankTransactionForSplit(
  transaction: Transaction,
  categoryValue: string,
): BankAccountTransaction {
  const description = transaction.description.trim();
  const lowerDescription = description.toLowerCase();
  const merchantDomain = lowerDescription.includes("toolstation")
    ? "toolstation.com"
    : lowerDescription.includes("screwfix")
      ? "screwfix.com"
      : undefined;
  const merchantName = merchantDomain === "toolstation.com"
    ? "Toolstation"
    : merchantDomain === "screwfix.com"
      ? "Screwfix"
      : description || transaction.avatar.label;

  return {
    id: transaction.id,
    date: transaction.date,
    description,
    merchantName,
    merchantType: "Merchant",
    merchantDomain,
    amount: transaction.amount,
    status: "unprocessed",
    category: getCategoryLabel(categoryValue) || categoryValue,
    contact: merchantName,
    sourceAccountName: transaction.account,
    vatRate: "Standard 20%",
    attachmentCount: transaction.attachmentCount,
  };
}

/** Card (tile) layout — ported from sole-trader-updates. */
export default function SoleTraderTransactionCardView({
  embedded = false,
}: {
  /** When true, the parent page supplies the merged Banking header and chrome. */
  embedded?: boolean;
}) {
  const { chat, reopenChat, openNewChat, view, taskName } = useAskSageCopilot();
  const [copilotShowMode] = useCopilotShowMode("sidebar");
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFromUrl = searchParams.get("status");
  const reviewFromUrl = searchParams.get("review");
  const isCopilotWeekReview = reviewFromUrl === COPILOT_WEEK_REVIEW_QUERY_VALUE;
  const [status, setStatus] = useState<TransactionStatus>(() =>
    isTransactionStatus(statusFromUrl) ? statusFromUrl : "completed",
  );

  const askCopilotAboutTransaction = useCallback(
    (transaction: Transaction) => {
      // Attach context first so the floating pill can expand and show the chip.
      chat.addComposerContextPill({
        id: `page-transaction:${transaction.id}`,
        label: transaction.description,
        subtitle: `${formatTransactionAmount(transaction.amount)} · ${transaction.date}`,
        icon: IconSparkles,
      });

      // Floating mode: stay on the page — the pill opens compose with the chip.
      // Sidebar mode: open the docked chat so the chip lands in that composer.
      if (copilotShowMode === "floating") {
        return;
      }

      // Cold open needs New chat chrome (recents / expand / close). Soft reopen
      // keeps an existing thread and its title bar.
      if (view !== "chat") {
        if (taskName || chat.messages.length > 0) {
          reopenChat();
        } else {
          openNewChat();
        }
      }
    },
    [chat, copilotShowMode, openNewChat, reopenChat, taskName, view],
  );

  useEffect(() => {
    if (isTransactionStatus(statusFromUrl) && statusFromUrl !== status) {
      setStatus(statusFromUrl);
    }
  }, [status, statusFromUrl]);

  const handleStatusChange = useCallback(
    (nextStatus: string) => {
      if (!isTransactionStatus(nextStatus)) return;
      setStatus(nextStatus);
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          next.set("status", nextStatus);
          // Leaving the deep-link restores the normal Completed/Draft lists.
          next.delete("review");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
  const [categoryByTransaction, setCategoryByTransaction] = useState<Record<string, string>>(
    () => Object.fromEntries(TRANSACTIONS.map((t) => [t.id, t.category])),
  );
  /** Local split counts so posting from the shared workspace updates the card. */
  const [splitCountByTransaction, setSplitCountByTransaction] = useState<
    Record<string, number | undefined>
  >(() =>
    Object.fromEntries(TRANSACTIONS.map((transaction) => [transaction.id, transaction.splitCount])),
  );
  /** Transaction currently open in the Split workspace (null when closed). */
  const [splittingTransactionId, setSplittingTransactionId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState(DEFAULT_DATE_RANGE);
  const [sortBy, setSortBy] = useState("newest");
  const [banksPanelOpen, setBanksPanelOpen] = useState(false);
  // Feed health lives in state rather than being read straight off the data, so
  // the prototype's Reconnect action can heal an account and stamp it with a
  // fresh sync time.
  const [bankFeeds, setBankFeeds] = useState(() =>
    Object.fromEntries(
      CONNECTED_BANKS.map((bank) => [
        bank.id,
        {
          connection: bank.connection,
          updatedAt: bank.connection === "connected" ? TRANSACTIONS_LAST_SYNCED : null,
        },
      ]),
    ) as Record<string, { connection: ConnectedBank["connection"]; updatedAt: string | null }>,
  );

  const reconnectBank = (bankId: string) =>
    setBankFeeds((previous) => ({
      ...previous,
      [bankId]: { connection: "connected", updatedAt: formatSyncedNow() },
    }));

  const banksNeedingAction = CONNECTED_BANKS.filter(
    (bank) => bankFeeds[bank.id].connection === "action-needed",
  ).length;
  const bankLogoDomains = useMemo(
    () => CONNECTED_BANKS.map((bank) => bank.institutionDomain),
    [],
  );
  const bankAlertDomains = useMemo(
    () =>
      new Set(
        CONNECTED_BANKS.filter(
          (bank) => bankFeeds[bank.id].connection === "action-needed",
        ).map((bank) => bank.institutionDomain),
      ),
    [bankFeeds],
  );

  // Bulk selection. `bulkMode` swaps the filter tile for the bulk actions
  // tile and reveals a checkbox on every transaction.
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filterYearMode, setFilterYearMode] = useState<"tax-year" | "calendar-year">("tax-year");

  // Quarter boundaries follow the sidebar's Year toggle, so the option labels
  // and the bounds they resolve to are rebuilt whenever it changes — and both
  // the toolbar and the sidebar read from the same list.
  const dateRangeOptions = useMemo(
    () => buildDateRangeOptions(undefined, filterYearMode),
    [filterYearMode],
  );

  // The toolbar offers presets only — a custom range needs two date fields,
  // which belong in the sidebar where there's room for them.
  const toolbarDateRangeOptions = useMemo(
    () => dateRangeOptions.filter((option) => option.value !== "custom"),
    [dateRangeOptions],
  );
  const [filterDateRange, setFilterDateRange] = useState(DEFAULT_DATE_RANGE);
  const [filterCustomRange, setFilterCustomRange] = useState<{
    from: Date | null;
    to: Date | null;
  }>({ from: null, to: null });
  const [filterCategory, setFilterCategory] = useState("all");
  const [booleanFilters, setBooleanFilters] = useState<Record<string, boolean>>({});
  const [valueFrom, setValueFrom] = useState("");
  const [valueTo, setValueTo] = useState("");
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  const [filterBanks, setFilterBanks] = useState<string[]>(["all"]);
  const [filterSource, setFilterSource] = useState("all");
  const [saveStatus, setSaveStatus] = useState<Record<string, "saving" | "saved">>({});
  const [helpDecide, setHelpDecide] = useState<{
    transactionId: string;
    categoryOptions: ReturnType<typeof getCategoryOptions>;
  } | null>(null);
  const [helpDecideChoice, setHelpDecideChoice] = useState("");
  const [helpDecideFilter, setHelpDecideFilter] = useState("");


  const saveTimers = useRef<Record<string, number[]>>({});

  // Matches on both label and description — the descriptions carry the
  // concrete examples ("solicitors", "overdrafts", …) people are most
  // likely to search by, which the labels alone don't cover.
  const helpDecideTransaction = useMemo(
    () => TRANSACTIONS.find((transaction) => transaction.id === helpDecide?.transactionId) ?? null,
    [helpDecide],
  );

  // Scripted "Help me decide" conversation. The composer fills itself with an
  // example description (prototype stand-in for typing or speaking), Copilot
  // asks one follow-up, and the answer narrows the list to a single category.
  type HelpDecideMessage = { from: "user" | "copilot"; text: string };
  const [chatMessages, setChatMessages] = useState<HelpDecideMessage[]>([]);
  const [chatDraft, setChatDraft] = useState("");
  const [chatAwaitingAnswer, setChatAwaitingAnswer] = useState(false);
  const [chatListening, setChatListening] = useState(false);
  const [recommendedCategory, setRecommendedCategory] = useState<string | null>(null);
  const [helpDecideMode, setHelpDecideMode] = useState<"list" | "chat">("list");
  const chatTimers = useRef<number[]>([]);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);



  const helpDecideScript = useMemo(
    () => (helpDecideTransaction ? getHelpDecideScript(helpDecideTransaction) : null),
    [helpDecideTransaction],
  );

  const resetChat = useCallback(() => {
    chatTimers.current.forEach((id) => window.clearTimeout(id));
    chatTimers.current = [];
    setChatMessages([]);
    setChatDraft("");
    setChatAwaitingAnswer(false);
    setChatListening(false);
    setRecommendedCategory(null);
    setHelpDecideMode("list");
  }, []);

  /** Prototype: clicking the composer (or the mic) drops the example in. */
  const fillExample = () => {
    if (!helpDecideScript || chatDraft) return;
    setChatListening(true);
    const words = helpDecideScript.phrase.split(" ");
    words.forEach((_word: string, index: number) => {
      chatTimers.current.push(
        window.setTimeout(() => {
          setChatDraft(words.slice(0, index + 1).join(" "));
        }, 120 + index * 90),
      );
    });
    chatTimers.current.push(
      window.setTimeout(() => setChatListening(false), 120 + words.length * 90),
    );
  };

  const sendDescription = () => {
    if (!helpDecideScript || !chatDraft.trim()) return;
    const said = chatDraft.trim();
    setChatMessages([{ from: "user", text: said }]);
    setChatDraft("");
    setChatListening(false);
    chatTimers.current.push(
      window.setTimeout(() => {
        setChatMessages((previous) => [
          ...previous,
          { from: "copilot", text: helpDecideScript.question },
        ]);
        setChatAwaitingAnswer(true);
      }, 700),
    );
  };

  const answerFollowUp = (answer: { label: string; category: string; reason: string }) => {
    setChatAwaitingAnswer(false);
    setChatMessages((previous) => [...previous, { from: "user", text: answer.label }]);
    chatTimers.current.push(
      window.setTimeout(() => {
        setChatMessages((previous) => [...previous, { from: "copilot", text: answer.reason }]);
        setHelpDecideChoice(answer.category);
        setRecommendedCategory(answer.category);
      }, 700),
    );
  };

  useEffect(() => resetChat, [resetChat]);

  // Reset then measure: scrollHeight only shrinks back if the height is
  // cleared first, so deleting text collapses the composer again.
  useEffect(() => {
    const node = chatInputRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${node.scrollHeight}px`;
  }, [chatDraft]);

  // Keeps the newest turn in view. Runs after commit, so it sees the bubble
  // that just grew (a requestAnimationFrame here measured the old height and
  // stopped short of the bottom).
  useEffect(() => {
    const node = chatScrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [chatMessages, recommendedCategory, chatAwaitingAnswer]);

  const helpDecideOptions = useMemo(() => {
    const options = helpDecide?.categoryOptions ?? [];
    if (recommendedCategory) {
      return options.filter((option) => option.value === recommendedCategory);
    }
    const query = helpDecideFilter.trim().toLowerCase();
    if (!query) return options;
    return options.filter(
      (category) =>
        category.label.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query),
    );
  }, [helpDecide, helpDecideFilter, recommendedCategory]);
  const [isCompactControls, setIsCompactControls] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(COMPACT_CONTROLS_QUERY).matches : false,
  );

  useEffect(() => {
    const media = window.matchMedia(COMPACT_CONTROLS_QUERY);
    const onChange = () => setIsCompactControls(media.matches);

    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const dateRangeWidth = useMemo(
    () => measureMaxToolbarSelectWidth(toolbarDateRangeOptions),
    [toolbarDateRangeOptions],
  );
  const sortByWidth = useMemo(() => measureMaxToolbarSelectWidth(SORT_OPTIONS), []);

  // Bulk actions/Filters are pinned and always visible; Date range, Search
  // and Sort by (in that display order) collapse one at a time — Sort by
  // first, then Search, then Date range — whenever the toolbar doesn't have
  // room for all three. `toolbarVisibleCount` is how many of those three,
  // counting from Date range, currently fit.
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const bulkActionsRef = useRef<HTMLSpanElement | null>(null);
  const filtersButtonRef = useRef<HTMLSpanElement | null>(null);
  const [toolbarVisibleCount, setToolbarVisibleCount] = useState(3);

  useEffect(() => {
    const toolbar = toolbarRef.current;
    const bulkActions = bulkActionsRef.current;
    const filtersButton = filtersButtonRef.current;
    if (!toolbar || !bulkActions || !filtersButton) return;

    // Order matters: this is display order, and also collapse priority —
    // last entry is dropped first.
    const itemWidths = [dateRangeWidth, TOOLBAR_SEARCH_WIDTH_PX, sortByWidth];

    const recalculate = () => {
      const toolbarStyle = getComputedStyle(toolbar);
      const horizontalPadding =
        parseFloat(toolbarStyle.paddingLeft) + parseFloat(toolbarStyle.paddingRight);
      const available = toolbar.clientWidth - horizontalPadding;
      // Read the gap live rather than hardcoding it: it comes from
      // --tile-gap, which steps down at the 800px breakpoint.
      const itemGap = parseFloat(toolbarStyle.columnGap) || 0;
      // Bulk actions (far right) and Filters are pinned; collapsible fields sit
      // before Filters — measure both pinned controls separately for fit math.
      const pinnedWidth =
        bulkActions.getBoundingClientRect().width +
        filtersButton.getBoundingClientRect().width +
        itemGap;

      let count = 0;
      let used = pinnedWidth;
      for (const itemWidth of itemWidths) {
        const next = used + itemGap + itemWidth;
        if (next > available) break;
        used = next;
        count += 1;
      }
      setToolbarVisibleCount(count);
    };

    recalculate();
    const observer = new ResizeObserver(recalculate);
    observer.observe(toolbar);
    return () => observer.disconnect();
  }, [dateRangeWidth, sortByWidth]);

  const dateBounds = useMemo(
    () => getDateRangeBounds(dateRange, { yearMode: filterYearMode }),
    [dateRange, filterYearMode],
  );

  const transactions = useMemo(() => {
    const filtered = TRANSACTIONS.filter((transaction) => {
      if (transaction.status !== status) return false;
      // PROTOTYPE: For you “Review transactions” → only Copilot’s five this week.
      if (isCopilotWeekReview) {
        return isCopilotReviewedThisWeekTransaction(transaction.id);
      }
      return isTransactionInRange(transaction, dateBounds);
    });
    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return transactionDateValue(a.date) - transactionDateValue(b.date);
        case "highest":
          return b.amount - a.amount;
        case "lowest":
          return a.amount - b.amount;
        case "newest":
        default:
          return transactionDateValue(b.date) - transactionDateValue(a.date);
      }
    });
  }, [status, sortBy, dateBounds, isCopilotWeekReview]);

  // Two selectable sets: what the date range and search have left on screen,
  // and every transaction in the current Draft/Completed tab. "All items"
  // reaches past the current filter, so selection can't be scoped to what's
  // visible — the denominator is the wider set for the same reason.
  const pageIds = useMemo(() => transactions.map((t) => t.id), [transactions]);
  const allIds = useMemo(
    () => TRANSACTIONS.filter((t) => t.status === status).map((t) => t.id),
    [status],
  );
  const selectedCount = selectedIds.length;

  const toggleSelected = (transactionId: string) =>
    setSelectedIds((previous) =>
      previous.includes(transactionId)
        ? previous.filter((id) => id !== transactionId)
        : [...previous, transactionId],
    );

  // Totals come from the same filtered array the list renders, so they can
  // never drift from what's on screen.
  const totals = useMemo(() => sumTransactionTotals(transactions), [transactions]);

  // Amount sorts don't respect date order, so date headings/grouping stop
  // making sense — those render as one ungrouped, unheaded list instead.
  const isAmountSort = sortBy === "highest" || sortBy === "lowest";

  const dateGroups = useMemo<TransactionDateGroup[]>(() => {
    if (isAmountSort) {
      return transactions.length ? [{ date: "", transactions }] : [];
    }
    // transactions is already sorted by date (newest or oldest first), so
    // matching dates are already contiguous — just cluster them, no need
    // to re-sort as groupTransactionsByDate does (which would clobber
    // "oldest first").
    const groups: TransactionDateGroup[] = [];
    for (const transaction of transactions) {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.date === transaction.date) {
        lastGroup.transactions.push(transaction);
      } else {
        groups.push({ date: transaction.date, transactions: [transaction] });
      }
    }
    return groups;
  }, [transactions, isAmountSort]);

  // The category select's popover should match the select's own current
  // rendered width (see .transactions-page__tile-category-select, which
  // itself flexes with available space) rather than a fixed px value —
  // measured live per row via ResizeObserver and fed back in as
  // `listWidth`. Falls back to CATEGORY_SELECT_DEFAULT_WIDTH_PX until the
  // first measurement lands.
  const categorySelectRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [categorySelectWidths, setCategorySelectWidths] = useState<Record<string, number>>({});

  // The observer's first callback is async. Until it lands there is no real
  // width to give the list, so `listWidth` is left undefined and Carbon sizes
  // the list to the field itself — previously a fixed fallback was passed,
  // which rendered the list at the wrong width if a menu was opened inside
  // that window ("looks broken on first open, fine afterwards").
  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      setCategorySelectWidths((previous) => {
        let changed = false;
        const next = { ...previous };
        for (const entry of entries) {
          const transactionId = (entry.target as HTMLElement).dataset.transactionId;
          if (!transactionId) continue;
          const width = Math.round(entry.contentRect.width);
          if (next[transactionId] !== width) {
            next[transactionId] = width;
            changed = true;
          }
        }
        return changed ? next : previous;
      });
    });
    categorySelectRefs.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [transactions]);

  const handleCategoryChange = (transactionId: string, value: string) => {
    setCategoryByTransaction((previous) => ({ ...previous, [transactionId]: value }));

    (saveTimers.current[transactionId] ?? []).forEach((timerId) => window.clearTimeout(timerId));

    const savingTimer = window.setTimeout(() => {
      setSaveStatus((previous) => ({ ...previous, [transactionId]: "saved" }));

      const clearTimer = window.setTimeout(() => {
        setSaveStatus((previous) => {
          const next = { ...previous };
          delete next[transactionId];
          return next;
        });
      }, SAVED_VISIBLE_MS);

      saveTimers.current[transactionId] = [clearTimer];
    }, SAVING_DELAY_MS);

    setSaveStatus((previous) => ({ ...previous, [transactionId]: "saving" }));
    saveTimers.current[transactionId] = [savingTimer];
  };

  const openSplitWorkspace = useCallback((transactionId: string) => {
    setSplittingTransactionId(transactionId);
  }, []);

  const resolveSplitTransactionId = useCallback((requested?: string | null) => {
    if (requested && requested !== "auto") {
      const match = TRANSACTIONS.find((transaction) => transaction.id === requested);
      if (match) return match.id;
    }
    // Prefer a money-out completed line so Split opens on a realistic payment.
    return (
      TRANSACTIONS.find(
        (transaction) => transaction.status === "completed" && transaction.amount < 0,
      )?.id ?? TRANSACTIONS[0]?.id ?? null
    );
  }, []);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onOpenSplit = (event: Event) => {
      const detail = (event as CustomEvent<OpenSplitWorkspaceDetail>).detail;
      const transactionId = resolveSplitTransactionId(detail?.transactionId);
      if (transactionId) openSplitWorkspace(transactionId);
    };
    window.addEventListener(OPEN_SPLIT_WORKSPACE_EVENT, onOpenSplit);
    return () => window.removeEventListener(OPEN_SPLIT_WORKSPACE_EVENT, onOpenSplit);
  }, [openSplitWorkspace, resolveSplitTransactionId]);

  useEffect(() => {
    const requestedId = readOpenSplitTransactionId(location.state);
    if (!requestedId) return;
    const transactionId = resolveSplitTransactionId(requestedId);
    if (transactionId) openSplitWorkspace(transactionId);

    // Clear the one-shot so refresh / back doesn't reopen Split.
    const nextState =
      location.state && typeof location.state === "object"
        ? { ...(location.state as Record<string, unknown>) }
        : {};
    delete nextState[OPEN_SPLIT_LOCATION_STATE_KEY];
    navigate(`${location.pathname}${location.search}`, {
      replace: true,
      state: Object.keys(nextState).length > 0 ? nextState : null,
    });
  }, [
    location.pathname,
    location.search,
    location.state,
    navigate,
    openSplitWorkspace,
    resolveSplitTransactionId,
  ]);

  const closeSplitWorkspace = () => {
    setSplittingTransactionId(null);
  };

  const postSplitWorkspace = (split: BankTransactionSplitPost) => {
    if (!splittingTransactionId) return;
    const transactionId = splittingTransactionId;
    const primaryLine = split.lines[0];

    setSplitCountByTransaction((previous) => ({
      ...previous,
      [transactionId]: Math.max(split.lines.length, 2),
    }));

    // PROTOTYPE: store the primary split line's category label on the card.
    // Sole-trader selects use HMRC values; after a split the dropdown is hidden.
    if (primaryLine?.category) {
      setCategoryByTransaction((previous) => ({
        ...previous,
        [transactionId]: primaryLine.category,
      }));
      setSaveStatus((previous) => ({ ...previous, [transactionId]: "saved" }));
      window.setTimeout(() => {
        setSaveStatus((previous) => {
          const next = { ...previous };
          delete next[transactionId];
          return next;
        });
      }, SAVED_VISIBLE_MS);
    }

    setSplittingTransactionId(null);
  };

  const splittingTransaction = useMemo(() => {
    if (!splittingTransactionId) return null;
    const transaction = TRANSACTIONS.find((entry) => entry.id === splittingTransactionId);
    if (!transaction) return null;
    return toBankTransactionForSplit(
      transaction,
      categoryByTransaction[transaction.id] ?? transaction.category,
    );
  }, [categoryByTransaction, splittingTransactionId]);

  const bankStatusStack = (
    <BankAccountHeaderLogoStack
      domains={bankLogoDomains}
      alertDomains={bankAlertDomains}
    />
  );

  const pageShell = (
    <div
      className={
        embedded
          ? "transactions-page transactions-page--embedded"
          : "product-shell-page transactions-page"
      }
    >
      {!embedded ? (
      <div className="transactions-page__header-row">
          <Typography variant="h1" as="h1" m={0}>
            Transactions
          </Typography>

        {/*
          One status bar for everything describing the page's data source. Ordered
          by what matters when something is wrong: a broken feed first (it stops
          data arriving at all), then the AI allowance (it stops categorisation),
          then the passive "last updated". Segments are buttons that open detail
          for their own concern; the bar itself is a single bordered surface so
          they read as one control, not three chips.
        */}
        <div
          className={`transactions-page__statusbar${
            banksNeedingAction ? " transactions-page__statusbar--alert" : ""
          }`}
        >
          {bankStatusStack}

          <PopoverContainer
            open={banksPanelOpen}
            onOpen={() => setBanksPanelOpen(true)}
            onClose={() => setBanksPanelOpen(false)}
            position="right"
            renderOpenComponent={({ ref, onClick }) => (
              /* The ref goes on a wrapper we control, so the trigger can switch
                 between a button and a Link without either needing to forward
                 refs. */
              <span ref={ref as React.Ref<HTMLSpanElement>}>
                {banksNeedingAction ? (
                  <button
                    type="button"
                    onClick={onClick}
                    className="transactions-page__statusbar-segment transactions-page__statusbar-segment--accounts"
                    aria-label={`${banksNeedingAction} of ${CONNECTED_BANKS.length} accounts need reconnecting. Show accounts`}
                  >
                    <ShellIcon icon={IconAlertCircle} size={16} />
                    <span>
                      {banksNeedingAction} of {CONNECTED_BANKS.length} accounts disconnected
                    </span>
                  </button>
                ) : (
                  /* Same shape as the alert state — icon plus label — so the two
                     read as one control that changes state, not two designs. */
                  <button
                    type="button"
                    onClick={onClick}
                    className="transactions-page__statusbar-segment transactions-page__statusbar-segment--accounts"
                    aria-label={`${CONNECTED_BANKS.length} accounts connected. Show accounts`}
                  >
                    <ShellIcon icon={IconCircleCheck} size={16} />
                    <span>{CONNECTED_BANKS.length} accounts connected</span>
                  </button>
                )}
              </span>
            )}
          >
            <div className="transactions-page__banks-panel">
              <ul className="transactions-page__banks-list">
                {CONNECTED_BANKS.map((bank) => {
                  const feed = bankFeeds[bank.id];
                  const needsAction = feed.connection === "action-needed";

                  return (
                    <li key={bank.id} className="transactions-page__banks-item">
                      <BankAccountHeaderLogoStack
                        domains={[bank.institutionDomain]}
                        alertDomains={
                          needsAction
                            ? new Set([bank.institutionDomain])
                            : undefined
                        }
                        aria-hidden={false}
                      />

                      <span className="transactions-page__banks-text">
                        <span className="transactions-page__banks-name">{bank.name}</span>
                        {/* Status is the pill's job now — it carries the same
                            meaning as the old dot plus note, in less space. */}
                        {/* Outline rather than filled: three solid pills in a
                            short list read as heavier than the account names
                            they describe. */}
                        <Pill
                          pillRole="status"
                          size="S"
                          colorVariant={needsAction ? "negative" : "positive"}
                        >
                          {needsAction ? "Disconnected" : "Connected"}
                        </Pill>
                        {/* Only healthy feeds carry a sync line — on a
                            disconnected one the pill already says it isn't
                            syncing, and the Reconnect button below fills the
                            space the line used to hold. */}
                        {feed.updatedAt ? (
                          <span className="transactions-page__banks-updated">
                            Updated {feed.updatedAt}
                          </span>
                        ) : null}

                        {/* Inline under the account's details rather than in the
                            trailing controls: out there it widened the whole row
                            and pushed the panel past the clipping edge on narrow
                            screens. */}
                        {needsAction ? (
                          <ButtonNext
                            variantType="primary"
                            size="small"
                            mb={0}
                            onClick={() => reconnectBank(bank.id)}
                          >
                            Reconnect
                          </ButtonNext>
                        ) : null}
                      </span>

                      {/* Only the overflow menu sits out here now, in a fixed-width
                          slot so it lands on the same x in every row. */}
                      <span className="transactions-page__banks-item-actions">
                        <span className="transactions-page__banks-item-menu">
                          <ActionPopover aria-label={`Actions for ${bank.name}`}>
                            <ActionPopoverItem onClick={() => undefined}>
                              Edit name
                            </ActionPopoverItem>
                            <ActionPopoverItem onClick={() => undefined}>
                              Disconnect
                            </ActionPopoverItem>
                          </ActionPopover>
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="transactions-page__banks-actions">
                <ButtonNext
                  variantType="secondary"
                  size="small"
                  onClick={() => undefined}
                >
                  <span className="transactions-page__button-with-icon">
                    <ShellIcon icon={IconPlus} size={16} />
                    Connect an account
                  </span>
                </ButtonNext>
              </div>
            </div>
          </PopoverContainer>


        </div>
        <div className="transactions-page__header-actions">
          {/* MultiActionButton rather than SplitButton: every option lives in
              the menu, so there is no separate primary action for the main
              half to perform. */}
          <MultiActionButton
            text="Add"
            buttonType="primary"
            aria-label="Add"
            size={isCompactControls ? "small" : undefined}
          >
            <Button onClick={() => undefined}>Transaction</Button>
            <Button onClick={() => undefined}>Journal</Button>
            <Button onClick={() => undefined}>Import bank statement</Button>
          </MultiActionButton>
        </div>
      </div>
      ) : null}

      {/* Same segmented switcher as Invoices — spacing via __status-tabs / __toolbar-wrap. */}
      <div
        id="transactions-status-toggle"
        className="transactions-page__status-tabs list-page__tabs-bar"
      >
        <ListPageStatusControl
          activeId={status}
          ariaLabel="Filter transactions by status"
          onChange={handleStatusChange}
          options={TRANSACTION_STATUS_OPTIONS}
        />
      </div>

      <div className="transactions-page__toolbar-wrap">
        <Tile orientation="vertical" p={0}>
        {bulkMode ? (
          <TileContent>
          {/* Replaces the filter toolbar rather than sitting alongside it, so
              the tile keeps exactly the same footprint in both modes. */}
          <div className="transactions-page__bulkbar">
            <span className="transactions-page__bulkbar-count">
              {selectedCount} of {allIds.length} transactions selected
            </span>

            <MultiActionButton
              text="Select items"
              buttonType="secondary"
              size="small"
              mb={0}
            >
              <Button onClick={() => setSelectedIds(pageIds)}>
                All on this page ({pageIds.length})
              </Button>
              <Button onClick={() => setSelectedIds(allIds)}>
                All items ({allIds.length})
              </Button>
              <Button onClick={() => setSelectedIds([])}>Clear selection</Button>
            </MultiActionButton>

            <span className="transactions-page__bulkbar-divider" aria-hidden />

            <ButtonNext
              variantType="secondary"
              size="small"
              mb={0}
              disabled={selectedCount === 0}
              onClick={() => undefined}
            >
              Categorise
            </ButtonNext>
            <ButtonNext
              variantType="secondary"
              size="small"
              mb={0}
              disabled={selectedCount === 0}
              onClick={() => undefined}
            >
              Delete
            </ButtonNext>

            {/* Leaving bulk mode isn't one of the bulk actions, so it sits
                apart at the far right rather than beside Categorise/Delete. */}
            <span className="transactions-page__bulkbar-exit">
              <button
                type="button"
                className="transactions-page__bulkbar-exit-button"
                aria-label="Close bulk actions"
                onClick={() => {
                  setBulkMode(false);
                  setSelectedIds([]);
                }}
              >
                <ShellIcon icon={IconX} size={14} />
              </button>
            </span>
          </div>
          </TileContent>
        ) : (
        <>
        <TileContent>
        <div className="transactions-page__toolbar" ref={toolbarRef}>
        {toolbarVisibleCount >= 1 ? (
          <span className="transactions-page__toolbar-date-range" style={{ width: dateRangeWidth }}>
            <Select
              id="transactions-date-range"
              name="transactions-date-range"
              label="Date range"
              labelId="transactions-date-range-label"
              size="small"
              mb={0}
              listWidth={dateRangeWidth}
              listMaxHeight={320}
              value={dateRange}
              onChange={(event) => {
                setDateRange(String(event.target.value));
                // Changing the range leaves the Copilot-week deep-link filter.
                if (!isCopilotWeekReview) return;
                setSearchParams(
                  (previous) => {
                    const next = new URLSearchParams(previous);
                    next.delete("review");
                    return next;
                  },
                  { replace: true },
                );
              }}
            >
              {toolbarDateRangeOptions.map((option) => (
                <Option key={option.value} value={option.value} text={option.text} />
              ))}
            </Select>
          </span>
        ) : null}

        {toolbarVisibleCount >= 2 ? (
          <span className="transactions-page__toolbar-search">
            <Textbox
              id="transactions-search"
              name="transactions-search"
              label="Search"
              inputIcon="search"
              size="small"
              mb={0}
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </span>
        ) : null}

        {toolbarVisibleCount >= 3 ? (
          <span className="transactions-page__toolbar-sort" style={{ width: sortByWidth }}>
            <Select
              id="transactions-sort"
              name="transactions-sort"
              label="Sort by"
              labelId="transactions-sort-label"
              size="small"
              mb={0}
              value={sortBy}
              onChange={(event) => setSortBy(String(event.target.value))}
            >
              {SORT_OPTIONS.map((option) => (
                <Option key={option.value} value={option.value} text={option.text} />
              ))}
            </Select>
          </span>
        ) : null}

        <span className="transactions-page__toolbar-button" ref={filtersButtonRef}>
          <ButtonNext
            variantType="secondary"
            size="small"
            onClick={() => setFilterOpen(true)}
          >
            <span className="transactions-page__button-with-icon">
              <ShellIcon icon={IconFilter2} size={16} />
              Filters
            </span>
          </ButtonNext>
        </span>

        <span
          className="transactions-page__toolbar-button transactions-page__toolbar-button--end"
          ref={bulkActionsRef}
        >
          <ButtonNext
            variantType="secondary"
            size="small"
            mb={0}
            onClick={() => setBulkMode(true)}
          >
            <span className="transactions-page__button-with-icon">
              <ShellIcon icon={IconChecks} size={16} />
              Bulk actions
            </span>
          </ButtonNext>
        </span>
        </div>
        </TileContent>

        {/* Same TileFooter chrome as transaction cards — totals read as the pod footer. */}
        <TileFooter variant="transparent">
          <dl className="transactions-page__totals">
            <div className="transactions-page__totals-range">
              {transactions.length} {transactions.length === 1 ? "transaction" : "transactions"}
              <button
                type="button"
                className="transactions-page__totals-download"
                aria-label={`Download these ${transactions.length} transactions`}
                title="Download"
                onClick={() => undefined}
              >
                <ShellIcon icon={IconDownload} size={16} />
              </button>
            </div>
            <div className="transactions-page__totals-item">
              <dt>Total in</dt>
              <dd>{formatCurrency(totals.moneyIn)}</dd>
            </div>
            <div className="transactions-page__totals-item">
              <dt>Total out</dt>
              <dd>{formatCurrency(totals.moneyOut)}</dd>
            </div>
            <div className="transactions-page__totals-item transactions-page__totals-item--balance">
              <dt>Balance</dt>
              <dd>
                {totals.balance < 0 ? "−" : ""}
                {formatCurrency(totals.balance)}
              </dd>
            </div>
          </dl>
        </TileFooter>
        </>
        )}

        </Tile>
      </div>

      <Sidebar
        open={filterOpen}
        onCancel={() => setFilterOpen(false)}
        position="right"
        size="medium-small"
        header={<h2 style={{ margin: 0 }}>Filters</h2>}
        aria-label="Transaction filters"
      >
        <div className="transactions-page__filter-sidebar">
          <ButtonToggleGroup
            id="filter-year-mode"
            label="Year"
            value={filterYearMode}
            onChange={(_event, value) =>
              setFilterYearMode((value as typeof filterYearMode) ?? "tax-year")
            }
          >
            <ButtonToggle value="tax-year" size="medium">
              Tax year
            </ButtonToggle>
            <ButtonToggle value="calendar-year" size="medium">
              Calendar year
            </ButtonToggle>
          </ButtonToggleGroup>

          <Select
            id="filter-date-range"
            name="filter-date-range"
            label="Date range"
            size="small"
            listWidth={dateRangeWidth}
            listMaxHeight={320}
            value={filterDateRange}
            onChange={(event) => setFilterDateRange(String(event.target.value))}
          >
            {dateRangeOptions.map((option) => (
              <Option key={option.value} value={option.value} text={option.text} />
            ))}
          </Select>

          {filterDateRange === "custom" ? (
            <DateRange
              startLabel="From"
              endLabel="To"
              value={[
                toRawDate(filterCustomRange.from) ?? "",
                toRawDate(filterCustomRange.to) ?? "",
              ]}
              onChange={(event) =>
                setFilterCustomRange({
                  from: fromRawDate(event.target.value[0].rawValue),
                  to: fromRawDate(event.target.value[1].rawValue),
                })
              }
            />
          ) : null}

          <Select
            id="filter-category"
            name="filter-category"
            label="Category"
            size="small"
            listWidth={256}
            value={filterCategory}
            onChange={(event) => setFilterCategory(String(event.target.value))}
          >
            <Option value="all" text="All categories" />
            {[...MONEY_IN_CATEGORIES, ...MONEY_OUT_CATEGORIES].map((category) => (
              <Option key={category.value} value={category.value} text={category.label} />
            ))}
          </Select>

          <MultiSelect
            id="filter-banks"
            name="filter-banks"
            label="Banks"
            size="small"
            value={filterBanks}
            onChange={(event) =>
              setFilterBanks(
                Array.isArray(event.target.value)
                  ? event.target.value.map((value) => String(value))
                  : [],
              )
            }
          >
            <Option value="all" text="All banks" />
            {CONNECTED_BANKS.map((bank) => (
              <Option key={bank.name} value={bank.name} text={bank.name} />
            ))}
          </MultiSelect>

          <Select
            id="filter-source"
            name="filter-source"
            label="Source"
            size="small"
            value={filterSource}
            onChange={(event) => setFilterSource(String(event.target.value))}
          >
            <Option value="all" text="All sources" />
            {SOURCE_OPTIONS.map((option) => (
              <Option key={option.value} value={option.value} text={option.text} />
            ))}
          </Select>

          <CheckboxGroup legend="Transaction type" id="filter-transaction-type">
            {TRANSACTION_TYPE_OPTIONS.map((option) => (
              <Checkbox
                key={option.value}
                id={`filter-type-${option.value}`}
                label={option.label}
                checked={filterTypes.includes(option.value)}
                onChange={(event) =>
                  setFilterTypes((previous) =>
                    event.target.checked
                      ? [...previous, option.value]
                      : previous.filter((value) => value !== option.value),
                  )
                }
              />
            ))}
          </CheckboxGroup>

          <div className="transactions-page__filter-amount-row">
            <Decimal
              id="filter-value-from"
              name="filter-value-from"
              label="Value from"
              size="small"
              prefix="£"
              precision={2}
              allowEmptyValue
              value={valueFrom}
              onChange={(event) => setValueFrom(event.target.value.rawValue)}
            />
            <Decimal
              id="filter-value-to"
              name="filter-value-to"
              label="Value to"
              size="small"
              prefix="£"
              precision={2}
              allowEmptyValue
              value={valueTo}
              onChange={(event) => setValueTo(event.target.value.rawValue)}
            />
          </div>

          <CheckboxGroup legend="Show only" id="filter-boolean">
            {BOOLEAN_FILTERS.map((filter) => (
              <Checkbox
                key={filter.id}
                id={`filter-${filter.id}`}
                label={
                  filter.id === "categorised-by-ai" ? (
                    <span className="transactions-page__ai-filter-label">
                      {filter.label}
                      <span className="transactions-page__ai-filter-icon" aria-hidden>
                        <ShellIcon icon={IconSparkles} size={14} />
                      </span>
                    </span>
                  ) : (
                    filter.label
                  )
                }
                checked={booleanFilters[filter.id] ?? false}
                onChange={(event) =>
                  setBooleanFilters((previous) => ({
                    ...previous,
                    [filter.id]: event.target.checked,
                  }))
                }
              />
            ))}
          </CheckboxGroup>

          <div className="transactions-page__filter-actions">
            <ButtonNext
              variantType="tertiary"
              size="medium"
              onClick={() => {
                setFilterYearMode("tax-year");
                setFilterDateRange(DEFAULT_DATE_RANGE);
                setFilterCustomRange({ from: null, to: null });
                setFilterCategory("all");
                setBooleanFilters({});
                setValueFrom("");
                setValueTo("");
                setFilterTypes([]);
                setFilterBanks(["all"]);
                setFilterSource("all");
              }}
            >
              Clear all
            </ButtonNext>
            <ButtonNext variantType="primary" size="medium" onClick={() => setFilterOpen(false)}>
              Apply filters
            </ButtonNext>
          </div>
        </div>
      </Sidebar>

      <div
        id={status === "draft" ? "transactions-panel-draft" : "transactions-panel-completed"}
        role="tabpanel"
      >
      {dateGroups.map((group) => (
        <div key={group.date || "all"} className="transactions-page__date-group">
          {group.date ? <h2 className="transactions-page__date-heading">{group.date}</h2> : null}

          <ul className="transactions-page__list">
            {group.transactions.map((transaction) => {
              const isCredit = transaction.amount > 0;

              const categoryOptions = getCategoryOptions(transaction);
              const currentCategory = categoryByTransaction[transaction.id] ?? "";
              const showAiBadge =
                transaction.categorySetByAI && currentCategory === transaction.category;
              const categorySaveStatus = saveStatus[transaction.id];
              const splitCount =
                splitCountByTransaction[transaction.id] ?? transaction.splitCount;
              const isSplit = Boolean(splitCount && splitCount >= 2);
              // Transfers have exactly one valid category (see
              // TRANSFER_CATEGORY) — show it, but with nothing to pick from
              // there's no choice to offer, so the select is read-only.
              const isTransfer = transaction.pill === "Transfer";

              // Padding comes from --tile-pad/--tile-gap in
              // transactions.css (which step down at 800px), not px/py props
              // here — those are fixed values the breakpoint couldn't reach.
              const tileFooter = (
                <TileFooter variant="transparent">
                <div className="transactions-page__tile-bottom-row">
                  <div className="transactions-page__tile-actions">
                    {NON_SPLIT_ACTIONS.map((action) => {
                      const hasAttachments =
                        action.id === "attach" && Boolean(transaction.attachmentCount);

                      return (
                        <span key={action.id} data-tile-action={action.id}>
                          <ButtonNext size="xs" variantType="subtle">
                            <span className="transactions-page__button-with-icon transactions-page__button-with-icon--compact">
                              <ShellIcon icon={action.icon} size={14} />
                              {hasAttachments ? (
                                <span className="transactions-page__inline-badge-label">
                                  <Badge counter={transaction.attachmentCount} variant="subtle" />
                                  {(transaction.attachmentCount ?? 0) === 1
                                    ? "Attachment"
                                    : "Attachments"}
                                </span>
                              ) : (
                                action.label
                              )}
                            </span>
                          </ButtonNext>
                        </span>
                      );
                    })}

                    <span data-tile-action="ask-copilot">
                      <ButtonNext
                        size="xs"
                        variantType="subtle"
                        onClick={() => askCopilotAboutTransaction(transaction)}
                      >
                        <span className="transactions-page__button-with-icon transactions-page__button-with-icon--compact">
                          <ShellIcon icon={IconSparkles} size={14} />
                          Ask Copilot
                        </span>
                      </ButtonNext>
                    </span>

                    <span data-tile-action="actions">
                      <ActionPopover
                        aria-label="Transaction actions"
                        renderButton={(buttonProps) => (
                          <ButtonNext {...buttonProps} size="xs" variantType="subtle">
                            <span className="transactions-page__button-with-icon transactions-page__button-with-icon--compact">
                              <ShellIcon icon={IconDots} size={14} />
                              Actions
                            </span>
                          </ButtonNext>
                        )}
                      >
                        <ActionPopoverItem onClick={() => undefined}>
                          {menuItemLabel(IconPencil, "Edit")}
                        </ActionPopoverItem>
                        <ActionPopoverItem onClick={() => undefined}>
                          {menuItemLabel(IconReceiptRefund, "Record as refund")}
                        </ActionPopoverItem>
                        <ActionPopoverItem onClick={() => undefined}>
                          {menuItemLabel(IconArrowsExchange, "Record as transfer")}
                        </ActionPopoverItem>
                        {/* Last item after a divider is styled destructive in
                            transactions.css — keep Delete last. */}
                        <ActionPopoverDivider />
                        <ActionPopoverItem onClick={() => undefined}>
                          {menuItemLabel(IconTrash, "Delete")}
                        </ActionPopoverItem>
                      </ActionPopover>
                    </span>
                  </div>
                </div>
                </TileFooter>
              );

              return (
                <li key={transaction.id}>
                  <Tile orientation="vertical" p={0}>
                    <TileContent>
                    <div className="transactions-page__tile-top">
                    {bulkMode ? (
                      <span className="transactions-page__tile-select">
                        <Checkbox
                          id={`select-${transaction.id}`}
                          aria-label={`Select ${transaction.description}`}
                          checked={selectedIds.includes(transaction.id)}
                          onChange={() => toggleSelected(transaction.id)}
                          mb={0}
                        />
                      </span>
                    ) : null}
                    <div className="transactions-page__tile-main">
                      <div className="transactions-page__tile-text">
                        <div className="transactions-page__heading-row">
                          <span className="transactions-page__description">
                            {transaction.description}
                          </span>
                        </div>

                        <div className="transactions-page__tile-category">
                          {isSplit ? null : (
                            <span
                              className={`transactions-page__tile-category-select${
                                showAiBadge ? " transactions-page__tile-category-select--ai" : ""
                              }`}
                              data-transaction-id={transaction.id}
                              ref={(element) => {
                                if (!element) {
                                  categorySelectRefs.current.delete(transaction.id);
                                  return;
                                }
                                categorySelectRefs.current.set(transaction.id, element);

                                // Measure here, in the ref callback, rather than
                                // waiting for the ResizeObserver: its first
                                // callback is async, so a menu opened before it
                                // arrived got Carbon's default list width
                                // instead of the field's — the "wrong first
                                // time, right after a refresh" race.
                                const width = Math.round(element.getBoundingClientRect().width);
                                setCategorySelectWidths((previous) =>
                                  previous[transaction.id] === width
                                    ? previous
                                    : { ...previous, [transaction.id]: width },
                                );
                              }}
                            >
                              {showAiBadge ? (
                                <span
                                  className="transactions-page__ai-badge"
                                  title="Set by AI"
                                  aria-label="Set by AI"
                                >
                                  <ShellIcon icon={IconSparkles} size={14} />
                                </span>
                              ) : null}
                              <FilterableSelect
                                id={`category-${transaction.id}`}
                                name={`category-${transaction.id}`}
                                aria-label="Category"
                                size="small"
                                listWidth={categorySelectWidths[transaction.id]}
                                listMaxHeight={320}
                                listPlacement="bottom-start"
                                placeholder="Select a category"
                                readOnly={isTransfer}
                                value={currentCategory}
                                onChange={(event) => {
                                  handleCategoryChange(transaction.id, String(event.target.value));
                                }}
                                listActionButton={
                                  // Nothing to decide between on a transfer.
                                  isTransfer ? undefined : (
                                    <Link>
                                      <span className="transactions-page__list-action-link">
                                        <ShellIcon icon={IconHelp} size={16} />
                                        Help me decide
                                      </span>
                                    </Link>
                                  )
                                }
                                onListAction={() => {
                                  // Clear any previous conversation so the
                                  // dialog never opens mid-exchange about a
                                  // different transaction.
                                  resetChat();
                                  setHelpDecide({ transactionId: transaction.id, categoryOptions });
                                  setHelpDecideChoice(currentCategory);
                                  setHelpDecideFilter("");
                                }}
                              >
                                {categoryOptions.map((category) => (
                                  <Option key={category.value} value={category.value} text={category.label} />
                                ))}
                              </FilterableSelect>
                            </span>
                          )}
                          {/* Split and its saving/saved indicator are wrapped
                              together so they always share one line — even at
                              the 430px breakpoint, where .tile-category itself
                              stacks to a column, this inner row stays row-
                              direction regardless. save-row keeps a fixed
                              width so the indicator popping in/out doesn't
                              reflow Split next to it. */}
                          <span className="transactions-page__split-row">
                            <ButtonNext
                              size="xs"
                              variantType="subtle"
                              onClick={() => openSplitWorkspace(transaction.id)}
                              aria-label={
                                isSplit
                                  ? `Edit split for ${transaction.description}`
                                  : `Split ${transaction.description}`
                              }
                            >
                              <span className="transactions-page__button-with-icon transactions-page__button-with-icon--compact">
                                <ShellIcon icon={IconArrowsSplit2} size={14} />
                                {isSplit ? (
                                  <span className="transactions-page__inline-badge-label">
                                    <Badge counter={splitCount} variant="subtle" />
                                    categories
                                  </span>
                                ) : (
                                  "Split"
                                )}
                              </span>
                            </ButtonNext>

                            <span className="transactions-page__save-row">
                              {categorySaveStatus === "saving" ? (
                                <LoaderSpinner size="extra-small" showSpinnerLabel={false} />
                              ) : null}
                              {categorySaveStatus === "saved" ? (
                                <span className="transactions-page__save-status">
                                  <ShellIcon
                                    icon={IconCircleCheck}
                                    size={13}
                                    className="transactions-page__save-status-icon"
                                  />
                                  Saved
                                </span>
                              ) : null}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="transactions-page__tile-amount-block">
                      {/* Pill shares the amount's row at every width — to
                          the left of the figure above 800px, to its right
                          below. Pill is first in the DOM (so it reads
                          before the amount either way); the ≤800px side is
                          a CSS `order` swap. */}
                      <div className="transactions-page__amount-row">
                        {transaction.pill ? (
                          <Pill
                            pillRole="status"
                            size="S"
                            colorVariant="neutral"
                          >
                            {transaction.pill}
                          </Pill>
                        ) : null}
                        <span
                          className={`transactions-page__amount${
                            isCredit ? " transactions-page__amount--credit" : ""
                          }`}
                        >
                          {formatTransactionAmount(transaction.amount)}
                        </span>
                      </div>
                      {transaction.disallowableAmount ? (
                        <span className="transactions-page__disallowable">
                          {formatCurrency(transaction.disallowableAmount)} disallowable
                        </span>
                      ) : null}
                      <span className="transactions-page__account">{transaction.account}</span>
                    </div>
                  </div>
                    </TileContent>
                    {tileFooter}
                  </Tile>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      </div>

      {/* A sidebar rather than a dialog: the Copilot exchange can run to several
          turns, and a side panel gives it full height without the page behind
          it jumping between modes. */}
      <Sidebar
        open={helpDecide !== null}
        onCancel={() => {
          resetChat();
          setHelpDecide(null);
        }}
        position="right"
        size="medium-small"
        header={<h2 style={{ margin: 0 }}>Help me decide</h2>}
        aria-label="Help me decide a category"
      >
        <div className="transactions-page__hd">
          <Typography variant="p" as="p" mb={2} color="var(--colorsYin065)">
            Pick the category that best matches this transaction.
          </Typography>

          {/* Two routes to the same answer: pick a category yourself, or
              describe the payment and let Copilot narrow it down. */}
          <ButtonToggleGroup
            id="help-decide-mode"
            aria-label="How to choose a category"
            value={helpDecideMode}
            onChange={(_event, value) => setHelpDecideMode((value as "list" | "chat") ?? "list")}
            mb={2}
          >
            <ButtonToggle value="list" size="small">
              Pick from a list
            </ButtonToggle>
            <ButtonToggle value="chat" size="small">
              <span className="transactions-page__hd-toggle-label">
                <span
                  className={
                    helpDecideMode === "chat"
                      ? "transactions-page__ai-sparkle transactions-page__ai-sparkle--on-dark"
                      : "transactions-page__ai-sparkle"
                  }
                >
                  <ShellIcon icon={IconSparkles} size={16} />
                </span>
                Chat with Copilot
              </span>
            </ButtonToggle>
          </ButtonToggleGroup>

          {helpDecideMode === "chat" && helpDecideScript ? (
            <div className="transactions-page__hd-chatmode">
              {/* Transcript scrolls; the composer and the outcome stay put at
                  the bottom so the action is never scrolled out of reach. */}
              <div className="transactions-page__hd-chat" ref={chatScrollRef}>
                {/* Copilot opens the conversation, and restates the transaction
                    so it's unambiguous which one is being discussed. */}
                <div className="insight-card">
                  <div className="transactions-page__hd-bubble">
                    <span>
                      Tell me about this{" "}
                      {helpDecideTransaction && helpDecideTransaction.amount < 0
                        ? "expense"
                        : "payment"}{" "}
                      &mdash; what was it for?
                    </span>

                    {helpDecideTransaction ? (
                      <dl className="transactions-page__hd-facts">
                        <div>
                          <dt>Description</dt>
                          <dd>{helpDecideTransaction.description}</dd>
                        </div>
                        <div>
                          <dt>Amount</dt>
                          <dd>{formatTransactionAmount(helpDecideTransaction.amount)}</dd>
                        </div>
                        <div>
                          <dt>Date</dt>
                          <dd>{helpDecideTransaction.date}</dd>
                        </div>
                        <div>
                          <dt>Account</dt>
                          <dd>{helpDecideTransaction.account}</dd>
                        </div>
                      </dl>
                    ) : null}
                  </div>
                </div>

                {chatMessages.map((message, index) =>
                  message.from === "copilot" ? (
                    <div key={`copilot-${index}`} className="insight-card">
                      {/* The closing turn leads with the answer, then explains
                          it, then offers the action — the reason used to come
                          first, which buried the category it was justifying. */}
                      {recommendedCategory && index === chatMessages.length - 1 ? (
                        <div className="transactions-page__hd-bubble">
                          <span className="transactions-page__hd-reco-lead">
                            I'd put this in
                          </span>
                          <span className="transactions-page__hd-reco-value">
                            {getCategoryLabel(recommendedCategory)}
                          </span>
                          <span className="transactions-page__hd-reco-reason">
                            {message.text}
                          </span>
                          <ButtonNext
                            variantType="primary"
                            size="small"
                            mb={0}
                            onClick={() => {
                              if (helpDecide) {
                                handleCategoryChange(
                                  helpDecide.transactionId,
                                  recommendedCategory,
                                );
                              }
                              resetChat();
                              setHelpDecide(null);
                            }}
                          >
                            Use this category
                          </ButtonNext>
                        </div>
                      ) : (
                        <div className="transactions-page__hd-bubble">
                          <span>{message.text}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      key={`user-${index}`}
                      className="transactions-page__hd-msg transactions-page__hd-msg--user"
                    >
                      {message.text}
                    </div>
                  ),
                )}

                {chatAwaitingAnswer ? (
                  <div className="transactions-page__hd-answers">
                    {helpDecideScript.answers.map((answer) => (
                      <ButtonNext
                        key={answer.label}
                        variantType="secondary"
                        size="small"
                        mb={0}
                        onClick={() => answerFollowUp(answer)}
                      >
                        {answer.label}
                      </ButtonNext>
                    ))}
                  </div>
                ) : null}
              </div>

              {recommendedCategory ? null : (
                <div
                  className={`transactions-page__hd-composer${
                    chatListening ? " transactions-page__hd-composer--listening" : ""
                  }`}
                >
                  {/* A textarea, not an input: the composer grows with the text
                      rather than scrolling it out of sight on one line. */}
                  <textarea
                    ref={chatInputRef}
                    readOnly
                    rows={1}
                    className="transactions-page__hd-input"
                    placeholder="Describe what this payment was for…"
                    aria-label="Describe what this payment was for"
                    value={chatDraft}
                    onClick={fillExample}
                  />

                  <div className="transactions-page__hd-composer-actions">
                    <button
                      type="button"
                      className="transactions-page__hd-mic"
                      aria-label="Describe it out loud"
                      onClick={fillExample}
                    >
                      <ShellIcon icon={IconMicrophone} size={18} />
                    </button>
                    <button
                      type="button"
                      className="transactions-page__hd-send"
                      aria-label="Send"
                      disabled={!chatDraft.trim()}
                      onClick={sendDescription}
                    >
                      <ShellIcon icon={IconArrowUp} size={18} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="transactions-page__hd-listmode">
              <Textbox
                id="help-decide-filter"
                name="help-decide-filter"
                label="Search categories"
                size="small"
                mb={2}
                value={helpDecideFilter}
                onChange={(event) => setHelpDecideFilter(event.target.value)}
              />

              <div className="transactions-page__hd-list">
                {helpDecideOptions.length === 0 ? (
                  <Typography variant="p" as="p" m={0} color="var(--colorsYin065)">
                    No categories match \u201c{helpDecideFilter}\u201d.
                  </Typography>
                ) : (
                  <RadioButtonGroup
                    name="help-decide-category"
                    value={helpDecideChoice}
                    onChange={(event) => setHelpDecideChoice(event.target.value)}
                    size="small"
                  >
                    {helpDecideOptions.map((category) => (
                      <div key={category.value} className="transactions-page__help-decide-option">
                        <RadioButton
                          id={`help-decide-${category.value}`}
                          value={category.value}
                          label={
                            <Box>
                              <Typography variant="strong" as="p" m={0}>
                                {category.label}
                              </Typography>
                              <Typography variant="p" as="p" m={0} color="var(--colorsYin065)">
                                {category.description}
                              </Typography>
                            </Box>
                          }
                        />
                      </div>
                    ))}
                  </RadioButtonGroup>
                )}
              </div>

              <div className="transactions-page__hd-actions">
                <ButtonNext
                  variantType="tertiary"
                  size="medium"
                  onClick={() => {
                    resetChat();
                    setHelpDecide(null);
                  }}
                >
                  Cancel
                </ButtonNext>
                <ButtonNext
                  variantType="primary"
                  size="medium"
                  disabled={!helpDecideChoice}
                  onClick={() => {
                    if (helpDecide && helpDecideChoice) {
                      handleCategoryChange(helpDecide.transactionId, helpDecideChoice);
                    }
                    resetChat();
                    setHelpDecide(null);
                  }}
                >
                  Save
                </ButtonNext>
              </div>
            </div>
          )}

          {helpDecideMode === "chat" ? (
            <div className="transactions-page__hd-legal">
              <CopilotDisclaimer tone="muted" />
            </div>
          ) : null}
        </div>
      </Sidebar>

      {splittingTransaction ? (
        <BankTransactionMatchWorkspace
          transaction={splittingTransaction}
          variant="split"
          onCancel={closeSplitWorkspace}
          onSplitPost={postSplitWorkspace}
        />
      ) : null}
    </div>
  );

  return pageShell;
}

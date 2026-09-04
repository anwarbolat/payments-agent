import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Button from "carbon-react/lib/components/button";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  IconDeviceMobile,
  IconMail,
  IconTable,
  IconUpload,
} from "@tabler/icons-react";
import CompanionAppDialog from "../../components/bills/CompanionAppDialog";
import BillsTablePanel from "../../components/bills/BillsTablePanel";
import ListPageToolbar from "../../components/list-page/ListPageToolbar";
import ShellIcon from "../../components/product-shell/ShellIcon";
import SegmentedPageTabList from "../../components/product-tabs/SegmentedPageTabList";
import {
  BILLS_ALT_METHODS,
  BILLS_LIST_PAGE_SIZE,
  BILLS_LIST_TAB_IDS,
  BILLS_PAGE,
  BILLS_TABS,
  type BillsTabId,
} from "../../data/billsPageData";
import "./bills.css";

const ALT_ICONS = {
  email: IconMail,
  spreadsheet: IconTable,
  "mobile-app": IconDeviceMobile,
} as const;

type BillsActionId = (typeof BILLS_ALT_METHODS)[number]["actionId"] | "new-manual";

const SAMPLE_INVOICE_NAME = "Sample invoice — Northern Supplies Ltd.pdf";

function isBillsTabId(value: string | null): value is BillsTabId {
  return BILLS_TABS.some((tab) => tab.id === value);
}

/**
 * Bills workspace. Overview keeps the first-run upload experience while the
 * remaining tabs expose searchable, paginated accounts-payable lists.
 */
export default function BillsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const copyResetRef = useRef<number | null>(null);

  const tabFromUrl = searchParams.get("tab");
  const searchFromUrl = searchParams.get("q") ?? "";
  const [activeTab, setActiveTab] = useState<BillsTabId>(
    isBillsTabId(tabFromUrl) ? tabFromUrl : "overview",
  );
  const [billSearchQuery, setBillSearchQuery] = useState(searchFromUrl);
  const [billPage, setBillPage] = useState(1);
  const [billPageSize, setBillPageSize] = useState(BILLS_LIST_PAGE_SIZE);
  const [dragging, setDragging] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [companionAppDialogOpen, setCompanionAppDialogOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    return () => {
      if (copyResetRef.current != null) window.clearTimeout(copyResetRef.current);
    };
  }, []);

  useEffect(() => {
    if (isBillsTabId(tabFromUrl)) setActiveTab(tabFromUrl);
    setBillSearchQuery(searchFromUrl);
    if (searchFromUrl) setBillPage(1);
  }, [searchFromUrl, tabFromUrl]);

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFiles = useCallback((files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    // PROTOTYPE: accept the file locally — replace with upload + OCR pipeline
    setUploadedName(file.name);
    setStatusMessage(`Selected ${file.name}. Ready to create a draft bill.`);
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      dragDepthRef.current = 0;
      setDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles],
  );

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(BILLS_PAGE.forwardEmail);
      setEmailCopied(true);
      setStatusMessage(`Copied ${BILLS_PAGE.forwardEmail} to clipboard.`);
      if (copyResetRef.current != null) window.clearTimeout(copyResetRef.current);
      copyResetRef.current = window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
      setStatusMessage("Couldn’t copy the email address. Please copy it manually.");
    }
  }, []);

  const onAltAction = useCallback(
    (actionId: BillsActionId) => {
      if (actionId === "copy-email") {
        void copyEmail();
        return;
      }
      if (actionId === "upload-spreadsheet") {
        openFilePicker();
        return;
      }
      if (actionId === "get-mobile-app") {
        setCompanionAppDialogOpen(true);
        return;
      }
      // PROTOTYPE: manual bill creation would open a form drawer
      setStatusMessage("Manual bill creation isn’t wired up in this prototype yet.");
    },
    [copyEmail, openFilePicker],
  );

  const dropLabel = uploadedName
    ? `Selected ${uploadedName}. Click to choose a different file.`
    : BILLS_PAGE.upload.dropTitle;

  const activeBillTabLabel =
    BILLS_TABS.find((tab) => tab.id === activeTab)?.label ?? "Bills";

  const handleTabChange = (nextTab: BillsTabId) => {
    setActiveTab(nextTab);
    setBillSearchQuery("");
    setBillPage(1);
  };

  return (
    <div className="bills-page" aria-label="Bills">
      <p className="bills-page__status" role="status" aria-live="polite">
        {statusMessage}
      </p>

      <header className="bills-page__header">
        <div className="bills-page__heading">
          <h1 className="bills-page__title">{BILLS_PAGE.title}</h1>
        </div>

        <div className="bills-page__actions">
          <span className="bills-page__menu-host">
            <ActionPopover aria-label="More bill actions">
              <ActionPopoverItem onClick={() => undefined}>Export bills</ActionPopoverItem>
              <ActionPopoverItem onClick={() => navigate("/settings/bills-expenses")}>
                Bills settings
              </ActionPopoverItem>
            </ActionPopover>
          </span>

          <ButtonNext variantType="secondary" size="medium">
            {BILLS_PAGE.recurringLabel}
          </ButtonNext>

          <MultiActionButton text={BILLS_PAGE.createLabel} buttonType="primary" size="medium">
            <Button onClick={openFilePicker}>Upload invoice</Button>
            <Button onClick={() => onAltAction("new-manual")}>Create without invoice</Button>
            <Button onClick={openFilePicker}>Import from spreadsheet</Button>
          </MultiActionButton>
        </div>
      </header>

      <div className="bills-page__tabs">
        <div className="bills-page__tabs-bar">
          <div className="bills-page__tabs-list">
            <SegmentedPageTabList
              ariaLabel="Bills sections"
              selectedTabId={activeTab}
              tabs={BILLS_TABS}
              onTabChange={handleTabChange}
            />
          </div>

          {activeTab !== "overview" ? (
            <ListPageToolbar
              searchQuery={billSearchQuery}
              onSearchChange={(value) => {
                setBillSearchQuery(value);
                setBillPage(1);
              }}
              searchAriaLabel={`Search ${activeBillTabLabel.toLowerCase()} bills`}
              filterAriaLabel={`Filter ${activeBillTabLabel.toLowerCase()} bills`}
              settingsAriaLabel="Bill table settings"
            />
          ) : null}
        </div>

        <section
          id="bills-panel-overview"
          className="bills-page__tab-panel"
          role="tabpanel"
          aria-labelledby="bills-panel-overview-tab"
          hidden={activeTab !== "overview"}
        >
          <div className="bills-page__content">
            <section aria-labelledby="bills-upload-heading">
              <h2 id="bills-upload-heading" className="bills-page__section-title">
                {BILLS_PAGE.upload.title}
              </h2>
              <p className="bills-page__section-subtitle">{BILLS_PAGE.upload.subtitle}</p>

              <input
                ref={fileInputRef}
                id={fileInputId}
                className="bills-page__file-input"
                type="file"
                accept={BILLS_PAGE.upload.accept}
                onChange={(event) => {
                  handleFiles(event.target.files);
                  event.target.value = "";
                }}
              />

              <div
                className={[
                  "bills-page__dropzone",
                  dragging ? "bills-page__dropzone--dragging" : "",
                  uploadedName ? "bills-page__dropzone--success" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                role="button"
                tabIndex={0}
                aria-controls={fileInputId}
                aria-label={dropLabel}
                onClick={openFilePicker}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openFilePicker();
                  }
                }}
                onDragEnter={(event) => {
                  event.preventDefault();
                  dragDepthRef.current += 1;
                  setDragging(true);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
                  if (dragDepthRef.current === 0) setDragging(false);
                }}
                onDrop={onDrop}
              >
                <span className="bills-page__drop-icon" aria-hidden>
                  <ShellIcon icon={IconUpload} size={28} />
                </span>
                <div>
                  <p className="bills-page__drop-title">
                    {uploadedName
                      ? `Ready to process “${uploadedName}”`
                      : BILLS_PAGE.upload.dropTitle}
                  </p>
                  <p className="bills-page__drop-hint">
                    {uploadedName
                      ? "Click to choose a different file"
                      : BILLS_PAGE.upload.dropHint}
                  </p>
                </div>

                <div className="bills-page__or" aria-hidden>
                  Or
                </div>

                <span
                  className="bills-page__sample"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => event.stopPropagation()}
                >
                  <ButtonNext
                    variantType="secondary"
                    size="medium"
                    onClick={() => {
                      // PROTOTYPE: load a canned sample invoice into the draft flow
                      setUploadedName(SAMPLE_INVOICE_NAME);
                      setStatusMessage(`Loaded ${SAMPLE_INVOICE_NAME}.`);
                    }}
                  >
                    {BILLS_PAGE.upload.sampleLabel}
                  </ButtonNext>
                </span>
              </div>
            </section>

            <section className="bills-page__alt" aria-labelledby="bills-alt-heading">
              <h2 id="bills-alt-heading" className="bills-page__alt-title">
                {BILLS_PAGE.altMethodsTitle}
              </h2>

              <div className="bills-page__alt-grid">
                {BILLS_ALT_METHODS.map((method) => {
                  const Icon = ALT_ICONS[method.id];
                  const isCopy = method.actionId === "copy-email";
                  const label = isCopy && emailCopied ? "Copied" : method.action;

                  return (
                    <article key={method.id} className="bills-page__alt-card">
                      <span className="bills-page__alt-icon" aria-hidden>
                        <ShellIcon icon={Icon} size={22} />
                      </span>
                      <p className="bills-page__alt-copy">{method.title}</p>
                      <ButtonNext
                        variantType="secondary"
                        size="small"
                        iconType={
                          isCopy
                            ? "copy"
                            : method.actionId === "upload-spreadsheet"
                              ? "upload"
                              : undefined
                        }
                        iconPosition="before"
                        onClick={() => onAltAction(method.actionId)}
                        aria-label={
                          isCopy
                            ? emailCopied
                              ? "Email address copied"
                              : `Copy ${BILLS_PAGE.forwardEmail}`
                            : method.action
                        }
                      >
                        {label}
                      </ButtonNext>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </section>

        {BILLS_LIST_TAB_IDS.map((tabId) => {
          const tab = BILLS_TABS.find((item) => item.id === tabId);
          if (!tab) return null;

          return (
            <section
              key={tab.panelId}
              id={tab.panelId}
              className="bills-page__tab-panel"
              role="tabpanel"
              aria-labelledby={`${tab.panelId}-tab`}
              hidden={activeTab !== tab.id}
            >
              {activeTab === tabId ? (
                <BillsTablePanel
                  tabId={tabId}
                  page={billPage}
                  pageSize={billPageSize}
                  searchQuery={billSearchQuery}
                  onPageChange={setBillPage}
                  onPageSizeChange={setBillPageSize}
                />
              ) : null}
            </section>
          );
        })}
      </div>

      {companionAppDialogOpen ? (
        <CompanionAppDialog
          onCancel={() => setCompanionAppDialogOpen(false)}
          onLinkSent={(mobileNumber) => {
            setStatusMessage(`Download link sent to ${mobileNumber}.`);
          }}
        />
      ) : null}
    </div>
  );
}

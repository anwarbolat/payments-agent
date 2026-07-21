import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import Button from "carbon-react/lib/components/button";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import MultiActionButton from "carbon-react/lib/components/multi-action-button";
import {
  Tabs,
  Tab,
  TabList,
  TabPanel,
} from "carbon-react/lib/components/tabs/__next__";
import {
  IconFileOff,
  IconMail,
  IconTable,
  IconUpload,
} from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import {
  BILLS_ALT_METHODS,
  BILLS_EMPTY_TAB_COPY,
  BILLS_PAGE,
  BILLS_TABS,
  type BillsTabId,
} from "../../data/billsPageData";
import "./bills.css";

const ALT_ICONS = {
  email: IconMail,
  spreadsheet: IconTable,
  /** Matches the reference “invoice with a strike” idea — bill without a document. */
  manual: IconFileOff,
} as const;

const SAMPLE_INVOICE_NAME = "Sample invoice — Northern Supplies Ltd.pdf";

/**
 * Bills overview — empty / first-run state.
 * Layout follows a first-run Bills empty state; colour and spacing use Sage tokens + Carbon.
 */
export default function BillsPage() {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);
  const copyResetRef = useRef<number | null>(null);

  const [activeTab, setActiveTab] = useState<BillsTabId>("overview");
  const [dragging, setDragging] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    return () => {
      if (copyResetRef.current != null) window.clearTimeout(copyResetRef.current);
    };
  }, []);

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
    (actionId: (typeof BILLS_ALT_METHODS)[number]["actionId"]) => {
      if (actionId === "copy-email") {
        void copyEmail();
        return;
      }
      if (actionId === "upload-spreadsheet") {
        openFilePicker();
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
              <ActionPopoverItem onClick={() => undefined}>Bills settings</ActionPopoverItem>
            </ActionPopover>
          </span>

          <ButtonNext variantType="secondary" size="medium">
            {BILLS_PAGE.recurringLabel}
          </ButtonNext>

          <MultiActionButton text={BILLS_PAGE.createLabel} buttonType="primary" size="medium">
            <Button onClick={openFilePicker}>IconUpload invoice</Button>
            <Button onClick={() => onAltAction("new-manual")}>Create without invoice</Button>
            <Button onClick={openFilePicker}>Import from spreadsheet</Button>
          </MultiActionButton>
        </div>
      </header>

      <div className="bills-page__tabs">
        <Tabs selectedTabId={activeTab} size="medium">
          <TabList
            ariaLabel="Bills sections"
            onTabChange={(tabId) => setActiveTab(tabId as BillsTabId)}
          >
            {BILLS_TABS.map((tab) => (
              <Tab key={tab.id} id={tab.id} controls={tab.panelId} label={tab.label} />
            ))}
          </TabList>

          <TabPanel id="bills-panel-overview" tabId="overview">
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
                            : method.actionId === "new-manual"
                              ? "plus"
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
                            : method.actionId === "new-manual"
                              ? "Create bill without an invoice"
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
          </TabPanel>

          {(Object.keys(BILLS_EMPTY_TAB_COPY) as Array<keyof typeof BILLS_EMPTY_TAB_COPY>).map(
            (tabId) => {
              const tab = BILLS_TABS.find((item) => item.id === tabId);
              if (!tab) return null;
              const copy = BILLS_EMPTY_TAB_COPY[tabId];

              return (
                <TabPanel key={tab.panelId} id={tab.panelId} tabId={tab.id}>
                  <div className="bills-page__content">
                    <div className="bills-page__empty">
                      <h2 className="bills-page__empty-title">{copy.title}</h2>
                      <p className="bills-page__empty-body">{copy.body}</p>
                    </div>
                  </div>
                </TabPanel>
              );
            },
          )}
        </Tabs>
      </div>
    </div>
  );
}

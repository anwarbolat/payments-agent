import { useEffect, useRef, useState } from "react";
import { IconAlertCircleFilled, IconAlertTriangleFilled, IconMailFilled } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Switch from "carbon-react/lib/components/switch";
import Dialog from "carbon-react/lib/components/dialog";
import Fieldset from "carbon-react/lib/components/fieldset";
import Message from "carbon-react/lib/components/message";
import { RadioButton, RadioButtonGroup } from "carbon-react/lib/components/radio-button";
import { Option, Select } from "carbon-react/lib/components/select";
import Textarea from "carbon-react/lib/components/textarea";
import Textbox from "carbon-react/lib/components/textbox";
import { Tile } from "carbon-react/lib/components/tile";
import {
  FlatTable, FlatTableBody, FlatTableCell, FlatTableHead,
  FlatTableHeader, FlatTableRow, FlatTableRowHeader,
} from "carbon-react/lib/components/flat-table";
import {
  failedReminderIds, formatReminderMoney, lateFeeBasePence, lateFeeInvoices,
  paymentReminderTotalPence, reminderInvoices,
  suggestedLateFeePence, type ReminderInvoice,
} from "../../data/paymentReminders";
import "./payment-reminder-response.css";

type Modal = "manage" | "template" | "resolve" | "late-fees" | null;
type ScheduleKey = "due" | "overdue" | "warning" | "legal";

const scheduleRows: { key: ScheduleKey; title: string; timing: string }[] = [
  { key: "due", title: "Due reminder", timing: "7 days before due" },
  { key: "overdue", title: "Overdue reminder", timing: "7 days overdue" },
  { key: "warning", title: "Warning notice", timing: "14 days overdue" },
  { key: "legal", title: "Legal action", timing: "21 days overdue" },
];

const initialSchedules: Record<ScheduleKey, boolean> = { due: true, overdue: true, warning: true, legal: false };
const initialMessage = "Dear [Customer name],\n\nInvoice [Invoice number] for [Invoice amount] is overdue. The outstanding balance was due on [Due date]. Please arrange payment at your earliest convenience. If you have already paid, please disregard this reminder.\n\nRegards,\nNorthbridge Design";

function getReminderScheduleStatus(invoice: ReminderInvoice, schedules: Record<ScheduleKey, boolean>): string {
  const scheduleKey: ScheduleKey = invoice.reminder === "Legal notice"
    ? "legal"
    : invoice.reminder === "Warning notice" ? "warning" : "overdue";
  if (!schedules[scheduleKey]) return "Automatic reminders off";
  return `Reminder scheduled in ${invoice.nextScheduledSendInDays} ${invoice.nextScheduledSendInDays === 1 ? "day" : "days"}`;
}

function ReminderSettingsDialog({
  draft, onDraftChange, onSave, onCancel, onTemplate,
}: {
  draft: Record<ScheduleKey, boolean>;
  onDraftChange: (next: Record<ScheduleKey, boolean>) => void;
  onSave: (next: Record<ScheduleKey, boolean>) => void;
  onCancel: () => void;
  onTemplate: (key: ScheduleKey) => void;
}) {
  return (
    <Dialog open size="large" title="Manage payment reminders" onCancel={onCancel}>
      <div className="payment-reminders__dialog-body">
        <p>Customise each reminder template and choose when it should be sent. Enable Send on schedule to send reminders automatically.</p>
        <p>Scheduled reminders are not sent to excluded customers or for invoices below the minimum amount.</p>
        <div className="payment-reminders__exclusions">
          <strong>Exclude customers from reminders</strong>
          <p>No customers are excluded in this prototype.</p>
        </div>
        <div className="payment-reminders__schedule-list">
          {scheduleRows.map((row) => (
            <div className="payment-reminders__schedule-row" key={row.key}>
              <span className="payment-reminders__schedule-name">
                {row.key === "warning" ? <IconAlertCircleFilled size={20} className="payment-reminders__schedule-icon payment-reminders__schedule-icon--warning" aria-hidden="true" /> : row.key === "legal" ? <IconAlertTriangleFilled size={20} className="payment-reminders__schedule-icon payment-reminders__schedule-icon--legal" aria-hidden="true" /> : <IconMailFilled size={20} className="payment-reminders__schedule-icon" aria-hidden="true" />}
                <span><strong>{row.title}</strong> <span>({row.timing})</span></span>
              </span>
              <ButtonNext variantType="tertiary" onClick={() => onTemplate(row.key)} aria-label={`Customise ${row.title} template`}>Customise template</ButtonNext>
              <span className="payment-reminders__schedule-switch">
                <Switch id={`payment-reminder-schedule-${row.key}`} label={<span>Send on schedule<span className="payment-reminders__sr-only"> for {row.title}</span></span>} labelInline size="small" checked={draft[row.key]} onChange={(event) => onDraftChange({ ...draft, [row.key]: event.target.checked })} />
              </span>
            </div>
          ))}
        </div>
        <div className="payment-reminders__dialog-actions">
          <ButtonNext variantType="secondary" onClick={onCancel}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" onClick={() => onSave(draft)}>Save</ButtonNext>
        </div>
      </div>
    </Dialog>
  );
}

function TemplateDialog({
  title, subject, message, onSave, onCancel,
}: {
  title: string;
  subject: string;
  message: string;
  onSave: (subject: string, message: string) => void;
  onCancel: () => void;
}) {
  const [draftSubject, setDraftSubject] = useState(subject);
  const [draftMessage, setDraftMessage] = useState(message);
  const [chaseLevel, setChaseLevel] = useState(title);
  const [length, setLength] = useState("Medium");
  const [language, setLanguage] = useState("English (United Kingdom)");
  const [showFields, setShowFields] = useState(true);
  const [ccVisible, setCcVisible] = useState(false);
  const [bccVisible, setBccVisible] = useState(false);
  const [ccEmail, setCcEmail] = useState("");
  const [bccEmail, setBccEmail] = useState("");
  return (
    <Dialog open size="large" title="Payment reminder email" onCancel={onCancel}>
      <div className="payment-reminders__dialog-body">
        <p>Customers receive a separate email for each invoice. The invoice is attached to the message.</p>
        <Fieldset legend="Email details">
          <div className="payment-reminders__email-grid">
            <Textbox label="To" value="Customer record email" readOnly onChange={() => undefined} />
            <div className="payment-reminders__email-toggles">
              <ButtonNext variantType="subtle" onClick={() => setCcVisible(!ccVisible)} aria-expanded={ccVisible}>CC</ButtonNext>
              <ButtonNext variantType="subtle" onClick={() => setBccVisible(!bccVisible)} aria-expanded={bccVisible}>BCC</ButtonNext>
            </div>
          </div>
          {ccVisible ? <Textbox label="CC email address" value={ccEmail} onChange={(event) => setCcEmail(event.target.value)} /> : null}
          {bccVisible ? <Textbox label="BCC email address" value={bccEmail} onChange={(event) => setBccEmail(event.target.value)} /> : null}
          <Textbox label="Subject line" value={draftSubject} onChange={(event) => setDraftSubject(event.target.value)} />
        </Fieldset>
        <Fieldset legend="Draft with Copilot">
          <div className="payment-reminders__draft-controls">
            <Select label="Chase level" value={chaseLevel} onChange={(event) => setChaseLevel(event.target.value)}>{scheduleRows.map((row) => <Option key={row.key} text={row.title} value={row.title} />)}</Select>
            <Select label="Length" value={length} onChange={(event) => setLength(event.target.value)}>{["Short", "Medium", "Long"].map((value) => <Option key={value} text={value} value={value} />)}</Select>
            <Select label="Language" value={language} onChange={(event) => setLanguage(event.target.value)}><Option text="English (United Kingdom)" value="English (United Kingdom)" /></Select>
            <ButtonNext variantType="secondary" onClick={() => setDraftMessage(initialMessage)}>Generate new draft</ButtonNext>
          </div>
        </Fieldset>
        <Textarea label="Message" rows={8} maxLength={3500} value={draftMessage} onChange={(event) => setDraftMessage(event.target.value)} />
        <p className="payment-reminders__counter">{draftMessage.length}/3500 characters</p>
        <Checkbox label="Show data fields" checked={showFields} onChange={(event) => setShowFields(event.target.checked)} />
        {showFields ? <div className="payment-reminders__fields" aria-label="Available data fields">{["Customer name", "Invoice number", "Invoice amount", "Due date", "Company name"].map((field) => <ButtonNext key={field} variantType="subtle" onClick={() => setDraftMessage(`${draftMessage} [${field}]`)}>+ {field}</ButtonNext>)}</div> : null}
        <div className="payment-reminders__dialog-actions">
          <ButtonNext variantType="secondary" onClick={onCancel}>Close</ButtonNext>
          <ButtonNext variantType="primary" onClick={() => onSave(draftSubject, draftMessage)}>Save template</ButtonNext>
        </div>
      </div>
    </Dialog>
  );
}

function ResolveDialog({ invoice, savedFix, onSave, onCancel }: { invoice: ReminderInvoice; savedFix?: string; onSave: (value: string) => void; onCancel: () => void }) {
  const missingEmail = !invoice.email.trim();
  const [email, setEmail] = useState(savedFix && missingEmail ? savedFix : "");
  const [provider, setProvider] = useState(savedFix && !missingEmail ? savedFix : "Internet Mail (SMTP)");
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const providers = ["Internet Mail (SMTP)", "Microsoft Outlook", "MAPI"];
  return (
    <Dialog open size="small" title="Resolve" onCancel={onCancel}>
      <div className="payment-reminders__dialog-body payment-reminders__resolve-dialog">
        <Message variant="warning-subtle" title={`Invoice ${invoice.id} for ${invoice.customer}`}>
          {savedFix ? missingEmail ? "The customer email address is saved. You can update it before retrying this reminder." : "The email provider is configured. You can change it before retrying this reminder." : missingEmail ? "No valid email address was found for this customer. Add an address to retry this reminder." : "The current email provider could not save this reminder. Choose another provider or configure this one."}
        </Message>
        {missingEmail ? (
          <div className="payment-reminders__email-issue">
            <Textbox label="Customer email address" value={email} onChange={(event) => setEmail(event.target.value)} error={email ? !validEmail ? "Enter a valid email address" : undefined : "Email is missing"} />
          </div>
        ) : <>
          <RadioButtonGroup name={`reminder-provider-${invoice.id}`} legend="Choose provider" value={provider} onChange={(event) => setProvider(event.target.value)}>
            {providers.map((name) => (
              <div className="payment-reminders__provider-option" key={name}>
                <RadioButton id={`reminder-provider-${invoice.id}-${name.replace(/\W+/g, "-")}`} value={name} label={name} />
              </div>
            ))}
          </RadioButtonGroup>
        </>}
        <div className="payment-reminders__dialog-actions">
          <ButtonNext variantType="secondary" onClick={onCancel}>Cancel</ButtonNext>
          <ButtonNext variantType="primary" disabled={missingEmail ? !validEmail : provider === "Internet Mail (SMTP)"} onClick={() => onSave(missingEmail ? email : provider)}>{missingEmail ? "Save" : "Configure"}</ButtonNext>
        </div>
      </div>
    </Dialog>
  );
}

export default function PaymentReminderResponse({
  mode = "review", onSendReminders, onAction,
}: {
  mode?: "review" | "result";
  onSendReminders?: () => void;
  onAction?: (userReply: string, assistantReply: string, focusReply?: boolean) => void;
}) {
  const [sendRequested, setSendRequested] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [templateKey, setTemplateKey] = useState<ScheduleKey>("overdue");
  // PROTOTYPE: schedules and templates persist only for this open chat session.
  const [schedules, setSchedules] = useState(initialSchedules);
  const [draftSchedules, setDraftSchedules] = useState(initialSchedules);
  const [subjects, setSubjects] = useState<Record<ScheduleKey, string>>({ due: "Invoice [Invoice number] is due soon", overdue: "Overdue invoice [Invoice number]", warning: "Warning: overdue invoice [Invoice number]", legal: "Final notice: invoice [Invoice number]" });
  const [messages, setMessages] = useState<Record<ScheduleKey, string>>({ due: initialMessage, overdue: initialMessage, warning: initialMessage, legal: initialMessage });
  // PROTOTYPE: six sends and two failures are fixed; corrections and resend are held in this chat only.
  const [savedFixes, setSavedFixes] = useState<Record<string, string>>({});
  const [resent, setResent] = useState(false);
  // PROTOTYPE: applying late fees only changes this preview; no invoice is amended.
  const [lateFeesApplied, setLateFeesApplied] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => { headingRef.current?.focus(); }, []);
  useEffect(() => {
    if (modal || !returnFocusRef.current) return;
    const timer = window.setTimeout(() => {
      returnFocusRef.current?.focus();
      returnFocusRef.current = null;
    }, 80);
    return () => window.clearTimeout(timer);
  }, [modal]);
  // Carbon traps subsequent tabs; set a reliable starting point when moving between dialogs.
  useEffect(() => {
    if (!modal) return;
    const focusTimer = window.setTimeout(() => document.querySelector<HTMLElement>('[role="dialog"]')?.focus(), 0);
    return () => window.clearTimeout(focusTimer);
  }, [modal]);
  const failedInvoices = reminderInvoices.filter((invoice) => failedReminderIds.some((id) => id === invoice.id));
  const readyCount = failedInvoices.filter((invoice) => Boolean(savedFixes[invoice.id])).length;
  const allReady = readyCount === failedInvoices.length;
  const selectedInvoice = failedInvoices.find((invoice) => invoice.id === selectedInvoiceId);

  return (
    <div className="payment-reminders">
          <article className="payment-reminders__response" aria-live="polite">
            {mode === "review" ? <>
              <h2 ref={headingRef} tabIndex={-1}>You have 8 unpaid sales invoices</h2>
              <p>Outstanding invoice balance: <strong>{formatReminderMoney(paymentReminderTotalPence)}</strong>. {lateFeeInvoices.length} invoices are more than 14 days overdue.{lateFeesApplied ? <> Late fees: <strong>{formatReminderMoney(suggestedLateFeePence)}</strong>. Total including fees: <strong>{formatReminderMoney(paymentReminderTotalPence + suggestedLateFeePence)}</strong>.</> : null}</p>
              <div className="payment-reminders__suggestion-wrap">
                <Tile statusKeyline="ai" roundness="moderate" p={0}>
                  <aside className="payment-reminders__suggestion">
                    <div><strong>Consider late fees</strong><p>{lateFeeInvoices.length} invoices totalling {formatReminderMoney(lateFeeBasePence)} are more than 14 days overdue. A 1.5% fee would be {formatReminderMoney(suggestedLateFeePence)}.</p></div>
                    <ButtonNext variant="gradient" variantType="secondary" onClick={(event) => { returnFocusRef.current = event.currentTarget; setModal("late-fees"); onAction?.(lateFeesApplied ? "View late fees" : "Set up late fees", "The proposed late fee is ready to review."); }}>{lateFeesApplied ? "View late fees" : "Set up late fees"}</ButtonNext>
                  </aside>
                </Tile>
              </div>
              <p className="payment-reminders__scroll-hint">Scroll the table horizontally to see all columns.</p>
              <div className="payment-reminders__table-wrap" role="region" aria-label="Unpaid invoice table, scroll horizontally for all columns" tabIndex={0}>
                <FlatTable caption="Eight unpaid sales invoices" size="small" overflowX="auto">
                  <FlatTableHead><FlatTableRow><FlatTableHeader>Invoice</FlatTableHeader><FlatTableHeader>Customer</FlatTableHeader><FlatTableHeader>Due date</FlatTableHeader><FlatTableHeader align="right">Days overdue</FlatTableHeader><FlatTableHeader align="right">Outstanding</FlatTableHeader><FlatTableHeader>Reminder</FlatTableHeader><FlatTableHeader>Status</FlatTableHeader></FlatTableRow></FlatTableHead>
                  <FlatTableBody>{reminderInvoices.map((invoice) => <FlatTableRow key={invoice.id}><FlatTableRowHeader>{invoice.id}</FlatTableRowHeader><FlatTableCell>{invoice.customer}</FlatTableCell><FlatTableCell>{invoice.dueDate}</FlatTableCell><FlatTableCell align="right">{invoice.daysOverdue}</FlatTableCell><FlatTableCell align="right">{formatReminderMoney(invoice.amountPence)}</FlatTableCell><FlatTableCell>{invoice.reminder}</FlatTableCell><FlatTableCell>{getReminderScheduleStatus(invoice, schedules)}</FlatTableCell></FlatTableRow>)}</FlatTableBody>
                </FlatTable>
              </div>
              <div className="payment-reminders__actions"><ButtonNext variantType="secondary" onClick={(event) => { returnFocusRef.current = event.currentTarget; setDraftSchedules(schedules); setModal("manage"); onAction?.("Manage payment reminders", "Reminder settings are open. Choose which notices to send on schedule, or customise a template."); }}>Manage payment reminders</ButtonNext><ButtonNext variantType="primary" disabled={sendRequested} onClick={() => { setSendRequested(true); onSendReminders?.(); }}>Send 8 payment reminders</ButtonNext></div>
            </> : <>
              <section className="payment-reminders__result" aria-label="Reminder delivery results">
                <h2 ref={headingRef} tabIndex={-1}>6 payment reminders sent successfully</h2>
                <p>{resent ? "Both corrected reminders have been sent." : allReady ? "Both failed reminders are ready to send." : `2 emails failed to send. ${readyCount ? `${readyCount} corrected and ready. ` : ""}Resolve each issue, then send the two reminders.`}</p>
                <p className="payment-reminders__scroll-hint">Scroll the table horizontally to see all columns.</p><div className="payment-reminders__table-wrap payment-reminders__failure-table" role="region" aria-label="Failed reminder table, scroll horizontally for all columns; Resolve actions remain visible" tabIndex={0}><FlatTable caption="Failed payment reminders" size="small" overflowX="auto"><FlatTableHead><FlatTableRow><FlatTableHeader>Invoice</FlatTableHeader><FlatTableHeader>Customer</FlatTableHeader><FlatTableHeader>Email address</FlatTableHeader><FlatTableHeader align="right">Outstanding</FlatTableHeader><FlatTableHeader>Failure reason</FlatTableHeader><FlatTableHeader>Status</FlatTableHeader><FlatTableHeader>Action</FlatTableHeader></FlatTableRow></FlatTableHead><FlatTableBody>{failedInvoices.map((invoice) => <FlatTableRow key={invoice.id}><FlatTableRowHeader>{invoice.id}</FlatTableRowHeader><FlatTableCell>{invoice.customer}</FlatTableCell><FlatTableCell>{!invoice.email && savedFixes[invoice.id] ? savedFixes[invoice.id] : invoice.email || "Missing"}</FlatTableCell><FlatTableCell align="right">{formatReminderMoney(invoice.amountPence)}</FlatTableCell><FlatTableCell>{savedFixes[invoice.id] ? invoice.email ? `Provider changed to ${savedFixes[invoice.id]}` : "Customer email address added" : invoice.email ? "SMTP provider could not save the email" : "Customer email address is missing"}</FlatTableCell><FlatTableCell>{resent ? "Sent" : savedFixes[invoice.id] ? "Ready to send" : "Failed"}</FlatTableCell><FlatTableCell><ButtonNext variantType="secondary" size="small" onClick={(event) => { returnFocusRef.current = event.currentTarget; setSelectedInvoiceId(invoice.id); setModal("resolve"); onAction?.(`Resolve email issue for ${invoice.id}`, savedFixes[invoice.id] ? "Review the saved correction before retrying this reminder." : invoice.email ? "Choose a working email provider to make this reminder ready to send." : "Add the customer's email address to make this reminder ready to send."); }} aria-label={`Resolve failed reminder for ${invoice.customer}`}>Resolve</ButtonNext></FlatTableCell></FlatTableRow>)}</FlatTableBody></FlatTable></div>
                <div className="payment-reminders__actions"><ButtonNext variantType="primary" disabled={resent} onClick={() => { if (!allReady) { onAction?.("Send 2 payment reminders", `${failedInvoices.length - readyCount} email ${failedInvoices.length - readyCount === 1 ? "issue still needs" : "issues still need"} to be resolved before those reminders can be sent.`, true); return; } setResent(true); onAction?.("Send 2 payment reminders", "All payment reminders sent successfully. Both corrected reminders were sent; all 8 have now been sent.", true); }}>Send 2 payment reminders</ButtonNext></div>
              </section>
            </>}
          </article>
      {modal === "manage" ? <ReminderSettingsDialog draft={draftSchedules} onDraftChange={setDraftSchedules} onCancel={() => setModal(null)} onSave={(next) => { setSchedules(next); setModal(null); onAction?.("Save reminder schedule", "Reminder schedule saved."); }} onTemplate={(key) => { setTemplateKey(key); setModal("template"); onAction?.(`Customise ${scheduleRows.find((row) => row.key === key)?.title.toLowerCase()} template`, "The payment reminder email template is open for editing."); }} /> : null}
      {modal === "template" ? <TemplateDialog key={templateKey} title={scheduleRows.find((row) => row.key === templateKey)?.title ?? "Overdue reminder"} subject={subjects[templateKey]} message={messages[templateKey]} onCancel={() => setModal("manage")} onSave={(subject, message) => { setSubjects({ ...subjects, [templateKey]: subject }); setMessages({ ...messages, [templateKey]: message }); setModal("manage"); onAction?.(`Save ${scheduleRows.find((row) => row.key === templateKey)?.title.toLowerCase()} template`, "Reminder template saved."); }} /> : null}
      {modal === "resolve" && selectedInvoice ? <ResolveDialog key={selectedInvoice.id} invoice={selectedInvoice} savedFix={savedFixes[selectedInvoice.id]} onCancel={() => setModal(null)} onSave={(value) => { returnFocusRef.current = headingRef.current; setSavedFixes((fixes) => ({ ...fixes, [selectedInvoice.id]: value })); setModal(null); onAction?.(selectedInvoice.email ? `Configure ${value} for ${selectedInvoice.id}` : `Save email address for ${selectedInvoice.id}`, "Issue resolved. Reminder ready to send."); }} /> : null}
      {modal === "late-fees" ? <Dialog open size="small" title="Set up late fees" onCancel={() => setModal(null)}><div className="payment-reminders__dialog-body"><p>Apply a 1.5% late fee to the {lateFeeInvoices.length} invoices more than 14 days overdue?</p><p>Estimated fees: <strong>{formatReminderMoney(suggestedLateFeePence)}</strong>. Review customer terms before applying fees in a live service.</p><div className="payment-reminders__dialog-actions"><ButtonNext variantType="secondary" onClick={() => setModal(null)}>Cancel</ButtonNext><ButtonNext variantType="primary" onClick={() => { setLateFeesApplied(true); setModal(null); onAction?.("Apply 1.5% late fees", `Late fees applied to ${lateFeeInvoices.length} invoices in this prototype. The suggested fee is ${formatReminderMoney(suggestedLateFeePence)}.`); }}>Apply in prototype</ButtonNext></div></div></Dialog> : null}
    </div>
  );
}

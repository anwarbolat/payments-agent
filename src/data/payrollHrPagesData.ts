// MOCK DATA — replace with real API responses

import type { EntityListPageConfig, EntityListRow } from "./entityListPagesData";
import { formatDDMMMYYYY, formatMonthYearLong, mockDayInMonth, mockDaysAgo, mockMonthOffset } from "../utils/mockDates";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function money(amount: number): string {
  return gbp.format(amount);
}

function date(daysAgo: number): string {
  return formatDDMMMYYYY(mockDaysAgo(daysAgo));
}

function tabs(primary: string, ...additional: string[]): string[] {
  return ["all", primary, ...additional];
}

function round2(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** UK-style pay deductions used across payroll lists so totals stay consistent. */
export function payFigures(gross: number) {
  const paye = round2(gross * 0.12);
  const nationalInsurance = round2(gross * 0.08);
  const employeePension = round2(gross * 0.05);
  const employerPension = round2(gross * 0.03);
  const net = round2(gross - paye - nationalInsurance - employeePension);

  return { paye, nationalInsurance, employeePension, employerPension, net };
}

function lastDayOfMonth(monthOffset: number): Date {
  const start = mockMonthOffset(monthOffset);
  return new Date(start.getFullYear(), start.getMonth() + 1, 0);
}

export const ACTIVE_PAYROLL_PEOPLE = [
  { id: "emp-01", name: "Rose Hudson", role: "Managing director", department: "Leadership", gross: 4200 },
  { id: "emp-02", name: "Priya Patel", role: "Bakery manager", department: "Operations", gross: 3100 },
  { id: "emp-03", name: "Marcus Reid", role: "Head baker", department: "Production", gross: 2950 },
  { id: "emp-04", name: "Sophie Turner", role: "Pastry chef", department: "Production", gross: 2640 },
  { id: "emp-05", name: "Daniel Okafor", role: "Baker", department: "Production", gross: 2480 },
  { id: "emp-06", name: "Aisha Rahman", role: "Café supervisor", department: "Retail", gross: 2425 },
  { id: "emp-07", name: "Tom Williams", role: "Barista", department: "Retail", gross: 2160 },
  { id: "emp-08", name: "Grace Chen", role: "Barista", department: "Retail", gross: 2160 },
  { id: "emp-09", name: "Ellie Brown", role: "Accounts assistant", department: "Finance", gross: 2380 },
  { id: "emp-10", name: "Liam Jones", role: "Delivery driver", department: "Operations", gross: 2250 },
  { id: "emp-11", name: "Maya Singh", role: "Bakery assistant", department: "Production", gross: 2050 },
  { id: "emp-12", name: "Jack Evans", role: "Bakery assistant", department: "Production", gross: 2050 },
  { id: "emp-13", name: "Nadia Hussain", role: "Marketing coordinator", department: "Marketing", gross: 2550 },
] as const;

export const ACTIVE_PAYROLL_GROSS = ACTIVE_PAYROLL_PEOPLE.reduce((total, person) => total + person.gross, 0);
export const FORMER_EMPLOYEE_GROSS = 2480;
export const FOURTEEN_EMPLOYEE_GROSS = ACTIVE_PAYROLL_GROSS + FORMER_EMPLOYEE_GROSS;

type PayRunSource = {
  monthOffset: number;
  tab: "progress" | "paid" | "correction";
  employees: number;
  gross: number;
};

const PAY_RUN_SOURCE: PayRunSource[] = [
  { monthOffset: 0, tab: "progress", employees: 13, gross: ACTIVE_PAYROLL_GROSS },
  { monthOffset: -1, tab: "paid", employees: 13, gross: ACTIVE_PAYROLL_GROSS },
  { monthOffset: -2, tab: "paid", employees: 13, gross: ACTIVE_PAYROLL_GROSS },
  { monthOffset: -3, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -4, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -5, tab: "correction", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -6, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -7, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -8, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -9, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -10, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
  { monthOffset: -11, tab: "paid", employees: 14, gross: FOURTEEN_EMPLOYEE_GROSS },
];

function payRunRow(source: PayRunSource): EntityListRow {
  const figures = payFigures(source.gross);

  return {
    id: `pay-run-${source.monthOffset}`,
    tabIds: tabs(source.tab),
    cells: {
      period: formatMonthYearLong(source.monthOffset),
      payDate: formatDDMMMYYYY(lastDayOfMonth(source.monthOffset)),
      employees: String(source.employees),
      gross: money(source.gross),
      paye: money(figures.paye),
      net: money(figures.net),
    },
  };
}

export const PAY_RUNS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Pay runs",
  sectionLabel: "Payroll",
  title: "Pay runs",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "pay-runs-panel-all" },
    { id: "progress", label: "In progress", panelId: "pay-runs-panel-progress" },
    { id: "paid", label: "Paid", panelId: "pay-runs-panel-paid" },
    { id: "correction", label: "Corrections", panelId: "pay-runs-panel-correction" },
  ],
  columns: [
    { id: "period", label: "Period" },
    { id: "payDate", label: "Pay date" },
    { id: "employees", label: "Employees", align: "right" },
    { id: "gross", label: "Gross pay", align: "right" },
    { id: "paye", label: "PAYE", align: "right" },
    { id: "net", label: "Net pay", align: "right" },
  ],
  rows: PAY_RUN_SOURCE.map(payRunRow),
  primaryActionLabel: "Start pay run",
  secondaryActionLabel: "Payroll calendar",
  menuAriaLabel: "More pay run actions",
  menuActions: ["Export pay runs", "Download FPS history", "Payroll settings"],
  searchAriaLabel: "Search pay runs",
  filterAriaLabel: "Filter pay runs",
  settingsAriaLabel: "Pay run table settings",
  emptyTitle: "No pay runs here",
  emptyBody: "Pay runs matching this view will appear here.",
};

const LAST_PAID_PERIOD = formatMonthYearLong(-1);

export const PAYSLIPS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Payslips",
  sectionLabel: "Payroll",
  title: "Payslips",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "payslips-panel-all" },
    { id: "published", label: "Published", panelId: "payslips-panel-published" },
    { id: "pending", label: "Pending", panelId: "payslips-panel-pending" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "period", label: "Period" },
    { id: "gross", label: "Gross", align: "right" },
    { id: "paye", label: "PAYE", align: "right" },
    { id: "net", label: "Net pay", align: "right" },
    { id: "published", label: "Published" },
  ],
  rows: [
    ...ACTIVE_PAYROLL_PEOPLE.map((person) => {
      const figures = payFigures(person.gross);
      return {
        id: `payslip-paid-${person.id}`,
        tabIds: tabs("published"),
        cells: {
          employee: person.name,
          period: LAST_PAID_PERIOD,
          gross: money(person.gross),
          paye: money(figures.paye),
          net: money(figures.net),
          published: formatDDMMMYYYY(lastDayOfMonth(-1)),
        },
      };
    }),
    {
      id: "payslip-pending-current",
      tabIds: tabs("pending"),
      cells: {
        employee: "All employees",
        period: formatMonthYearLong(0),
        gross: money(ACTIVE_PAYROLL_GROSS),
        paye: money(payFigures(ACTIVE_PAYROLL_GROSS).paye),
        net: money(payFigures(ACTIVE_PAYROLL_GROSS).net),
        published: "After pay run",
      },
    },
  ],
  primaryActionLabel: "Publish payslips",
  secondaryActionLabel: "Download P60s",
  menuAriaLabel: "More payslip actions",
  menuActions: ["Email payslips", "Export payslips", "Payslip settings"],
  searchAriaLabel: "Search payslips",
  filterAriaLabel: "Filter payslips",
  settingsAriaLabel: "Payslip table settings",
  emptyTitle: "No payslips here",
  emptyBody: "Payslips matching this view will appear here.",
};

export const PENSIONS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Pensions",
  sectionLabel: "Payroll",
  title: "Pensions",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "pensions-panel-all" },
    { id: "enrolled", label: "Enrolled", panelId: "pensions-panel-enrolled" },
    { id: "pending", label: "Pending", panelId: "pensions-panel-pending" },
    { id: "opted-out", label: "Opted out", panelId: "pensions-panel-opted-out" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "scheme", label: "Scheme" },
    { id: "employeeContribution", label: "Employee", align: "right" },
    { id: "employerContribution", label: "Employer", align: "right" },
    { id: "status", label: "Status" },
  ],
  rows: ACTIVE_PAYROLL_PEOPLE.map((person) => {
    const figures = payFigures(person.gross);
    const isPending = person.id === "emp-13";
    const isOptedOut = person.id === "emp-07";
    const status = isPending ? "Pending" : isOptedOut ? "Opted out" : "Enrolled";
    const tab = isPending ? "pending" : isOptedOut ? "opted-out" : "enrolled";

    return {
      id: `pension-${person.id}`,
      tabIds: tabs(tab),
      cells: {
        employee: person.name,
        scheme: "Nest workplace pension",
        employeeContribution: isOptedOut ? money(0) : money(figures.employeePension),
        employerContribution: isOptedOut ? money(0) : money(figures.employerPension),
        status,
      },
    };
  }),
  primaryActionLabel: "Assess enrolment",
  secondaryActionLabel: "Submit contributions",
  menuAriaLabel: "More pension actions",
  menuActions: ["Download contribution file", "Change scheme", "Pension settings"],
  searchAriaLabel: "Search pensions",
  filterAriaLabel: "Filter pensions",
  settingsAriaLabel: "Pension table settings",
  emptyTitle: "No pension records here",
  emptyBody: "Pension records matching this view will appear here.",
};

export const PAYE_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "PAYE",
  sectionLabel: "Payroll",
  title: "PAYE",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "paye-panel-all" },
    { id: "submitted", label: "Submitted", panelId: "paye-panel-submitted" },
    { id: "due", label: "Due", panelId: "paye-panel-due" },
    { id: "correction", label: "Corrections", panelId: "paye-panel-correction" },
  ],
  columns: [
    { id: "period", label: "Period" },
    { id: "type", label: "Submission" },
    { id: "submitted", label: "Submitted" },
    { id: "employees", label: "Employees", align: "right" },
    { id: "paye", label: "PAYE", align: "right" },
    { id: "ni", label: "NI", align: "right" },
  ],
  rows: PAY_RUN_SOURCE.map((source) => {
    const figures = payFigures(source.gross);
    const isDue = source.tab === "progress";
    const tab = source.tab === "correction" ? "correction" : isDue ? "due" : "submitted";

    return {
      id: `paye-${source.monthOffset}`,
      tabIds: tabs(tab),
      cells: {
        period: formatMonthYearLong(source.monthOffset),
        type: source.tab === "correction" ? "FPS correction" : "FPS",
        submitted: isDue ? "Due with pay run" : formatDDMMMYYYY(lastDayOfMonth(source.monthOffset)),
        employees: String(source.employees),
        paye: money(figures.paye),
        ni: money(figures.nationalInsurance),
      },
    };
  }),
  primaryActionLabel: "Submit FPS",
  secondaryActionLabel: "HMRC settings",
  menuAriaLabel: "More PAYE actions",
  menuActions: ["Download FPS", "View EPS history", "PAYE settings"],
  searchAriaLabel: "Search PAYE submissions",
  filterAriaLabel: "Filter PAYE submissions",
  settingsAriaLabel: "PAYE table settings",
  emptyTitle: "No PAYE submissions here",
  emptyBody: "PAYE submissions matching this view will appear here.",
};

const PAYROLL_REPORT_NAMES = [
  "Payroll summary",
  "P32 employer payment",
  "FPS submission log",
  "Pension contribution report",
  "Statutory pay report",
  "Department cost summary",
] as const;

export const PAYROLL_REPORTS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Payroll reports",
  sectionLabel: "Payroll",
  title: "Payroll reports",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "payroll-reports-panel-all" },
    { id: "ready", label: "Ready", panelId: "payroll-reports-panel-ready" },
    { id: "scheduled", label: "Scheduled", panelId: "payroll-reports-panel-scheduled" },
  ],
  columns: [
    { id: "report", label: "Report" },
    { id: "period", label: "Period" },
    { id: "generated", label: "Generated" },
    { id: "format", label: "Format" },
    { id: "status", label: "Status" },
  ],
  rows: [
    ...PAY_RUN_SOURCE.filter((source) => source.tab !== "progress").map((source, index) => ({
      id: `payroll-report-${source.monthOffset}`,
      tabIds: tabs("ready"),
      cells: {
        report: PAYROLL_REPORT_NAMES[index % PAYROLL_REPORT_NAMES.length],
        period: formatMonthYearLong(source.monthOffset),
        generated: formatDDMMMYYYY(lastDayOfMonth(source.monthOffset)),
        format: index % 3 === 0 ? "PDF" : "CSV",
        status: "Ready",
      },
    })),
    {
      id: "payroll-report-scheduled",
      tabIds: tabs("scheduled"),
      cells: {
        report: "Payroll summary",
        period: formatMonthYearLong(0),
        generated: formatDDMMMYYYY(lastDayOfMonth(0)),
        format: "PDF",
        status: "After pay run",
      },
    },
  ],
  primaryActionLabel: "Run report",
  secondaryActionLabel: "Report pack",
  menuAriaLabel: "More payroll report actions",
  menuActions: ["Email reports", "Schedule reports", "Report settings"],
  searchAriaLabel: "Search payroll reports",
  filterAriaLabel: "Filter payroll reports",
  settingsAriaLabel: "Payroll report table settings",
  emptyTitle: "No payroll reports here",
  emptyBody: "Payroll reports matching this view will appear here.",
};

export const TIME_OFF_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Time off",
  sectionLabel: "HR",
  title: "Time off",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "time-off-panel-all" },
    { id: "pending", label: "Pending", panelId: "time-off-panel-pending" },
    { id: "approved", label: "Approved", panelId: "time-off-panel-approved" },
    { id: "taken", label: "Taken", panelId: "time-off-panel-taken" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "type", label: "Type" },
    { id: "from", label: "From" },
    { id: "to", label: "To" },
    { id: "days", label: "Days", align: "right" },
    { id: "status", label: "Status" },
  ],
  rows: [
    { id: "leave-01", tabIds: tabs("approved", "taken"), cells: { employee: "Marcus Reid", type: "Annual leave", from: date(4), to: date(-3), days: "6.0", status: "On leave" } },
    { id: "leave-02", tabIds: tabs("approved", "taken"), cells: { employee: "Tom Williams", type: "Sick leave", from: date(2), to: date(-1), days: "3.0", status: "On leave" } },
    { id: "leave-03", tabIds: tabs("pending"), cells: { employee: "Grace Chen", type: "Annual leave", from: date(-12), to: date(-16), days: "5.0", status: "Pending" } },
    { id: "leave-04", tabIds: tabs("pending"), cells: { employee: "Jack Evans", type: "Annual leave", from: date(-21), to: date(-22), days: "2.0", status: "Pending" } },
    { id: "leave-05", tabIds: tabs("approved"), cells: { employee: "Priya Patel", type: "Annual leave", from: date(-28), to: date(-32), days: "5.0", status: "Approved" } },
    { id: "leave-06", tabIds: tabs("approved"), cells: { employee: "Sophie Turner", type: "Annual leave", from: date(-35), to: date(-36), days: "2.0", status: "Approved" } },
    { id: "leave-07", tabIds: tabs("taken"), cells: { employee: "Daniel Okafor", type: "Annual leave", from: date(40), to: date(36), days: "5.0", status: "Taken" } },
    { id: "leave-08", tabIds: tabs("taken"), cells: { employee: "Aisha Rahman", type: "Annual leave", from: date(52), to: date(47), days: "6.0", status: "Taken" } },
    { id: "leave-09", tabIds: tabs("taken"), cells: { employee: "Ellie Brown", type: "Parental leave", from: date(88), to: date(74), days: "10.0", status: "Taken" } },
    { id: "leave-10", tabIds: tabs("taken"), cells: { employee: "Liam Jones", type: "Sick leave", from: date(61), to: date(60), days: "2.0", status: "Taken" } },
    { id: "leave-11", tabIds: tabs("taken"), cells: { employee: "Maya Singh", type: "Annual leave", from: date(70), to: date(66), days: "5.0", status: "Taken" } },
    { id: "leave-12", tabIds: tabs("taken"), cells: { employee: "Nadia Hussain", type: "Unpaid leave", from: date(18), to: date(18), days: "1.0", status: "Taken" } },
  ],
  primaryActionLabel: "Add time off",
  secondaryActionLabel: "Leave calendar",
  menuAriaLabel: "More time off actions",
  menuActions: ["Export leave", "Leave policies", "Public holidays"],
  searchAriaLabel: "Search time off",
  filterAriaLabel: "Filter time off",
  settingsAriaLabel: "Time off table settings",
  emptyTitle: "No time off here",
  emptyBody: "Time-off requests matching this view will appear here.",
};

export const TIMESHEETS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Timesheets",
  sectionLabel: "HR",
  title: "Timesheets",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "timesheets-panel-all" },
    { id: "draft", label: "Draft", panelId: "timesheets-panel-draft" },
    { id: "submitted", label: "Submitted", panelId: "timesheets-panel-submitted" },
    { id: "approved", label: "Approved", panelId: "timesheets-panel-approved" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "weekEnding", label: "Week ending" },
    { id: "hours", label: "Hours", align: "right" },
    { id: "overtime", label: "Overtime", align: "right" },
    { id: "cost", label: "Pay cost", align: "right" },
    { id: "status", label: "Status" },
  ],
  rows: ACTIVE_PAYROLL_PEOPLE.map((person, index) => {
    const hours = index === 4 || index === 9 ? 44 : 40;
    const overtime = Math.max(0, hours - 40);
    const hourly = round2(person.gross / 173.33);
    const cost = round2(hourly * hours);
    const status = index === 12 ? "Draft" : index === 6 || index === 7 ? "Submitted" : "Approved";
    const tab = status === "Draft" ? "draft" : status === "Submitted" ? "submitted" : "approved";

    return {
      id: `timesheet-${person.id}`,
      tabIds: tabs(tab),
      cells: {
        employee: person.name,
        weekEnding: formatDDMMMYYYY(mockDayInMonth(0, 23)),
        hours: hours.toFixed(1),
        overtime: overtime.toFixed(1),
        cost: money(cost),
        status,
      },
    };
  }),
  primaryActionLabel: "Add timesheet",
  secondaryActionLabel: "Approve week",
  menuAriaLabel: "More timesheet actions",
  menuActions: ["Export timesheets", "Remind staff", "Timesheet settings"],
  searchAriaLabel: "Search timesheets",
  filterAriaLabel: "Filter timesheets",
  settingsAriaLabel: "Timesheet table settings",
  emptyTitle: "No timesheets here",
  emptyBody: "Timesheets matching this view will appear here.",
};

export const RECRUITMENT_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Recruitment",
  sectionLabel: "HR",
  title: "Recruitment",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "recruitment-panel-all" },
    { id: "applied", label: "Applied", panelId: "recruitment-panel-applied" },
    { id: "interview", label: "Interview", panelId: "recruitment-panel-interview" },
    { id: "offer", label: "Offer", panelId: "recruitment-panel-offer" },
    { id: "hired", label: "Hired", panelId: "recruitment-panel-hired" },
  ],
  columns: [
    { id: "candidate", label: "Candidate" },
    { id: "role", label: "Role" },
    { id: "applied", label: "Applied" },
    { id: "stage", label: "Stage" },
    { id: "owner", label: "Hiring manager" },
  ],
  rows: [
    { id: "rec-01", tabIds: tabs("interview"), cells: { candidate: "Hannah Cole", role: "Baker", applied: date(6), stage: "Interview", owner: "Priya Patel" } },
    { id: "rec-02", tabIds: tabs("interview"), cells: { candidate: "Ben Walsh", role: "Baker", applied: date(8), stage: "Interview", owner: "Priya Patel" } },
    { id: "rec-03", tabIds: tabs("applied"), cells: { candidate: "Chloe Grant", role: "Barista", applied: date(3), stage: "Applied", owner: "Aisha Rahman" } },
    { id: "rec-04", tabIds: tabs("applied"), cells: { candidate: "Ibrahim Ali", role: "Barista", applied: date(4), stage: "Applied", owner: "Aisha Rahman" } },
    { id: "rec-05", tabIds: tabs("applied"), cells: { candidate: "Freya Scott", role: "Bakery assistant", applied: date(5), stage: "Applied", owner: "Marcus Reid" } },
    { id: "rec-06", tabIds: tabs("offer"), cells: { candidate: "Noah Bennett", role: "Delivery driver", applied: date(18), stage: "Offer", owner: "Priya Patel" } },
    { id: "rec-07", tabIds: tabs("hired"), cells: { candidate: "Nadia Hussain", role: "Marketing coordinator", applied: date(110), stage: "Hired", owner: "Rose Hudson" } },
    { id: "rec-08", tabIds: tabs("applied"), cells: { candidate: "Olivia Hart", role: "Pastry chef", applied: date(9), stage: "Applied", owner: "Marcus Reid" } },
    { id: "rec-09", tabIds: tabs("interview"), cells: { candidate: "Samuel Wright", role: "Accounts assistant", applied: date(14), stage: "Interview", owner: "Ellie Brown" } },
    { id: "rec-10", tabIds: tabs("applied"), cells: { candidate: "Yasmin Noor", role: "Barista", applied: date(2), stage: "Applied", owner: "Aisha Rahman" } },
    { id: "rec-11", tabIds: tabs("offer"), cells: { candidate: "Leo Marsh", role: "Baker", applied: date(22), stage: "Offer", owner: "Priya Patel" } },
    { id: "rec-12", tabIds: tabs("hired"), cells: { candidate: "Jack Evans", role: "Bakery assistant", applied: date(210), stage: "Hired", owner: "Marcus Reid" } },
  ],
  primaryActionLabel: "Add candidate",
  secondaryActionLabel: "Post a job",
  menuAriaLabel: "More recruitment actions",
  menuActions: ["Export candidates", "Job templates", "Careers page"],
  searchAriaLabel: "Search candidates",
  filterAriaLabel: "Filter candidates",
  settingsAriaLabel: "Recruitment table settings",
  emptyTitle: "No candidates here",
  emptyBody: "Candidates matching this view will appear here.",
};

export const PERFORMANCE_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Performance",
  sectionLabel: "HR",
  title: "Performance",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "performance-panel-all" },
    { id: "in-progress", label: "In progress", panelId: "performance-panel-in-progress" },
    { id: "complete", label: "Complete", panelId: "performance-panel-complete" },
    { id: "overdue", label: "Overdue", panelId: "performance-panel-overdue" },
  ],
  columns: [
    { id: "employee", label: "Employee" },
    { id: "review", label: "Review" },
    { id: "manager", label: "Manager" },
    { id: "due", label: "Due" },
    { id: "rating", label: "Rating" },
    { id: "status", label: "Status" },
  ],
  rows: [
    { id: "perf-01", tabIds: tabs("complete"), cells: { employee: "Rose Hudson", review: "Annual review", manager: "Board", due: date(40), rating: "Exceeds", status: "Complete" } },
    { id: "perf-02", tabIds: tabs("complete"), cells: { employee: "Priya Patel", review: "Annual review", manager: "Rose Hudson", due: date(38), rating: "Exceeds", status: "Complete" } },
    { id: "perf-03", tabIds: tabs("in-progress"), cells: { employee: "Marcus Reid", review: "Annual review", manager: "Priya Patel", due: date(-6), rating: "On track", status: "In progress" } },
    { id: "perf-04", tabIds: tabs("complete"), cells: { employee: "Sophie Turner", review: "Annual review", manager: "Marcus Reid", due: date(36), rating: "On track", status: "Complete" } },
    { id: "perf-05", tabIds: tabs("complete"), cells: { employee: "Daniel Okafor", review: "Annual review", manager: "Marcus Reid", due: date(35), rating: "On track", status: "Complete" } },
    { id: "perf-06", tabIds: tabs("complete"), cells: { employee: "Aisha Rahman", review: "Annual review", manager: "Priya Patel", due: date(33), rating: "Exceeds", status: "Complete" } },
    { id: "perf-07", tabIds: tabs("overdue"), cells: { employee: "Tom Williams", review: "Annual review", manager: "Aisha Rahman", due: date(12), rating: "Needs support", status: "Overdue" } },
    { id: "perf-08", tabIds: tabs("complete"), cells: { employee: "Grace Chen", review: "Annual review", manager: "Aisha Rahman", due: date(31), rating: "On track", status: "Complete" } },
    { id: "perf-09", tabIds: tabs("complete"), cells: { employee: "Ellie Brown", review: "Annual review", manager: "Rose Hudson", due: date(29), rating: "On track", status: "Complete" } },
    { id: "perf-10", tabIds: tabs("complete"), cells: { employee: "Liam Jones", review: "Annual review", manager: "Priya Patel", due: date(28), rating: "On track", status: "Complete" } },
    { id: "perf-11", tabIds: tabs("in-progress"), cells: { employee: "Maya Singh", review: "Probation review", manager: "Marcus Reid", due: date(-10), rating: "On track", status: "In progress" } },
    { id: "perf-12", tabIds: tabs("in-progress"), cells: { employee: "Jack Evans", review: "Probation review", manager: "Marcus Reid", due: date(-14), rating: "On track", status: "In progress" } },
    { id: "perf-13", tabIds: tabs("in-progress"), cells: { employee: "Nadia Hussain", review: "Probation review", manager: "Rose Hudson", due: date(-18), rating: "On track", status: "In progress" } },
  ],
  primaryActionLabel: "Start review",
  secondaryActionLabel: "Review cycle",
  menuAriaLabel: "More performance actions",
  menuActions: ["Export reviews", "Goals templates", "Performance settings"],
  searchAriaLabel: "Search reviews",
  filterAriaLabel: "Filter reviews",
  settingsAriaLabel: "Performance table settings",
  emptyTitle: "No reviews here",
  emptyBody: "Performance reviews matching this view will appear here.",
};

export const HR_DOCUMENTS_PAGE_CONFIG: EntityListPageConfig = {
  ariaLabel: "Documents",
  sectionLabel: "HR",
  title: "Documents",
  defaultTabId: "all",
  tabs: [
    { id: "all", label: "All", panelId: "hr-documents-panel-all" },
    { id: "contracts", label: "Contracts", panelId: "hr-documents-panel-contracts" },
    { id: "right-to-work", label: "Right to work", panelId: "hr-documents-panel-right-to-work" },
    { id: "expiring", label: "Expiring", panelId: "hr-documents-panel-expiring" },
  ],
  columns: [
    { id: "document", label: "Document" },
    { id: "employee", label: "Employee" },
    { id: "type", label: "Type" },
    { id: "added", label: "Added" },
    { id: "expires", label: "Expires" },
  ],
  rows: [
    { id: "doc-01", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Rose Hudson", type: "Contract", added: date(2280), expires: "No expiry" } },
    { id: "doc-02", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Priya Patel", type: "Contract", added: date(1420), expires: "No expiry" } },
    { id: "doc-03", tabIds: tabs("right-to-work"), cells: { document: "Passport", employee: "Marcus Reid", type: "Right to work", added: date(400), expires: date(-640) } },
    { id: "doc-04", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Sophie Turner", type: "Contract", added: date(884), expires: "No expiry" } },
    { id: "doc-05", tabIds: tabs("right-to-work", "expiring"), cells: { document: "Biometric residence permit", employee: "Daniel Okafor", type: "Right to work", added: date(300), expires: date(-40) } },
    { id: "doc-06", tabIds: tabs("right-to-work"), cells: { document: "Passport", employee: "Aisha Rahman", type: "Right to work", added: date(210), expires: date(-980) } },
    { id: "doc-07", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Tom Williams", type: "Contract", added: date(542), expires: "No expiry" } },
    { id: "doc-08", tabIds: tabs("right-to-work", "expiring"), cells: { document: "Share code check", employee: "Grace Chen", type: "Right to work", added: date(80), expires: date(-18) } },
    { id: "doc-09", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Ellie Brown", type: "Contract", added: date(396), expires: "No expiry" } },
    { id: "doc-10", tabIds: tabs("right-to-work"), cells: { document: "Driving licence", employee: "Liam Jones", type: "Right to work", added: date(120), expires: date(-1100) } },
    { id: "doc-11", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Maya Singh", type: "Contract", added: date(248), expires: "No expiry" } },
    { id: "doc-12", tabIds: tabs("contracts"), cells: { document: "Employment contract", employee: "Nadia Hussain", type: "Contract", added: date(95), expires: "No expiry" } },
  ],
  primaryActionLabel: "Upload document",
  secondaryActionLabel: "Request from staff",
  menuAriaLabel: "More document actions",
  menuActions: ["Export register", "Retention policy", "Document settings"],
  searchAriaLabel: "Search documents",
  filterAriaLabel: "Filter documents",
  settingsAriaLabel: "Document table settings",
  emptyTitle: "No documents here",
  emptyBody: "Documents matching this view will appear here.",
};

export const PAYROLL_HR_PAGE_CONFIGS = [
  PAY_RUNS_PAGE_CONFIG,
  PAYSLIPS_PAGE_CONFIG,
  PENSIONS_PAGE_CONFIG,
  PAYE_PAGE_CONFIG,
  PAYROLL_REPORTS_PAGE_CONFIG,
  TIME_OFF_PAGE_CONFIG,
  TIMESHEETS_PAGE_CONFIG,
  RECRUITMENT_PAGE_CONFIG,
  PERFORMANCE_PAGE_CONFIG,
  HR_DOCUMENTS_PAGE_CONFIG,
];

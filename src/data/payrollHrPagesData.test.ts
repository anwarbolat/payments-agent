import { describe, expect, it } from "vitest";
import { ENTITY_LIST_PAGE_SIZE } from "./entityListPagesData";
import {
  ACTIVE_PAYROLL_GROSS,
  ACTIVE_PAYROLL_PEOPLE,
  FOURTEEN_EMPLOYEE_GROSS,
  PAYROLL_HR_PAGE_CONFIGS,
  PAY_RUNS_PAGE_CONFIG,
  PAYE_PAGE_CONFIG,
  PAYSLIPS_PAGE_CONFIG,
  PENSIONS_PAGE_CONFIG,
  payFigures,
} from "./payrollHrPagesData";

describe("payroll and HR listing page data", () => {
  it("keeps the active payroll gross equal to the people list", () => {
    const total = ACTIVE_PAYROLL_PEOPLE.reduce((sum, person) => sum + person.gross, 0);
    expect(total).toBe(33395);
    expect(ACTIVE_PAYROLL_GROSS).toBe(total);
    expect(FOURTEEN_EMPLOYEE_GROSS).toBe(total + 2480);
  });

  it("derives net pay from gross minus PAYE, NI and pension", () => {
    const figures = payFigures(ACTIVE_PAYROLL_GROSS);
    expect(figures.paye).toBe(4007.4);
    expect(figures.nationalInsurance).toBe(2671.6);
    expect(figures.employeePension).toBe(1669.75);
    expect(figures.net).toBe(25046.25);
    expect(roundDisplay(figures.paye + figures.nationalInsurance + figures.employeePension + figures.net)).toBe(
      ACTIVE_PAYROLL_GROSS,
    );
  });

  it("keeps pay run, payslip and PAYE figures in step", () => {
    const currentPayRun = PAY_RUNS_PAGE_CONFIG.rows.find((row) => row.tabIds.includes("progress"));
    const pendingPayslip = PAYSLIPS_PAGE_CONFIG.rows.find((row) => row.tabIds.includes("pending"));
    const duePaye = PAYE_PAGE_CONFIG.rows.find((row) => row.tabIds.includes("due"));
    const figures = payFigures(ACTIVE_PAYROLL_GROSS);

    expect(currentPayRun?.cells.gross).toBe(formatGbp(ACTIVE_PAYROLL_GROSS));
    expect(currentPayRun?.cells.paye).toBe(formatGbp(figures.paye));
    expect(currentPayRun?.cells.net).toBe(formatGbp(figures.net));
    expect(pendingPayslip?.cells.gross).toBe(currentPayRun?.cells.gross);
    expect(pendingPayslip?.cells.net).toBe(currentPayRun?.cells.net);
    expect(duePaye?.cells.paye).toBe(currentPayRun?.cells.paye);
    expect(duePaye?.cells.ni).toBe(formatGbp(figures.nationalInsurance));
  });

  it("keeps pension contributions at 5% employee and 3% employer except opt-outs", () => {
    const rose = PENSIONS_PAGE_CONFIG.rows.find((row) => row.cells.employee === "Rose Hudson");
    const tom = PENSIONS_PAGE_CONFIG.rows.find((row) => row.cells.employee === "Tom Williams");
    const roseFigures = payFigures(4200);

    expect(rose?.cells.employeeContribution).toBe(formatGbp(roseFigures.employeePension));
    expect(rose?.cells.employerContribution).toBe(formatGbp(roseFigures.employerPension));
    expect(tom?.cells.employeeContribution).toBe(formatGbp(0));
    expect(tom?.cells.employerContribution).toBe(formatGbp(0));
  });

  it("provides enough default rows to demonstrate pagination", () => {
    PAYROLL_HR_PAGE_CONFIGS.forEach((config) => {
      const defaultRows = config.rows.filter((row) => row.tabIds.includes(config.defaultTabId));
      expect(defaultRows.length).toBeGreaterThan(ENTITY_LIST_PAGE_SIZE);
    });
  });

  it("populates every tab and every configured table cell", () => {
    PAYROLL_HR_PAGE_CONFIGS.forEach((config) => {
      config.tabs.forEach((tab) => {
        expect(config.rows.some((row) => row.tabIds.includes(tab.id))).toBe(true);
      });

      config.rows.forEach((row) => {
        config.columns.forEach((column) => {
          expect(row.cells[column.id]).toBeTypeOf("string");
          expect(row.cells[column.id].length).toBeGreaterThan(0);
        });
      });
    });
  });
});

function formatGbp(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function roundDisplay(amount: number) {
  return Math.round(amount * 100) / 100;
}

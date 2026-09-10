import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import { Checkbox } from "carbon-react/lib/components/checkbox";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowLeft, IconArrowRight, IconCheck, IconSend } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import ShellIcon from "../../components/product-shell/ShellIcon";
import SegmentedPageTabList from "../../components/product-tabs/SegmentedPageTabList";
import VatAttentionCard from "./VatAttentionCard";
import type {
  TaxDetailActivity,
  TaxDetailObligation,
  TaxDetailPageConfig,
  TaxDetailSummary,
  TaxDetailTable,
} from "./taxDetailPageData";
import "./vat-overview-page.css";
import "./vat-page.css";
import "./tax-detail-page.css";

type TaxDetailPageProps = {
  config: TaxDetailPageConfig;
};

function TaxSummaryCards({ summaries }: { summaries: TaxDetailSummary[] }) {
  return (
    <div className="vat-summary-grid vat-summary-grid--return">
      {summaries.map((summary) => (
        <section className="vat-summary" key={summary.title}>
          <Typography variant="h2" as="h3" m={0}>
            {summary.title}
          </Typography>
          <Typography className="vat-summary__amount" variant="h1" as="p" m={0}>
            {summary.value}
          </Typography>
          <Typography
            className={summary.trend ? "vat-summary__support vat-summary__trend" : "vat-summary__support"}
            variant="small"
            as="p"
            m={0}
          >
            {summary.trend ? (
              <span
                className={`tax-detail-page__trend tax-detail-page__trend--${summary.trend}`}
                aria-hidden="true"
              >
                {summary.trend === "up" ? "▲" : "▼"}
              </span>
            ) : null}
            {summary.support}
          </Typography>
        </section>
      ))}
    </div>
  );
}

function isNumericColumn(label: string) {
  return /(amount|payment|materials|deduction|paid|rate)/i.test(label);
}

function TaxDataTable({ table }: { table: TaxDetailTable }) {
  return (
    <section className="tax-detail-table" aria-labelledby={`${table.title.replaceAll(" ", "-").toLowerCase()}-title`}>
      <header className="tax-detail-table__header">
        <div>
          <Typography
            id={`${table.title.replaceAll(" ", "-").toLowerCase()}-title`}
            className="tax-detail-table__title"
            variant="h3"
            as="h2"
            m={0}
          >
            {table.title}
          </Typography>
          {table.context ? (
            <Typography className="tax-detail-table__context" variant="small" as="p" m={0}>
              {table.context}
            </Typography>
          ) : null}
        </div>
      </header>
      <div className="tax-detail-table__scroll">
        <table>
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th
                  key={column}
                  className={isNumericColumn(column) ? "tax-detail-table__numeric" : undefined}
                  scope="col"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr
                key={`${table.title}-${row[0]}`}
                className={table.emphasizedRow === rowIndex ? "tax-detail-table__row--emphasized" : undefined}
              >
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${row[0]}-${table.columns[cellIndex]}`}
                    className={isNumericColumn(table.columns[cellIndex]) ? "tax-detail-table__numeric" : undefined}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TaxRecentActivity({
  title,
  activities,
}: {
  title: string;
  activities: TaxDetailActivity[];
}) {
  return (
    <section className="vat-activity" aria-labelledby={`${activities[0]?.id ?? "tax"}-activity-title`}>
      <Typography
        id={`${activities[0]?.id ?? "tax"}-activity-title`}
        className="vat-activity__heading"
        variant="strong"
        as="h2"
        mb={0}
      >
        {title}
      </Typography>
      <div className="vat-activity__timeline">
        <ol className="vat-activity__list">
          {activities.map((item) => (
            <li key={item.id} className="vat-activity__item">
              <button
                type="button"
                className="vat-activity__item-button"
                aria-label={`View activity: ${item.title}. Actioned by ${item.actor}. ${item.preview}`}
              >
                <span className="vat-activity__metadata">
                  <span className="vat-activity__actor-label">{item.actor}</span>
                  <Typography className="vat-activity__time" variant="small" as="span" mb={0}>
                    {item.timestamp}
                  </Typography>
                </span>
                <Typography className="vat-activity__title" variant="p" as="span" mb={0}>
                  {item.title}
                </Typography>
                <span className="vat-activity__preview">{item.preview}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="vat-activity__view-all">
          View activity
          <ShellIcon icon={IconArrowRight} size={16} />
        </button>
      </div>
    </section>
  );
}

function TaxSubmitSection({
  id,
  declaration,
  label,
  onSubmit,
}: {
  id: string;
  declaration: string;
  label: string;
  onSubmit: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <section className="vat-submit" aria-label={label}>
      <Checkbox
        id={`${id}-confirmation`}
        name={`${id}-confirmation`}
        label={declaration}
        checked={confirmed}
        onChange={() => setConfirmed((current) => !current)}
      />
      <ButtonNext
        className="vat-submit__button"
        variantType="primary"
        size="medium"
        disabled={!confirmed}
        onClick={onSubmit}
      >
        <span className="vat-submit__button-label">
          {label}
          <ShellIcon icon={IconSend} size={14} />
        </span>
      </ButtonNext>
    </section>
  );
}

function TaxSubmissionSuccess({ title, copy }: { title: string; copy: string }) {
  return (
    <section className="tax-detail-page__success" role="status">
      <span className="tax-detail-page__success-icon" aria-hidden="true">
        <ShellIcon icon={IconCheck} size={18} />
      </span>
      <div>
        <h2>{title}</h2>
        <p>{copy}</p>
      </div>
    </section>
  );
}

function TaxObligationCard({
  obligation,
  onAction,
}: {
  obligation: TaxDetailObligation;
  onAction: () => void;
}) {
  return (
    <article className="vat-obligation-card">
      <div className="vat-obligation-card__summary">
        <div className="vat-obligation-card__return-details">
          <div className="vat-obligation-card__period">
            <span className="vat-obligation-card__title">{obligation.title}</span>
            <span className="vat-obligation-card__due-date">{obligation.subtitle}</span>
          </div>
          <div className="vat-obligation-card__amount-group">
            <span>{obligation.amountLabel}</span>
            <strong>{obligation.amount}</strong>
          </div>
        </div>
      </div>
      <div className="vat-obligation-card__progress-area">
        <div className="vat-obligation-card__completion-copy">
          <strong>{obligation.status}</strong>
          {obligation.progress ? <span>{obligation.progress}</span> : null}
        </div>
        <ButtonNext variantType="secondary" size="medium" onClick={onAction}>
          {obligation.actionLabel}
        </ButtonNext>
      </div>
    </article>
  );
}

export default function TaxDetailPage({ config }: TaxDetailPageProps) {
  const tabs = [
    {
      id: config.currentPanel.id,
      label: config.currentPanel.label,
      panelId: `${config.kind}-panel-${config.currentPanel.id}`,
    },
    ...config.panels.map((panel) => ({
      id: panel.id,
      label: panel.label,
      panelId: `${config.kind}-panel-${panel.id}`,
    })),
  ];
  const [activeTab, setActiveTab] = useState(config.currentPanel.id);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="vat-overview-v3 tax-detail-page">
      <div className="vat-overview-v3__wrapper">
        <Link to="/tax" className="vat-overview-v3__back-link">
          <ShellIcon icon={IconArrowLeft} size={13} />
          Back to Taxes
        </Link>

        <header className="vat-overview-v3__header">
          <div className="vat-overview-v3__heading">
            <h1 className="vat-overview-v3__title">{config.title}</h1>
            <p className="product-shell-page__subtitle">{config.pageSubtitle}</p>
          </div>
        </header>

        {!submitted ? (
          <div className="vat-overview-v3__priority-tile">
            <VatAttentionCard
              title={config.attention.title}
              subtitle={config.attention.subtitle}
              estimate={config.attention.estimate}
              actionLabel={config.attention.actionLabel}
              titleId={`${config.kind}-attention-title`}
              onAction={() => setActiveTab(config.currentPanel.id)}
            />
          </div>
        ) : null}

        <div className="vat-overview-v3__tabs">
          <SegmentedPageTabList
            ariaLabel={config.tabAriaLabel}
            selectedTabId={activeTab}
            tabs={tabs}
            onTabChange={setActiveTab}
          />
        </div>

        <section
          id={`${config.kind}-panel-${config.currentPanel.id}`}
          className="vat-overview-v3__panel"
          role="tabpanel"
          aria-labelledby={`${config.kind}-panel-${config.currentPanel.id}-tab`}
          hidden={activeTab !== config.currentPanel.id}
        >
          <div className="vat-overview-v3__tab-content">
            <div className="vat-page-v3 vat-page-v3--embedded">
              <div className="vat-page-v3__columns">
                <section className="vat-page-v3__primary" aria-label={config.currentPanel.label}>
                  {submitted ? (
                    <TaxSubmissionSuccess
                      title={config.currentPanel.successTitle}
                      copy={config.currentPanel.successCopy}
                    />
                  ) : null}
                  <TaxSummaryCards summaries={config.currentPanel.summaries} />
                  <TaxDataTable table={config.currentPanel.table} />
                  {!submitted ? (
                    <TaxSubmitSection
                      id={config.kind}
                      declaration={config.currentPanel.declaration}
                      label={config.currentPanel.submitLabel}
                      onSubmit={() => setSubmitted(true)}
                    />
                  ) : null}
                </section>
                <aside className="vat-page-v3__aside">
                  <TaxRecentActivity title={config.activityTitle} activities={config.activities} />
                </aside>
              </div>
            </div>
          </div>
        </section>

        {config.panels.map((panel) => (
          <section
            key={panel.id}
            id={`${config.kind}-panel-${panel.id}`}
            className="vat-overview-v3__panel"
            role="tabpanel"
            aria-labelledby={`${config.kind}-panel-${panel.id}-tab`}
            hidden={activeTab !== panel.id}
          >
            <div className="vat-overview-v3__tab-content">
              <section className="vat-overview-v3__returns" aria-labelledby={`${config.kind}-${panel.id}-title`}>
                <header className="vat-overview-v3__section-header">
                  <Typography
                    id={`${config.kind}-${panel.id}-title`}
                    className="vat-overview-v3__section-title"
                    variant="h2"
                    as="h2"
                    mb={0}
                  >
                    {panel.title}
                  </Typography>
                  {panel.context ? (
                    <Typography
                      className="vat-overview-v3__section-context"
                      variant="small"
                      as="p"
                      m={0}
                    >
                      {panel.context}
                    </Typography>
                  ) : null}
                </header>
                {panel.obligations?.map((obligation) => (
                  <TaxObligationCard
                    key={obligation.title}
                    obligation={obligation}
                    onAction={() =>
                      setActiveTab(
                        config.kind === "income-tax" && panel.id === "payments"
                          ? "tax-estimate"
                          : config.currentPanel.id,
                      )
                    }
                  />
                ))}
                {panel.table ? <TaxDataTable table={panel.table} /> : null}
              </section>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

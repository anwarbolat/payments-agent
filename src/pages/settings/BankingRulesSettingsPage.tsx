import { useMemo, useState } from "react";
import { IconFilter2 } from "@tabler/icons-react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "../../components/product-shell/ShellIcon";
import ExpandableToolbarSearch from "../../components/toolbar/ExpandableToolbarSearch";
import "./banking-rules-settings.css";
import "./settings-page.css";
type SuggestedRule = {
  id: string;
  title: string;
  description: string;
  evidence: string;
};
type BankingRule = {
  id: string;
  title: string;
  condition: string;
  outcome: string;
  status: "Active" | "Inactive";
};
const INITIAL_SUGGESTIONS: SuggestedRule[] = [
  {
    id: "marks-and-spencer",
    title: "M&S Staff purchases",
    description: "M&S is usually Staff welfare · Standard 20% VAT",
    evidence: "Based on 6 similar transactions",
  },
  {
    id: "barclays-fees",
    title: "Barclays monthly account fees",
    description: "Barclays monthly account fees are usually Bank charges · No VAT",
    evidence: "Based on 6 monthly charges",
  },
  {
    id: "starling-transfers",
    title: "Transfers to Starling Business",
    description: "Transfers to Starling Business are usually internal transfers",
    evidence: "Based on 8 previous transfers",
  },
];
const INITIAL_RULES: BankingRule[] = [
  {
    id: "regular-energy-payments",
    title: "Regular energy payments",
    condition: "Money out · All bank accounts · description contains “Octopus Energy”",
    outcome: "Octopus Energy · Utilities · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "sage-subscription",
    title: "Sage subscription",
    condition: "Money out · Barclays Business Current · description contains “Sage Business Cloud”",
    outcome: "Sage Business Cloud · Software · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "workspace-rent",
    title: "Workspace rent",
    condition: "Money out · Barclays Business Current · bank text contains “Battersea Workspace”",
    outcome: "Battersea Workspace · Rent · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "adobe-creative-cloud",
    title: "Adobe Creative Cloud",
    condition: "Money out · All bank accounts · description contains “Adobe”",
    outcome: "Adobe · Software · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "staff-travel",
    title: "Staff travel",
    condition: "Money out · All bank accounts · description contains “Trainline”",
    outcome: "Trainline · Travel and accommodation · No VAT · Suggests a category · Active · Created by you",
    status: "Active",
  },
  {
    id: "office-supplies",
    title: "Office supplies",
    condition: "Money out · Barclays Business Current · description contains “Ryman”",
    outcome: "Ryman · Office supplies · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "stripe-payouts",
    title: "Stripe payouts",
    condition: "Money in · Starling Business Current · description contains “Stripe”",
    outcome: "Stripe · Sales · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "monthly-bank-fees",
    title: "Monthly bank fees",
    condition: "Money out · All bank accounts · bank text contains “Account fee”",
    outcome: "Bank charges · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "business-insurance",
    title: "Business insurance",
    condition: "Money out · Barclays Business Current · description contains “Hiscox”",
    outcome: "Hiscox · Insurance · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "monthly-payroll",
    title: "Monthly payroll",
    condition: "Money out · Barclays Business Current · reference begins with “PAYROLL”",
    outcome: "Net wages · No VAT · Suggests a category · Active · Created by you",
    status: "Active",
  },
  {
    id: "hmrc-vat-payment",
    title: "HMRC VAT payments",
    condition: "Money out · Barclays Business Current · description contains “HMRC VAT”",
    outcome: "HMRC · VAT liability · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "web-hosting",
    title: "Web hosting",
    condition: "Money out · American Express Business · description contains “AWS”",
    outcome: "Amazon Web Services · Hosting · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "business-mobile",
    title: "Business mobile",
    condition: "Money out · Barclays Business Current · description contains “Vodafone”",
    outcome: "Vodafone · Telephone and internet · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "vehicle-fuel",
    title: "Vehicle fuel",
    condition: "Money out · American Express Business · description contains “Shell”",
    outcome: "Shell · Motor expenses · Standard 20% VAT · Suggests a category · Active · Created by you",
    status: "Active",
  },
  {
    id: "loan-repayment",
    title: "Business loan repayment",
    condition: "Money out · Barclays Business Current · reference contains “LOAN REPAYMENT”",
    outcome: "Loan repayments · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "bank-interest",
    title: "Bank interest received",
    condition: "Money in · Starling Business Current · description contains “Interest”",
    outcome: "Bank interest received · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "card-processing-fees",
    title: "Card processing fees",
    condition: "Money out · Starling Business Current · description contains “Stripe fee”",
    outcome: "Stripe · Bank charges · No VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "office-cleaning",
    title: "Office cleaning",
    condition: "Money out · Barclays Business Current · description contains “CleanCo”",
    outcome: "CleanCo · Cleaning · Standard 20% VAT · Posts automatically · Active · Created by you",
    status: "Active",
  },
  {
    id: "legacy-software-subscription",
    title: "Legacy software subscription",
    condition: "Money out · American Express Business · description contains “Dropbox”",
    outcome: "Dropbox · Software · Standard 20% VAT · Does not post automatically · Inactive · Created by you",
    status: "Inactive",
  },
  {
    id: "owner-transfer",
    title: "Owner transfers",
    condition: "Money out · All bank accounts · reference contains “DIRECTOR TRANSFER”",
    outcome: "Director's loan account · No VAT · Does not post automatically · Inactive · Created by you",
    status: "Inactive",
  },
];
function ruleFromSuggestion(suggestion: SuggestedRule): BankingRule {
  return {
    id: `suggested-${suggestion.id}`,
    title: suggestion.title,
    condition: `Money out · All bank accounts · description contains “${suggestion.title.split(" ")[0]}”`,
    outcome: `${suggestion.description.replace(" is usually ", " · ")} · Posts automatically · Active · Created by you`,
    status: "Active",
  };
}
/** Sage Copilot → Banking rules settings. */
export default function BankingRulesSettingsPage() {
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS);
  const [rules, setRules] = useState(INITIAL_RULES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const visibleRules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rules.filter((rule) => {
      const matchesStatus = statusFilter === "all" || rule.status.toLowerCase() === statusFilter;
      const matchesSearch = !query || [rule.title, rule.condition, rule.outcome]
        .some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesSearch;
    });
  }, [rules, searchQuery, statusFilter]);
  const dismissSuggestion = (suggestion: SuggestedRule) => {
    setSuggestions((current) => current.filter((item) => item.id !== suggestion.id));
    setNotice(`${suggestion.title} dismissed`);
  };
  const createSuggestedRule = (suggestion: SuggestedRule) => {
    setRules((current) => [ruleFromSuggestion(suggestion), ...current]);
    setSuggestions((current) => current.filter((item) => item.id !== suggestion.id));
    setNotice(`${suggestion.title} banking rule created`);
  };
  return (
    <div className="product-shell-page settings-page banking-rules-settings-page">
      <div className="banking-rules-settings__content">
        <header className="banking-rules-settings__header">
          <div>
            <Typography variant="h1" as="h1" mb={1}>Banking rules</Typography>
            <Typography variant="p" as="p" m={0}>
              Create and manage rules that automate how bank transactions are handled.
            </Typography>
          </div>
          <ButtonNext size="small" variant="default" variantType="tertiary" onClick={() => setNotice("Create new rule opened")}>
            Create new rule
          </ButtonNext>
        </header>
        <section className="banking-rules-settings__section" aria-labelledby="suggested-rules-title">
          <Typography id="suggested-rules-title" variant="h3" as="h2" mb={2}>
            Suggested from Copilot memory
          </Typography>
          {suggestions.length > 0 ? (
            <ul className="banking-rules-settings__list">
              {suggestions.map((suggestion) => (
                <li key={suggestion.id} className="banking-rules-settings__card">
                  <div className="banking-rules-settings__card-copy">
                    <Typography variant="strong" as="h3" m={0}>{suggestion.title}</Typography>
                    <Typography variant="p" as="p" m={0}>{suggestion.description}</Typography>
                    <Typography variant="p" as="p" m={0} className="banking-rules-settings__supporting-copy">
                      {suggestion.evidence}
                    </Typography>
                  </div>
                  <div className="banking-rules-settings__card-actions">
                    <ButtonNext size="small" variant="default" variantType="subtle" onClick={() => dismissSuggestion(suggestion)}>
                      Dismiss
                    </ButtonNext>
                    <ButtonNext size="small" variant="default" variantType="tertiary" onClick={() => createSuggestedRule(suggestion)}>
                      Create banking rule
                    </ButtonNext>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="banking-rules-settings__empty">There are no suggested rules to review.</p>
          )}
        </section>
        <section className="banking-rules-settings__section" aria-labelledby="banking-rules-title">
          <div className="banking-rules-settings__rules-toolbar">
            <Typography id="banking-rules-title" variant="h3" as="h2" m={0}>
              Rules ({rules.length})
            </Typography>
            <div className="banking-rules-settings__filters">
              <ExpandableToolbarSearch
                value={searchQuery}
                onChange={setSearchQuery}
                ariaLabel="Search banking rules"
              />
              <div
                className={[
                  "banking-rules-settings__status-filter",
                  statusFilter !== "all"
                    ? "banking-rules-settings__status-filter--active"
                    : "",
                ].filter(Boolean).join(" ")}
              >
                <ActionPopover
                  aria-label={statusFilter === "all"
                    ? "Filter banking rules by status"
                    : `Filter banking rules by status, ${statusFilter} selected`}
                  rightAlignMenu
                  renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
                    const {
                      "aria-expanded": ariaExpanded,
                      "aria-haspopup": ariaHasPopup,
                      ...restAria
                    } = ariaAttributes;

                    return (
                      <button
                        type="button"
                        className="banking-rules-settings__status-filter-button"
                        tabIndex={tabIndex}
                        data-element={dataElement}
                        aria-haspopup={ariaHasPopup as "true"}
                        aria-expanded={ariaExpanded === "true"}
                        {...restAria}
                      >
                        <ShellIcon icon={IconFilter2} size={16} />
                      </button>
                    );
                  }}
                >
                  <ActionPopoverItem onClick={() => setStatusFilter("all")}>
                    All
                  </ActionPopoverItem>
                  <ActionPopoverItem onClick={() => setStatusFilter("active")}>
                    Active
                  </ActionPopoverItem>
                  <ActionPopoverItem onClick={() => setStatusFilter("inactive")}>
                    Inactive
                  </ActionPopoverItem>
                </ActionPopover>
              </div>
            </div>
          </div>
          {visibleRules.length > 0 ? (
            <ul className="banking-rules-settings__list">
              {visibleRules.map((rule) => (
                <li key={rule.id} className="banking-rules-settings__card banking-rules-settings__card--rule">
                  <div className="banking-rules-settings__card-copy">
                    <Typography variant="strong" as="h3" m={0}>{rule.title}</Typography>
                    <Typography variant="p" as="p" m={0}>{rule.condition}</Typography>
                    <Typography variant="p" as="p" m={0} className="banking-rules-settings__supporting-copy">
                      {rule.outcome}
                    </Typography>
                  </div>
                  <ButtonNext size="small" variant="default" variantType="tertiary" onClick={() => setNotice(`${rule.title} opened for editing`)}>
                    Edit
                  </ButtonNext>
                </li>
              ))}
            </ul>
          ) : (
            <p className="banking-rules-settings__empty">No banking rules match your search and status filter.</p>
          )}
        </section>
        <span className="banking-rules-settings__notice" role="status" aria-live="polite">{notice}</span>
      </div>
    </div>
  );
}

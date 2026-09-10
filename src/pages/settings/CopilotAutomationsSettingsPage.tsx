import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Switch from "carbon-react/lib/components/switch";
import Typography from "carbon-react/lib/components/typography";
import CopilotAutomationLevelSlider from "../../components/bank-account/CopilotAutomationLevelSlider";
import { BANKING_PAGES } from "../../data/bankAccountsData";
import { useBankSettings } from "../../hooks/useBankSettings";
import "./bank-settings.css";
import "./settings-page.css";

/** Sage Copilot → Automations settings. */
export default function CopilotAutomationsSettingsPage() {
  const { hash } = useLocation();
  const {
    copilotAutomationLevel,
    suggestCategoryEnabled,
    categoryChangeFeedbackEnabled,
    setCopilotAutomationLevel,
    setSuggestCategoryEnabled,
    setCategoryChangeFeedbackEnabled,
  } = useBankSettings();

  const isManualCopilot = copilotAutomationLevel === 0;
  const categoryChangeFeedbackActive = !isManualCopilot && categoryChangeFeedbackEnabled;

  // Deep-link from banking (e.g. #copilot-control). Lazy-loaded settings pages
  // miss the browser's initial hash scroll, so we scroll after paint.
  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div className="product-shell-page settings-page bank-settings-page">
      <header className="bank-settings__header">
        <Typography variant="h1" as="h1" mb={1}>
          Automations
        </Typography>
        <Typography variant="p" as="p" m={0}>
          Choose how Sage Copilot helps automate your banking tasks.
        </Typography>
      </header>

      <div className="bank-settings__content">
        <section
          id="copilot-control"
          className="bank-settings__section"
          aria-labelledby="bank-settings-copilot-heading"
        >
          <Typography id="bank-settings-copilot-heading" variant="h3" as="h2" mb={1}>
            {BANKING_PAGES.transactionsTitle}
          </Typography>
          <Typography variant="p" as="p" m={0} className="bank-settings__section-intro">
            Choose what happens when new transactions arrive from your connected banks: code
            them yourself, review Copilot suggestions, or let Copilot post when it is confident.
            This applies to every synced account.
          </Typography>
          <CopilotAutomationLevelSlider
            plain
            value={copilotAutomationLevel}
            onChange={setCopilotAutomationLevel}
          />
        </section>

        <section className="bank-settings__section" aria-labelledby="bank-settings-category-heading">
          <Typography id="bank-settings-category-heading" variant="h3" as="h2" mb={1}>
            Category assistance
          </Typography>
          <Typography variant="p" as="p" m={0} className="bank-settings__section-intro">
            Control Copilot coaching while you code transactions in Pending.
          </Typography>
          <ul className="bank-settings__list">
            <li className="bank-settings__row">
              <div className="bank-settings__copy">
                <Typography variant="strong" as="p" m={0}>
                  Suggest a category
                </Typography>
                <Typography variant="p" as="p" m={0}>
                  When you are not sure which category to use, describe what you purchased
                  and Copilot will suggest one from the category list.
                </Typography>
              </div>
              <div className="bank-settings__switch">
                <Switch
                  id="bank-settings-suggest-category"
                  name="bank-settings-suggest-category"
                  size="small"
                  checked={suggestCategoryEnabled}
                  onChange={(event) => setSuggestCategoryEnabled(event.target.checked)}
                />
              </div>
            </li>
            <li
              className={[
                "bank-settings__row",
                isManualCopilot ? "bank-settings__row--disabled" : null,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="bank-settings__copy">
                <Typography variant="strong" as="p" m={0}>
                  Category change feedback
                </Typography>
                <Typography variant="p" as="p" m={0}>
                  {isManualCopilot
                    ? "Unavailable in Manual mode because Copilot does not suggest categories."
                    : "Ask why you changed a category so Copilot can learn from your corrections."}
                </Typography>
              </div>
              <div className="bank-settings__switch">
                <Switch
                  id="bank-settings-category-change-feedback"
                  name="bank-settings-category-change-feedback"
                  size="small"
                  disabled={isManualCopilot}
                  checked={categoryChangeFeedbackActive}
                  onChange={(event) => setCategoryChangeFeedbackEnabled(event.target.checked)}
                />
              </div>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

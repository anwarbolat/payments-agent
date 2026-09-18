import { ACCOUNTANT_HOME_PAGE } from "../../data/accountantHomeData";
import "../../components/list-page/entity-list-page.css";

/** Placeholder Home canvas for Global Navigation V2 — Accountant preview. */
export default function AccountantHomePage() {
  return (
    <div
      className="product-shell-page product-shell-page--full-width entity-list-page product-shell-page--placeholder"
      aria-label={ACCOUNTANT_HOME_PAGE.title}
    >
      <header className="entity-list-page__header">
        <div className="entity-list-page__heading">
          <h1 className="entity-list-page__title">{ACCOUNTANT_HOME_PAGE.title}</h1>
          <p className="product-shell-page__subtitle">{ACCOUNTANT_HOME_PAGE.subtitle}</p>
        </div>
      </header>
    </div>
  );
}

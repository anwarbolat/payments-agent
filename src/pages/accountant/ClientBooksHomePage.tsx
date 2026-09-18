import { SOLE_TRADER_CLIENT_HOME_PAGE } from "../../data/clientBooksHomeData";
import "../../components/list-page/entity-list-page.css";

/** Home placeholder for sole-trader client books (Accountant → Clients → client nav). */
export default function ClientBooksHomePage() {
  return (
    <div
      className="product-shell-page product-shell-page--full-width entity-list-page product-shell-page--placeholder"
      aria-label={SOLE_TRADER_CLIENT_HOME_PAGE.title}
    >
      <header className="entity-list-page__header">
        <div className="entity-list-page__heading">
          <h1 className="entity-list-page__title">{SOLE_TRADER_CLIENT_HOME_PAGE.title}</h1>
          <p className="product-shell-page__subtitle">{SOLE_TRADER_CLIENT_HOME_PAGE.subtitle}</p>
        </div>
      </header>
    </div>
  );
}

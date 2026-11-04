import { useId } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown, IconChevronUp, IconFileText } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";
import { SPLIT_TRANSACTIONS_HELP_ARTICLE_URL } from "../../data/copilotTransactionHelpPrompts";
import { MANAGE_ACCOUNT_OVERVIEW_HELP_ARTICLE_URL } from "../../data/helpSupportData";

type CopilotHelpSourceItem = {
  title: string;
  url: string;
  domain: string;
};

type CopilotHelpSourceProps = CopilotHelpSourceItem & {
  sources?: CopilotHelpSourceItem[];
  onOpenArticle?: (url: string) => void;
};

/**
 * Inline disclosure for the Sage Help Centre article supporting a Copilot reply.
 */
export function CopilotHelpSource({ title, url, domain, sources, onOpenArticle }: CopilotHelpSourceProps) {
  const menuId = useId();
  const {
    isMenuMounted,
    isMenuOpen,
    menuMotion,
    toggleMenu,
    triggerRef,
    wrapRef,
  } = useAnimatedMenu();

  const menuClassName = [
    "sage-copilot-help-source__menu",
    menuMotion === "entering" || menuMotion === "open"
      ? "sage-copilot-help-source__menu--open"
      : "",
    menuMotion === "closing" ? "sage-copilot-help-source__menu--closing" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const sourceItems = sources ?? [{ title, url, domain }];

  const openArticle = (source: CopilotHelpSourceItem) => {
    if (source.url === SPLIT_TRANSACTIONS_HELP_ARTICLE_URL) {
      window.dispatchEvent(new CustomEvent("sage:open-help-support", {
        detail: { article: "split-transactions" },
      }));
      return;
    }
    if (source.url === MANAGE_ACCOUNT_OVERVIEW_HELP_ARTICLE_URL) {
      window.dispatchEvent(new CustomEvent("sage:open-help-support", {
        detail: { article: "manage-account-overview" },
      }));
      return;
    }
    onOpenArticle?.(source.url);
  };

  return (
    <div ref={wrapRef} className="sage-copilot-help-source">
      <ButtonNext
        ref={triggerRef}
        type="button"
        variantType="secondary"
        size="small"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuMounted ? menuId : undefined}
        onClick={toggleMenu}
      >
        View sources
        <ShellIcon icon={isMenuOpen ? IconChevronUp : IconChevronDown} size={16} />
      </ButtonNext>
      {isMenuMounted ? (
        <div
          id={menuId}
          className={menuClassName}
          aria-label="Sage Help Centre source"
        >
          <Typography variant="small" as="p" m={0}>
            From Sage Help Centre
          </Typography>
          {sourceItems.map((source) => (
            <ButtonNext
              key={source.url}
              variantType="secondary"
              size="small"
              {...(onOpenArticle
                ? { onClick: () => openArticle(source) }
                : { href: source.url, target: "_blank", rel: "noreferrer" })}
              aria-label={`Open ${source.title} on ${source.domain}`}
            >
              <ShellIcon icon={IconFileText} size={20} />
              {source.title}
            </ButtonNext>
          ))}
        </div>
      ) : null}
    </div>
  );
}

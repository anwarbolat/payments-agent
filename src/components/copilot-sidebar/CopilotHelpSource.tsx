import { useId } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { IconChevronDown, IconChevronUp, IconFileText } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import { useAnimatedMenu } from "../../hooks/useAnimatedMenu";

type CopilotHelpSourceProps = {
  title: string;
  url: string;
  domain: string;
  onOpenArticle?: (url: string) => void;
};

/**
 * Inline disclosure for the Sage Help Centre article supporting a Copilot reply.
 */
export function CopilotHelpSource({ title, url, domain, onOpenArticle }: CopilotHelpSourceProps) {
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
          <ButtonNext
            variantType="secondary"
            size="small"
            {...(onOpenArticle
              ? { onClick: () => onOpenArticle(url) }
              : { href: url, target: "_blank", rel: "noreferrer" })}
            aria-label={`Open ${title} on ${domain}`}
          >
            <ShellIcon icon={IconFileText} size={20} />
            {title}
          </ButtonNext>
        </div>
      ) : null}
    </div>
  );
}

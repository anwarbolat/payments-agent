import { IconArrowLeft, IconChevronUp } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import ShellIcon from "./ShellIcon";

/** PROTOTYPE: Article content is local until Sage Help Centre content is connected. */
export default function HelpManageAccountArticle({ onBack }: { onBack: () => void }) {
  return (
    <article className="product-shell-help__article-view" aria-labelledby="manage-account-title">
      <ButtonNext className="product-shell-help__back" variantType="secondary" size="small" onClick={onBack}>
        <ShellIcon icon={IconArrowLeft} size={16} /> Back to Help home
      </ButtonNext>
      <Typography id="manage-account-title" variant="section-heading" as="h3" mb={0}>
        Manage account overview
      </Typography>
      <Typography variant="small" as="p" mb={0}>Last modified on 2 February 2026</Typography>
      <section className="product-shell-help__article-summary" aria-labelledby="manage-account-summary">
        <Typography id="manage-account-summary" variant="small" as="h4" mb={0}>Summary</Typography>
        <Typography variant="small" as="p" mb={0}>
          About the Manage account area in Sage Accounting, Payroll, HR, and Client Management. It gives subscription owners and authorised users a single place to manage account-related tasks.
        </Typography>
      </section>
      <section className="product-shell-help__article-description" aria-labelledby="manage-account-description">
        <Typography id="manage-account-description" variant="section-subheading" as="h4" mb={0}>
          <ShellIcon icon={IconChevronUp} size={20} /> Description
        </Typography>
      </section>
      <section>
        <Typography variant="section-subheading" as="h4" mb={0}>Understanding Manage account</Typography>
        <Typography variant="small" as="p" mb={0}>
          Manage account gives you a central place to manage your Sage profile, account settings, security, businesses, and subscriptions. It replaces the <strong>My profile</strong> button.
        </Typography>
        <Typography variant="small" as="p" mb={0}>
          Its design supports the shift of Sage Home towards business insights and task prioritisation, while still giving you a consistent way to manage your account.
        </Typography>
        <Typography variant="small" as="p" mb={0}>
          It keeps business management outside of Sage Home, which now focuses on your business health and activity.
        </Typography>
        <Typography variant="small" as="p" mb={0}>
          You use Manage account when you want to review your details, update preferences, manage user access, or work with your subscriptions. You also use it when you manage multiple businesses and need a clear view of each one.
        </Typography>
      </section>
      <section>
        <Typography variant="section-subheading" as="h4" mb={0}>Use the profile area</Typography>
        <Typography variant="small" as="p" mb={0}>
          The profile area lets you update your personal account information. You can:
        </Typography>
        <ul className="product-shell-help__article-steps">
          <li>Change your profile image</li>
          <li>Manage your language preferences</li>
          <li>Update your contact details</li>
        </ul>
      </section>
    </article>
  );
}

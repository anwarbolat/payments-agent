/** Fixed featured journey on the personalised plan page. */
export const WELCOME_GETTING_STARTED_FEATURED = {
  eyebrow: "Start here",
  title: "Send your first invoice and get paid",
  description: "Three steps to bill customers, take payments, and stay on top of what you are owed.",
  ctaLabel: "Get started with Copilot",
  leadTaskId: "create-invoice",
  steps: [
    {
      id: "customise-invoices",
      label: "Step 1",
      copy: "Customise your invoices and make them reflect your brand.",
      illustrationSrc: "/icons/onboarding-invoice-brand-recommendation.jpg",
    },
    {
      id: "create-and-pay",
      label: "Step 2",
      copy: "Create your first invoice and set up a payment provider such as Stripe or GoCardless.",
      illustrationSrc: "/icons/onboarding-invoice-payment-setup-recommendation.jpg",
    },
    {
      id: "automate-debt",
      label: "Step 3",
      copy: "Automate chasing debt and ensure you get paid.",
      illustrationSrc: "/icons/onboarding-invoice-debt-chase-recommendation.jpg",
    },
  ],
} as const;

// MOCK DATA — replace with real API responses
import {
  IconBuildingBank,
  IconChartLine,
  IconLock,
  IconSparkles,
  IconWand,
  type Icon,
} from "@tabler/icons-react";

export type ExperienceBenefit = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: Icon;
  preview: "copilot" | "security" | "efficiency" | "cashflow" | "automation";
};

export const EXPERIENCE_BENEFITS: ExperienceBenefit[] = [
  {
    id: "copilot",
    eyebrow: "AI",
    title: "Get help from Sage Copilot",
    description: "Get instant answers, smart suggestions and guided support.",
    icon: IconWand,
    preview: "copilot",
  },
  {
    id: "security",
    eyebrow: "Security",
    title: "Secure one-way connection",
    description: "We can read your transactions, but we cannot move money.",
    icon: IconLock,
    preview: "security",
  },
  {
    id: "efficiency",
    eyebrow: "Efficiency",
    title: "Reduce errors, save time",
    description: "No typing every transaction out manually.",
    icon: IconSparkles,
    preview: "efficiency",
  },
  {
    id: "insights",
    eyebrow: "Insights",
    title: "Stay on top of cash flow",
    description: "Real-time visibility into your business finances.",
    icon: IconChartLine,
    preview: "cashflow",
  },
  {
    id: "automation",
    eyebrow: "Automation",
    title: "Smart categorisation",
    description: "Transactions are sorted automatically so your books stay clean.",
    icon: IconBuildingBank,
    preview: "automation",
  },
];

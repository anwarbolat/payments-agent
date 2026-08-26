import {
  IconArrowRight,
  IconBuildingBank,
  IconCheck,
  IconCircleCheck,
  IconDeviceMobile,
  IconFileText,
  IconLock,
  IconSend2,
  IconSparkles,
} from "@tabler/icons-react";
import type { ExperienceBenefit } from "../../data/experienceLoadingData";
import ShellIcon from "../product-shell/ShellIcon";

const CASHFLOW_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CATEGORIES = ["Food", "Transport", "Bills"] as const;

export default function ExperienceBenefitPreview({
  type,
}: {
  type: ExperienceBenefit["preview"];
}) {
  if (type === "cashflow") {
    return (
      <span className="circular-carousel__preview circular-carousel__preview--cashflow" aria-hidden>
        <span className="circular-carousel__balance-label">Current Balance</span>
        <span className="circular-carousel__balance-row">
          <strong>£24,850</strong><span>+12.4%</span>
        </span>
        <span className="circular-carousel__chart">
          {CASHFLOW_DAYS.map((day, index) => (
            <span className="circular-carousel__chart-column" key={day}>
              <span className={`circular-carousel__chart-bar circular-carousel__chart-bar--${index}`} />
              <small>{day}</small>
            </span>
          ))}
        </span>
      </span>
    );
  }

  if (type === "efficiency") {
    return (
      <span className="circular-carousel__preview circular-carousel__preview--efficiency" aria-hidden>
        <span className="circular-carousel__preview-header">
          <strong>Auto-sync</strong>
          <span className="circular-carousel__live"><ShellIcon icon={IconCheck} size={11} />Live</span>
        </span>
        <span className="circular-carousel__transaction-row">
          <span><ShellIcon icon={IconFileText} size={13} />Transaction</span>
          <span>Verified <ShellIcon icon={IconCircleCheck} size={13} /></span>
        </span>
        <span className="circular-carousel__sync-meta"><strong>Sync speed</strong><strong>2.4s</strong></span>
        <span className="circular-carousel__sync-track"><span /></span>
      </span>
    );
  }

  if (type === "automation") {
    return (
      <span className="circular-carousel__preview circular-carousel__preview--automation" aria-hidden>
        <span className="circular-carousel__automation-summary">
          <ShellIcon icon={IconSparkles} size={14} /><small>3 expenses categorised</small>
        </span>
        <span className="circular-carousel__expense-table">
          {CATEGORIES.map((category, index) => (
            <span className="circular-carousel__expense-row" key={category}>
              <span className={`circular-carousel__expense-redaction circular-carousel__expense-redaction--${index}`} />
              <span className={`circular-carousel__category-chip circular-carousel__category-chip--${category.toLowerCase()}`}>
                {category}
              </span>
              <span className={`circular-carousel__expense-amount circular-carousel__expense-amount--${index}`}>
                <span />
              </span>
            </span>
          ))}
        </span>
      </span>
    );
  }

  if (type === "security") {
    return (
      <span className="circular-carousel__preview circular-carousel__preview--security" aria-hidden>
        <span className="circular-carousel__connection-node"><ShellIcon icon={IconBuildingBank} size={16} /></span>
        <ShellIcon icon={IconArrowRight} size={17} />
        <span className="circular-carousel__connection-lock"><ShellIcon icon={IconLock} size={12} /></span>
        <ShellIcon icon={IconArrowRight} size={17} />
        <span className="circular-carousel__connection-node"><ShellIcon icon={IconDeviceMobile} size={16} /></span>
      </span>
    );
  }

  return (
    <span className="circular-carousel__preview circular-carousel__preview--copilot" aria-hidden>
      <span className="circular-carousel__chat-user">How do I categorise this expense?</span>
      <span className="circular-carousel__chat-ai">Try “Office supplies” – I can also suggest a rule.</span>
      <span className="circular-carousel__chat-input">Ask Sage…<span><ShellIcon icon={IconSend2} size={13} /></span></span>
    </span>
  );
}

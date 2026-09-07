import type { CSSProperties } from "react";
import {
  IconHash,
  IconHome,
  IconMessage,
  IconSearch,
  IconSend,
  IconSparkles,
  IconUsers,
} from "@tabler/icons-react";
import ShellIcon from "../../components/product-shell/ShellIcon";
import type { AgentsHeroSlide } from "../../data/agentsPageData";
import "./agents-hero-illustration.css";

type AgentsHeroIllustrationProps = {
  slide: AgentsHeroSlide;
  isActive: boolean;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AgentsHeroIllustration({ slide, isActive }: AgentsHeroIllustrationProps) {
  return (
    <div
      className={`agents-illustration${isActive ? " agents-illustration--active" : ""}`}
      aria-hidden={!isActive}
    >
      <div className="agents-illustration__frame">
        <aside className="agents-illustration__rail" aria-hidden>
          <span className="agents-illustration__workspace-mark">
            <ShellIcon icon={IconSparkles} size={14} strokeWidth={2.2} />
          </span>
          <span className="agents-illustration__rail-icon agents-illustration__rail-icon--active">
            <ShellIcon icon={IconHome} size={15} strokeWidth={2} />
          </span>
          <span className="agents-illustration__rail-icon">
            <ShellIcon icon={IconMessage} size={15} strokeWidth={2} />
          </span>
          <span className="agents-illustration__rail-label">{slide.domainLabel}</span>
        </aside>

        <div className="agents-illustration__workspace">
          <header className="agents-illustration__channel-bar">
            <div className="agents-illustration__channel-title">
              <ShellIcon icon={IconHash} size={14} strokeWidth={2.2} />
              <span>{slide.channel.replace(/^#\s*/, "")}</span>
            </div>
            <div className="agents-illustration__channel-meta">
              <span className="agents-illustration__channel-members">
                <ShellIcon icon={IconUsers} size={13} strokeWidth={2} />
                12
              </span>
              <span className="agents-illustration__channel-search">
                <ShellIcon icon={IconSearch} size={14} strokeWidth={2} />
              </span>
            </div>
          </header>

          <div className="agents-illustration__thread">
            <p className="agents-illustration__day">Today</p>

            {slide.messages.map((message, index) => {
              const isAgent = message.variant === "agent";

              return (
                <article
                  key={`${slide.id}-${message.author}`}
                  className={`agents-illustration__message agents-illustration__message--${message.variant}`}
                  style={
                    isActive
                      ? ({ "--agents-message-delay": `${index * 140}ms` } as CSSProperties)
                      : undefined
                  }
                >
                  {isAgent ? (
                    <span className="agents-illustration__avatar agents-illustration__avatar--agent">
                      <ShellIcon icon={IconSparkles} size={14} strokeWidth={2.2} />
                    </span>
                  ) : (
                    <span className="agents-illustration__avatar agents-illustration__avatar--user">
                      {getInitials(message.author)}
                    </span>
                  )}

                  <div className="agents-illustration__message-body">
                    <div className="agents-illustration__message-meta">
                      <strong>{message.author}</strong>
                      {isAgent ? <span className="agents-illustration__agent-badge">Agent</span> : null}
                      <time dateTime="2026-09-07T09:14:00">09:14</time>
                    </div>
                    <p>{message.text}</p>
                    {isAgent ? (
                      <div className="agents-illustration__agent-actions" aria-hidden>
                        <span>View details</span>
                        <span>Draft reply</span>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>

          <footer className="agents-illustration__composer" aria-hidden>
            <span className="agents-illustration__composer-field">Message #{slide.channel.replace(/^#\s*/, "")}</span>
            <span className="agents-illustration__composer-send">
              <ShellIcon icon={IconSend} size={14} strokeWidth={2} />
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}

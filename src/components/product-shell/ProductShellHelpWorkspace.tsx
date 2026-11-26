import { useEffect, useMemo, useRef, useState, type AnimationEvent } from "react";
import { IconSparkles, IconX } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Search from "carbon-react/lib/components/search";
import type { SearchHandle } from "carbon-react/lib/components/search/search.component";
import Typography from "carbon-react/lib/components/typography";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { CopilotDisclaimer } from "../copilot-sidebar/CopilotDisclaimer";
import HelpAccountDetailsResults from "./HelpAccountDetailsResults";
import HelpManageAccountArticle from "./HelpManageAccountArticle";
import HelpSplitTransactionsArticle from "./HelpSplitTransactionsArticle";
import HelpSupportChat, { type SupportChatMessage } from "./HelpSupportChat";
import ShellIcon from "./ShellIcon";
import { useHelpInCopilotVariant } from "../../hooks/useHelpInCopilotVariant";
import "./product-shell-help.css";

const HELP_TOPICS = [
  "How do I update my account details?",
  "How do I review a transaction?",
  "How do I manage my subscriptions?",
  "How do I update billing details?",
  "How do I add users?",
] as const;

// PROTOTYPE: General Help and Support remains available for future exploration,
// but this journey only exposes the Sage Assistant live-chat handover.
const SHOW_GENERAL_HELP_WORKSPACE = false;

/** PROTOTYPE: Help topics are local content until the support service is connected. */
export default function ProductShellHelpWorkspace() {
  const { view, closeChat, reopenChat } = useAskSageCopilot();
  const helpInCopilotVariant = useHelpInCopilotVariant();
  const [isMounted, setIsMounted] = useState(false);
  const [motion, setMotion] = useState<"enter" | "exit" | null>(null);
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isManageAccountArticleOpen, setIsManageAccountArticleOpen] = useState(false);
  const [isSplitTransactionsArticleOpen, setIsSplitTransactionsArticleOpen] = useState(false);
  const [isHelpChatOpen, setIsHelpChatOpen] = useState(false);
  const [shouldConnectToAgent, setShouldConnectToAgent] = useState(false);
  const [isCallbackChat, setIsCallbackChat] = useState(false);
  const [isCallHelpChat, setIsCallHelpChat] = useState(false);
  const [copilotArticleUrl, setCopilotArticleUrl] = useState<string | null>(null);
  const [supportMessages, setSupportMessages] = useState<SupportChatMessage[]>([]);
  const searchRef = useRef<SearchHandle>(null);
  const previousHelpInCopilotVariantRef = useRef(helpInCopilotVariant);

  useEffect(() => {
    const previousVariant = previousHelpInCopilotVariantRef.current;
    previousHelpInCopilotVariantRef.current = helpInCopilotVariant;

    if (previousVariant === helpInCopilotVariant) return;

    setMotion(null);
    setIsMounted(false);
    setQuery("");
    setSelectedTopic(null);
    setIsManageAccountArticleOpen(false);
    setIsSplitTransactionsArticleOpen(false);
    setIsHelpChatOpen(false);
    setShouldConnectToAgent(false);
    setIsCallbackChat(false);
    setIsCallHelpChat(false);
    setCopilotArticleUrl(null);
    setSupportMessages([]);
  }, [helpInCopilotVariant]);

  useEffect(() => {
    const openHelp = (event: Event) => {
      const article = event instanceof CustomEvent ? event.detail?.article : undefined;
      const helpView = event instanceof CustomEvent ? event.detail?.view : undefined;
      const articleUrl = event instanceof CustomEvent ? event.detail?.articleUrl : undefined;
      const isResumingChat = event instanceof CustomEvent ? event.detail?.resume === true : false;
      const shouldConnect = event instanceof CustomEvent ? event.detail?.connectToAgent !== false : true;
      const isCallback = event instanceof CustomEvent ? event.detail?.callback === true : false;
      const isCallHelp = event instanceof CustomEvent ? event.detail?.callHelp === true : false;
      if (helpView !== "chat" && !SHOW_GENERAL_HELP_WORKSPACE) return;
      if (view === "chat") closeChat();
      if (isResumingChat) {
        setIsMounted(true);
        setMotion("enter");
        return;
      }
      setSupportMessages([]);
      setQuery("");
      setSelectedTopic(null);
      setIsHelpChatOpen(helpView === "chat");
      setShouldConnectToAgent(helpView === "chat" && shouldConnect);
      setIsCallbackChat(helpView === "chat" && isCallback);
      setIsCallHelpChat(helpView === "chat" && isCallHelp);
      setCopilotArticleUrl(typeof articleUrl === "string" ? articleUrl : null);
      setIsManageAccountArticleOpen(article === "manage-account-overview");
      setIsSplitTransactionsArticleOpen(article === "split-transactions");
      setIsMounted(true);
      setMotion("enter");
    };
    window.addEventListener("sage:open-help-support", openHelp);
    return () => window.removeEventListener("sage:open-help-support", openHelp);
  }, [closeChat, view]);

  useEffect(() => {
    const closeHelp = () => setMotion("exit");
    window.addEventListener("sage:close-help-support", closeHelp);
    return () => window.removeEventListener("sage:close-help-support", closeHelp);
  }, []);

  useEffect(() => {
    if (!copilotArticleUrl || view !== "chat") return;
    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(
        new CustomEvent("sage:restore-copilot-help-article", {
          detail: { articleUrl: copilotArticleUrl },
        }),
      );
      setCopilotArticleUrl(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [copilotArticleUrl, view]);

  useEffect(() => {
    if (isMounted && motion !== "exit" && !isHelpChatOpen) searchRef.current?.focus();
  }, [isMounted, motion, isHelpChatOpen]);

  const topics = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    return searchTerm
      ? HELP_TOPICS.filter((topic) => topic.toLowerCase().includes(searchTerm))
      : HELP_TOPICS;
  }, [query]);
  const isAccountDetailsView = selectedTopic === HELP_TOPICS[0];

  const closeHelp = () => {
    setMotion("exit");
    if (isHelpChatOpen) {
      window.dispatchEvent(new Event("sage:support-chat-closed"));
      reopenChat();
    }
  };

  const handleAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (motion === "exit") {
      setIsMounted(false);
      setMotion(null);
      return;
    }
    if (motion === "enter") setMotion(null);
  };

  const openChat = () => setIsHelpChatOpen(true);

  return (
    <aside
      className={`ask-sage--external ask-sage--docked product-shell-help${
        motion === "enter" ? " ask-sage--dock-enter" : motion === "exit" ? " ask-sage--dock-exit" : ""
      }`}
      hidden={!isMounted}
      aria-label="Help and support"
      onAnimationEnd={handleAnimationEnd}
    >
      <div className="product-shell-help__header">
        <Typography variant="section-heading" as="h2" mb={0}>Sage Assistant</Typography>
        <button
          type="button"
          className="product-shell-help__close"
          aria-label="Close Help and support"
          onClick={closeHelp}
        >
          <ShellIcon icon={IconX} size={18} />
        </button>
      </div>

      <div className={`product-shell-help__content${isHelpChatOpen ? " product-shell-help__content--chat" : ""}`}>
        {isHelpChatOpen ? <HelpSupportChat
          onBackToArticle={() => {
            if (copilotArticleUrl) {
              closeHelp();
              return;
            }
            closeHelp();
          }}
          shouldConnectToAgent={shouldConnectToAgent}
          callbackMode={isCallbackChat}
          callHelpMode={isCallHelpChat}
          messages={supportMessages}
          onSendMessage={(message) => setSupportMessages((currentMessages) => [...currentMessages, message])}
          onResetMessages={() => setSupportMessages([])}
          onEndChat={() => {
            closeHelp();
            setSupportMessages([]);
            setIsHelpChatOpen(false);
            window.dispatchEvent(new Event("sage:support-chat-ended"));
          }}
        /> : SHOW_GENERAL_HELP_WORKSPACE ? <>
        <div className="product-shell-help__search">
          <Search
            ref={searchRef}
            id="help-support-search"
            label="What do you need help with?"
            value={isAccountDetailsView ? selectedTopic : query}
            onChange={(event) => { setSelectedTopic(null); setQuery(event.target.value); }}
            aria-label="What do you need help with?"
            searchButtonAriaLabel="Search help and support"
            size="medium"
            mb={0}
            maxWidth="100%"
          />
        </div>

        {isSplitTransactionsArticleOpen ? <HelpSplitTransactionsArticle onBack={() => setIsSplitTransactionsArticleOpen(false)} /> : isManageAccountArticleOpen ? <HelpManageAccountArticle onBack={() => { setIsManageAccountArticleOpen(false); setSelectedTopic(null); setQuery(""); }} /> : isAccountDetailsView ? <HelpAccountDetailsResults onBack={() => { setSelectedTopic(null); setQuery(""); }} onOpenArticle={() => setIsManageAccountArticleOpen(true)} /> : <section className="product-shell-help__topics" aria-labelledby="help-topics-heading">
          <Typography id="help-topics-heading" className="product-shell-help__section-heading" as="h3" mb={0}>Home</Typography>
          {topics.length ? (
            <div className="product-shell-help__topic-list">
              {topics.map((topic) => (
                <ButtonNext
                  key={topic}
                  className="product-shell-help__topic"
                  variantType="secondary"
                  size="medium"
                  onClick={() => { if (topic === HELP_TOPICS[0]) { setIsManageAccountArticleOpen(false); setSelectedTopic(topic); } }}
                >
                  {topic}
                </ButtonNext>
              ))}
            </div>
          ) : (
            <Typography variant="small" as="p" mb={0}>No help topics match your search.</Typography>
          )}
        </section>}
        </> : null}
      </div>

      {!isHelpChatOpen ? <footer className="product-shell-help__footer">
        <ButtonNext className="product-shell-help__chat" variant="gradient" variantType="secondary" onClick={openChat}>
          <ShellIcon icon={IconSparkles} size={18} /> Chat
        </ButtonNext>
        <CopilotDisclaimer />
      </footer> : null}
    </aside>
  );
}

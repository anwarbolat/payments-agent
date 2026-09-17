import { useContext } from "react";
import Box from "carbon-react/lib/components/box";
import Typography from "carbon-react/lib/components/typography";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Divider from "carbon-react/lib/components/divider";
import {
  FlatTable,
  FlatTableHead,
  FlatTableHeader,
  FlatTableBody,
  FlatTableRow,
  FlatTableCell,
} from "carbon-react/lib/components/flat-table";
import { SidebarContext } from "../../context/SidebarContext";
import {
  BRIEF_ALIGNMENT,
  CANVAS_ROLES,
  DESIGN_PRINCIPLES,
  INTERACTION_STEPS,
  INVOICE_FLOW_STEPS,
  NEXT_REFINEMENTS,
  UX_PRINCIPLES,
} from "./chatDrivenActionsContent";
import { APP_SHELL_FLAT_TABLE_PROPS } from "../../components/list-page/appShellFlatTableProps";
import "../../components/list-page/list-page.css";
import "./chat-driven-actions.css";

export default function ChatDrivenActionsPage() {
  const { setOpen, setSidebarMode, setChatScenario } = useContext(SidebarContext);

  const openInvoiceDemo = () => {
    setChatScenario(null);
    setSidebarMode("chat");
    setOpen(true);
  };

  return (
    <Box className="pageContent chat-driven-actions">
      <Box className="pageIntro chat-driven-actions__hero">
        <Typography variant="h1" as="h1">
          Chat drives actions. Canvas grounds attention.
        </Typography>
        <Typography variant="p" as="p" className="chat-driven-actions__lede">
          A design position for Copilot contextual actions — conversation orchestrates execution;
          the canvas provides view, focus, and selection.
        </Typography>
      </Box>

      <section className="chat-driven-actions__section" aria-labelledby="proposal-heading">
        <Typography variant="h2" as="h2" id="proposal-heading" margin={0}>
          The proposal
        </Typography>
        <Typography variant="p" as="p" margin={0}>
          Copilot actions should be initiated and completed in chat. The canvas is a context
          surface — for viewing structured data, selecting what you mean, and focusing on one
          entity — not a second place to execute work.
        </Typography>
        <Box className="chat-driven-actions__analogy">
          <Typography variant="p" as="p" margin={0}>
            Think of it like reviewing a spreadsheet while talking to a colleague: you point at
            the rows; they confirm and do the thing. The spreadsheet does not need its own action
            bar for every decision you have already agreed in conversation.
          </Typography>
        </Box>
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="ux-heading">
        <Typography variant="h2" as="h2" id="ux-heading" margin={0}>
          Why this is better UX
        </Typography>
        {UX_PRINCIPLES.map((principle, index) => (
          <article key={principle.title} className="chat-driven-actions__principle">
            <Typography variant="b" as="h3" margin={0}>
              <span className="chat-driven-actions__principle-index">{index + 1}. </span>
              {principle.title}
            </Typography>
            <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
              {principle.body}
            </Typography>
          </article>
        ))}
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="canvas-roles-heading">
        <Typography variant="h2" as="h2" id="canvas-roles-heading" margin={0}>
          Canvas roles: view, focus, select
        </Typography>
        <div className="chat-driven-actions__table-wrap list-page-table">
          <FlatTable caption="Canvas roles in a chat-driven action model" {...APP_SHELL_FLAT_TABLE_PROPS}>
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Canvas role</FlatTableHeader>
                <FlatTableHeader>User job</FlatTableHeader>
                <FlatTableHeader>Example</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {CANVAS_ROLES.map((row) => (
                <FlatTableRow key={row.role}>
                  <FlatTableCell>{row.role}</FlatTableCell>
                  <FlatTableCell>{row.job}</FlatTableCell>
                  <FlatTableCell>{row.example}</FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>
        </div>
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="brief-heading">
        <Typography variant="h2" as="h2" id="brief-heading" margin={0}>
          How this delivers what the feature brief wants
        </Typography>
        <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
          The brief&apos;s jobs-to-be-done do not require canvas buttons. Disconnection between chat
          and canvas is a binding problem — solved by naming the entity in chat while the canvas
          shows it — not by relocating actions onto the canvas.
        </Typography>
        <div className="chat-driven-actions__table-wrap list-page-table">
          <FlatTable caption="Feature brief alignment" {...APP_SHELL_FLAT_TABLE_PROPS}>
            <FlatTableHead>
              <FlatTableRow>
                <FlatTableHeader>Brief intent</FlatTableHeader>
                <FlatTableHeader>Chat-driven delivery</FlatTableHeader>
              </FlatTableRow>
            </FlatTableHead>
            <FlatTableBody>
              {BRIEF_ALIGNMENT.map((row) => (
                <FlatTableRow key={row.intent}>
                  <FlatTableCell>{row.intent}</FlatTableCell>
                  <FlatTableCell>
                    <span className="chat-driven-actions__check" aria-hidden>
                      ✓{" "}
                    </span>
                    {row.delivery}
                  </FlatTableCell>
                </FlatTableRow>
              ))}
            </FlatTableBody>
          </FlatTable>
        </div>
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="model-heading">
        <Typography variant="h2" as="h2" id="model-heading" margin={0}>
          Recommended interaction model
        </Typography>
        <ol className="chat-driven-actions__flow">
          {INTERACTION_STEPS.map((step, index) => (
            <li key={step} className="chat-driven-actions__flow-step">
              <span className="chat-driven-actions__flow-marker" aria-hidden>
                {index + 1}
              </span>
              <Typography variant="p" as="p" margin={0}>
                {step}
              </Typography>
            </li>
          ))}
        </ol>
        <Typography variant="b" as="h3" margin={0}>
          Principles
        </Typography>
        <ul className="chat-driven-actions__list">
          {DESIGN_PRINCIPLES.map((principle) => (
            <li key={principle}>
              <Typography variant="p" as="span" margin={0}>
                {principle}
              </Typography>
            </li>
          ))}
        </ul>
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="practice-heading">
        <Typography variant="h2" as="h2" id="practice-heading" margin={0}>
          In practice: invoice flow
        </Typography>
        <Typography variant="p" as="p" margin={0}>
          The Copilot sidebar prototype in this playground is already close to this model:
        </Typography>
        <ul className="chat-driven-actions__list">
          {INVOICE_FLOW_STEPS.map((step) => (
            <li key={step}>
              <Typography variant="p" as="span" margin={0}>
                {step}
              </Typography>
            </li>
          ))}
        </ul>
        <Typography variant="b" as="h3" margin={0}>
          Next refinements (still chat-driven)
        </Typography>
        <ul className="chat-driven-actions__list">
          {NEXT_REFINEMENTS.map((item) => (
            <li key={item}>
              <Typography variant="p" as="span" margin={0}>
                {item}
              </Typography>
            </li>
          ))}
        </ul>
        <Box className="chat-driven-actions__cta" display="flex" flexDirection="column" gap="16px">
          <Typography variant="p" as="p" margin={0}>
            Open Copilot and try: &ldquo;Create an invoice to Canny Cakes&rdquo; — then use the chat
            follow-up actions while the invoice canvas stays view-first.
          </Typography>
          <Box>
            <ButtonNext
              variant="default"
              variantType="primary"
              iconType="message"
              onClick={openInvoiceDemo}
            >
              Try in Copilot
            </ButtonNext>
          </Box>
        </Box>
      </section>

      <Divider />

      <section className="chat-driven-actions__section" aria-labelledby="review-heading">
        <Typography variant="h2" as="h2" id="review-heading" margin={0}>
          The line to use in review
        </Typography>
        <Box className="chat-driven-actions__quote">
          <Typography variant="p" as="p" margin={0} className="chat-driven-actions__quote-line">
            Canvas makes the answer visible. Chat makes the decision real.
          </Typography>
          <Typography variant="p" as="p" margin={0} color="var(--colorsUtilityYin065)">
            Invest in contextual actions as conversation orchestration, with canvas providing
            view, focus, and selection — not a second execution layer that competes with the thread
            users already trust.
          </Typography>
        </Box>
      </section>

      <section className="chat-driven-actions__section" aria-labelledby="closing-heading">
        <Typography variant="h2" as="h2" id="closing-heading" margin={0}>
          Closing
        </Typography>
        <Typography variant="p" as="p" margin={0}>
          Pushing actions onto canvas feels like progress because it puts controls next to data. But
          good UX is not proximity — it is clarity of intent, confidence before action, and a
          coherent record of what happened.
        </Typography>
        <Typography variant="p" as="p" margin={0}>
          Chat-driven actions with a view/select/focus canvas deliver the brief&apos;s outcomes —
          faster task completion, less context switching, safer execution — while avoiding split
          attention, duplicated patterns, and canvas bloat.
        </Typography>
      </section>
    </Box>
  );
}

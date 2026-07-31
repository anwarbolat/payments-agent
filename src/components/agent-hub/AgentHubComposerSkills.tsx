import type { AgentHubComposerSkill } from "../../data/agentHubComposerSkills";
import { AgentHubComposerMySkillsEmpty } from "./AgentHubComposerMySkillsEmpty";

type AgentHubComposerSkillsProps = {
  skills: AgentHubComposerSkill[];
  listAriaLabel?: string;
  highlightedSkillId?: string | null;
  onHoverSkill: (skill: AgentHubComposerSkill | null) => void;
  onSelectSkill: (skill: AgentHubComposerSkill) => void;
  /** v2 — show empty pinned-skills state instead of a list */
  mySkillsEmptyState?: boolean;
  onCreateSkill?: () => void;
};

/** v3 — slash-command skill list under the ask box (GitHub-style quick actions). */
export function AgentHubComposerSkills({
  skills,
  listAriaLabel = "Copilot skills",
  highlightedSkillId,
  onHoverSkill,
  onSelectSkill,
  mySkillsEmptyState = false,
  onCreateSkill,
}: AgentHubComposerSkillsProps) {
  if (mySkillsEmptyState && skills.length === 0 && onCreateSkill) {
    return <AgentHubComposerMySkillsEmpty onCreateSkill={onCreateSkill} />;
  }

  return (
    <div className="agent-hub-composer-skills-panel">
      <ul
        className="agent-hub-composer-skills__list"
        role="listbox"
        aria-label={listAriaLabel}
        onMouseLeave={() => onHoverSkill(null)}
      >
        {skills.map((skill) => {
          const isHighlighted = highlightedSkillId === skill.id;
          // Display as sentence case without slash or hyphens (e.g. /create-invoice → Create invoice)
          const skillLabel =
            skill.label ??
            skill.slash
              .replace(/^\//, "")
              .replace(/-/g, " ")
              .replace(/^./, (char) => char.toUpperCase());

          return (
            <li key={skill.id} className="agent-hub-composer-skills__item" role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={isHighlighted}
                className={`agent-hub-composer-skills__row${
                  isHighlighted ? " agent-hub-composer-skills__row--highlighted" : ""
                }`}
                onMouseEnter={() => onHoverSkill(skill)}
                onClick={() => onSelectSkill(skill)}
              >
                <span className="agent-hub-composer-skills__slash">{skillLabel}</span>
                <span className="agent-hub-composer-skills__description">{skill.description}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

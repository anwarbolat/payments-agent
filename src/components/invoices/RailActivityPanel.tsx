import { useId, type KeyboardEvent } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Link from "carbon-react/lib/components/link";
import Textarea from "carbon-react/lib/components/textarea";
import Typography from "carbon-react/lib/components/typography";
import { IconArrowUp } from "@tabler/icons-react";
import { activityTimeFromId } from "../../utils/mockDates";
import ShellIcon from "../product-shell/ShellIcon";
import "../copilot-sidebar/copilot-sidebar.css";

export type RailActivityItem = {
  id: string;
  title: string;
  actor: string;
  timestamp: string;
  time?: string;
  preview: string;
  compareVersions?: boolean;
};

function activityClockLabel(item: RailActivityItem): string {
  return item.time ?? activityTimeFromId(item.id);
}

type RailActivityPanelProps = {
  items: readonly RailActivityItem[];
  comment: string;
  onCommentChange: (value: string) => void;
  onSubmitComment: () => void;
  onCompareVersions?: () => void;
  composerPlaceholder?: string;
  submitLabel?: string;
};

/** Timeline + note composer — shared by invoice and customer detail rails. */
export default function RailActivityPanel({
  items,
  comment,
  onCommentChange,
  onSubmitComment,
  onCompareVersions,
  composerPlaceholder = "Add a note",
  submitLabel = "Add note",
}: RailActivityPanelProps) {
  const headingId = useId();
  const canSend = Boolean(comment.trim());
  const hasFeed = items.length > 0;

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSubmitComment();
    }
  };

  return (
    <section className="invoice-activity" aria-labelledby={headingId}>
      <div className="invoice-activity__header">
        <Typography id={headingId} className="invoice-activity__heading" variant="strong" as="h2" mb={0}>
          Activity
        </Typography>
      </div>

      <div
        className={
          hasFeed
            ? "invoice-activity__stream invoice-activity__stream--connected"
            : "invoice-activity__stream"
        }
      >
        <form
          className="invoice-activity__composer"
          onSubmit={(event) => {
            event.preventDefault();
            if (canSend) onSubmitComment();
          }}
        >
          <div className="sage-copilot-chat-composer sage-copilot-chat-composer--feed-v3">
            <div className="sage-copilot-chat-composer__input-section">
              <div className="sage-copilot-chat-composer__field">
                <div className="sage-copilot-chat-composer__field-inner">
                  <div className="sage-copilot-chat-composer__textarea-wrap">
                    <Textarea
                      aria-label={composerPlaceholder}
                      value={comment}
                      onChange={(event) => onCommentChange(event.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      placeholder={composerPlaceholder}
                      rows={1}
                      expandable={false}
                      hideBorders
                    />
                  </div>
                </div>
              </div>
              <div className="sage-copilot-chat-composer__actions-end">
                <ButtonNext
                  className="sage-copilot-chat-composer__send"
                  variant="default"
                  variantType="primary"
                  size="small"
                  onClick={onSubmitComment}
                  disabled={!canSend}
                  aria-label={submitLabel}
                >
                  <ShellIcon icon={IconArrowUp} size={16} />
                </ButtonNext>
              </div>
            </div>
          </div>
        </form>

        {items.length === 0 ? (
          <Typography variant="p" as="p" color="var(--colorsUtilityYin065)">
            No activity yet.
          </Typography>
        ) : (
          <div className="invoice-activity__timeline">
            <ol className="invoice-activity__list">
              {items.map((item) => (
                <li key={item.id} className="invoice-activity__item">
                  <div className="invoice-activity__item-body">
                    <span className="invoice-activity__metadata">
                      <span className="invoice-activity__actor">{item.actor}</span>
                      <span className="invoice-activity__when">
                        <span className="invoice-activity__date">{item.timestamp}</span>
                        <span className="invoice-activity__clock">{activityClockLabel(item)}</span>
                      </span>
                    </span>
                    <Typography variant="p" as="span" mb={0} className="invoice-activity__title">
                      {item.title}
                    </Typography>
                    <span className="invoice-activity__preview">{item.preview}</span>
                    {item.compareVersions && onCompareVersions ? (
                      <Link onClick={onCompareVersions}>Compare versions</Link>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}

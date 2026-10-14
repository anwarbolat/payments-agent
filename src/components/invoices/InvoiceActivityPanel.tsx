import { useMemo, useState } from "react";
import { getInvoiceActivity } from "../../data/invoiceActivityData";
import type { InvoiceListItem } from "../../data/invoicesPageData";
import { sortActivityNewestFirst } from "../../utils/mockDates";
import { useInvoiceWorkspace } from "./InvoiceWorkspaceContext";
import RailActivityPanel, { type RailActivityItem } from "./RailActivityPanel";

type InvoiceActivityPanelProps = {
  invoice: InvoiceListItem;
  onCompareVersions: () => void;
  composerPlaceholder?: string;
  submitLabel?: string;
};

export default function InvoiceActivityPanel({
  invoice,
  onCompareVersions,
  composerPlaceholder = "Add a note",
  submitLabel = "Add note",
}: InvoiceActivityPanelProps) {
  const { commentsByInvoiceId, addComment } = useInvoiceWorkspace();
  const [comment, setComment] = useState("");

  const items = useMemo(() => {
    const seeded = getInvoiceActivity(invoice);
    const comments = (commentsByInvoiceId[invoice.id] ?? []).map(
      (item): RailActivityItem => ({
        id: item.id,
        title: item.title,
        actor: item.actor,
        timestamp: item.timestamp,
        time: item.time,
        preview: item.preview,
        compareVersions: item.compareVersions,
      }),
    );
    return sortActivityNewestFirst([...comments, ...seeded]);
  }, [invoice, commentsByInvoiceId]);

  const submitComment = () => {
    if (!comment.trim()) return;
    addComment(invoice.id, comment);
    setComment("");
  };

  return (
    <RailActivityPanel
      items={items}
      comment={comment}
      onCommentChange={setComment}
      onSubmitComment={submitComment}
      onCompareVersions={onCompareVersions}
      composerPlaceholder={composerPlaceholder}
      submitLabel={submitLabel}
    />
  );
}

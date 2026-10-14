import { useMemo, useState } from "react";
import RailActivityPanel, {
  type RailActivityItem,
} from "../../../../components/invoices/RailActivityPanel";
import { getCustomerActivity } from "../../../../data/customerActivityData";
import type { CustomerRecord } from "../../../../data/customerDetailData";
import {
  formatClockTime,
  formatDDMMMYYYY,
  mockNow,
  sortActivityNewestFirst,
} from "../../../../utils/mockDates";
import "../../invoices.css";

type CustomerActivityPanelProps = {
  customer: CustomerRecord;
};

export default function CustomerActivityPanel({ customer }: CustomerActivityPanelProps) {
  const [comment, setComment] = useState("");
  const [notes, setNotes] = useState<RailActivityItem[]>([]);

  const items = useMemo(() => {
    const seeded = getCustomerActivity(customer);
    return sortActivityNewestFirst([...notes, ...seeded]);
  }, [customer, notes]);

  const submitComment = () => {
    const text = comment.trim();
    if (!text) return;
    const now = mockNow();
    setNotes((current) => [
      {
        id: `${customer.id}-comment-${Date.now()}`,
        title: "Note added",
        actor: "You",
        timestamp: formatDDMMMYYYY(now),
        time: formatClockTime(now.getHours(), now.getMinutes()),
        preview: text,
      },
      ...current,
    ]);
    setComment("");
  };

  return (
    <RailActivityPanel
      items={items}
      comment={comment}
      onCommentChange={setComment}
      onSubmitComment={submitComment}
      composerPlaceholder="Add a note about this customer"
      submitLabel="Add customer note"
    />
  );
}

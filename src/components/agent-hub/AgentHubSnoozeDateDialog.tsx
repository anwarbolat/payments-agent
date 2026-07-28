import { useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import DateInput from "carbon-react/lib/components/date";
import Dialog from "carbon-react/lib/components/dialog";
import Typography from "carbon-react/lib/components/typography";
import { formatDDMMMYYYY, mockNow } from "../../utils/mockDates";
import "./agent-hub.css";

type AgentHubSnoozeDateDialogProps = {
  /** Item being snoozed, named in the dialog copy. */
  subject: string;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

/** YYYY-MM-DD, the format Carbon's DateInput expects for min/max bounds. */
function toIsoDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseIsoDate(rawValue: string | null): Date | null {
  if (!rawValue) return null;
  const [year, month, day] = rawValue.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

/**
 * A specific snooze date needs a calendar, which cannot live inside the menu that
 * launched it, so the picker opens in a dialog. Mounted only while open, so the
 * field starts empty each time.
 */
export function AgentHubSnoozeDateDialog({
  subject,
  onCancel,
  onConfirm,
}: AgentHubSnoozeDateDialogProps) {
  const [dateValue, setDateValue] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const today = mockNow();

  return (
    <Dialog
      open
      size="small"
      title="Snooze until"
      subtitle={subject}
      onCancel={onCancel}
      footer={
        <div className="agent-hub-snooze-dialog__actions">
          <ButtonNext variantType="tertiary" size="medium" onClick={onCancel}>
            Cancel
          </ButtonNext>
          <ButtonNext
            variantType="primary"
            size="medium"
            disabled={!selectedDate}
            onClick={() => {
              if (selectedDate) onConfirm(selectedDate);
            }}
          >
            Snooze
          </ButtonNext>
        </div>
      }
    >
      <DateInput
        label="Return date"
        value={dateValue}
        minDate={toIsoDate(today)}
        onChange={(event) => {
          setDateValue(event.target.value.formattedValue);
          setSelectedDate(parseIsoDate(event.target.value.rawValue));
        }}
      />
      <Typography variant="small" as="p" mt={2} mb={0} color="blackOpacity65">
        {selectedDate
          ? `Returns to For you on ${formatDDMMMYYYY(selectedDate)}.`
          : "Pick any date from today onwards."}
      </Typography>
    </Dialog>
  );
}

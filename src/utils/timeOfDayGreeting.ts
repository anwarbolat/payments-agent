export type TimeOfDayPeriod = "morning" | "afternoon" | "evening";

/** Local clock — morning before noon, afternoon until 6 p.m., evening after. */
export function getTimeOfDayPeriod(date: Date = new Date()): TimeOfDayPeriod {
  const hour = date.getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

export function formatTimeOfDayGreeting(firstName: string, date: Date = new Date()): string {
  const period = getTimeOfDayPeriod(date);
  return `Good ${period}, ${firstName}!`;
}

/** For you workflow pod — e.g. Morning bookkeeping tasks / Afternoon bookkeeping tasks */
export function formatTimeOfDayAdminPodTitle(date: Date = new Date()): string {
  const period = getTimeOfDayPeriod(date);
  const label = period.charAt(0).toUpperCase() + period.slice(1);
  return `${label} bookkeeping tasks`;
}

/** For you briefing pod — e.g. Morning briefing / Afternoon briefing */
export function formatTimeOfDayBriefingPodTitle(date: Date = new Date()): string {
  const period = getTimeOfDayPeriod(date);
  const label = period.charAt(0).toUpperCase() + period.slice(1);
  return `${label} briefing`;
}

const TASK_NAME_MAX_LENGTH = 48;

/** PROTOTYPE: derive a short task title from the user's first message. */
export function generateTaskNameFromPrompt(prompt: string) {
  const trimmed = prompt.trim();
  if (!trimmed) return "New task";

  const firstLine = trimmed.split(/\n/)[0].trim();
  if (firstLine.length <= TASK_NAME_MAX_LENGTH) return firstLine;

  return `${firstLine.slice(0, TASK_NAME_MAX_LENGTH - 1).trim()}…`;
}

/** Move `fromId` before `toId` in a list — used for drag-and-drop reorder prototypes. */
export function reorderList<T>(items: readonly T[], fromId: T, toId: T): readonly T[] {
  const next = [...items];
  const fromIndex = next.indexOf(fromId);
  const toIndex = next.indexOf(toId);
  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return items;
  }

  next.splice(fromIndex, 1);
  next.splice(toIndex, 0, fromId);
  return next;
}

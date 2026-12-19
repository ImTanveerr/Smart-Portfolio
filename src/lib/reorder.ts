export type MoveDirection = "up" | "down";

// Returns the ids with one moved a single place. Moving past either end, or an
// unknown id, leaves the list unchanged.
export function moveId(ids: string[], id: string, direction: MoveDirection): string[] {
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= ids.length) return ids;

  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

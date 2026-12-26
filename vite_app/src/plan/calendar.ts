import type { CardType } from "../types";
import type { Placement } from "./model";

// Group active blocks by their actual parents, even when a level is hidden.
export function calendarBlockRows(active: Placement[], shownLevels: CardType[]) {
  const blocks = active.filter((entry) => entry.level !== "session");
  const byId = new Map(blocks.map((entry) => [entry.id, entry]));
  const visible = blocks.filter((entry) => shownLevels.includes(entry.level));
  const children = new Map<string | null, Placement[]>();
  for (const entry of visible) {
    let parent = entry.parentId ? byId.get(entry.parentId) : undefined;
    while (parent && !shownLevels.includes(parent.level)) parent = parent.parentId ? byId.get(parent.parentId) : undefined;
    const parentId = parent?.id ?? null;
    const siblings = children.get(parentId) ?? [];
    siblings.push(entry);
    children.set(parentId, siblings);
  }
  const rows: { entry: Placement; depth: number }[] = [];
  function append(parentId: string | null, depth: number) {
    const siblings = (children.get(parentId) ?? []).slice().sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
    for (const entry of siblings) {
      rows.push({ entry, depth });
      append(entry.id, depth + 1);
    }
  }
  append(null, 0);
  return rows;
}

// Keep separate placements of the same card and include blocks crossing a period boundary.
export function calendarPeriodBlocks(entries: Placement[], start: string, end: string) {
  return entries.filter((entry) => entry.level !== "session" && entry.start <= end && entry.end >= start)
    .sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
}

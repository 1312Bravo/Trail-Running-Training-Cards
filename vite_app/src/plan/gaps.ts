import { addDays, durationInUnits } from "./dates";
import type { Placement } from "./model";

// Measure actual direct-child coverage, including intentional overlaps and hidden cards.
export function blockGaps(parent: Placement, entries: Placement[]): { start: string; end: string }[] {
  if (parent.level === "session" || parent.level === "micro") return [];
  const children = entries.filter((entry) => entry.parentId === parent.id && entry.end >= parent.start && entry.start <= parent.end).sort((a, b) => a.start.localeCompare(b.start));
  if (!children.length) return [];
  const gaps: { start: string; end: string }[] = [];
  let cursor = parent.start;
  for (const child of children) {
    if (child.start > cursor) gaps.push({ start: cursor, end: addDays(child.start, -1) });
    if (child.end >= parent.end) return gaps;
    if (child.end >= cursor) cursor = addDays(child.end, 1);
  }
  if (cursor <= parent.end) gaps.push({ start: cursor, end: parent.end });
  return gaps;
}
export function gapDays(gaps: { start: string; end: string }[]): number {
  return gaps.reduce((total, gap) => total + (durationInUnits(gap.start, gap.end, "days") ?? 0), 0);
}

import type { CardType } from "../types";
import type { Placement } from "./model";
import { addDays, parseDay, validDay } from "./dates";

interface Gap { start: string; end?: string; }
// New blocks begin after the last child of the selected parent when possible.
// If the parent ends there, let the gap search consider earlier free dates.
export function nextChildStart(parent: Placement, entries: Placement[]): string {
  const last = entries.filter(entry => entry.parentId === parent.id)
    .reduce<string | null>((end, entry) => !end || entry.end > end ? entry.end : end, null);
  if (!last) return parent.start;
  const next = addDays(last, 1);
  return validDay(next) && next <= parent.end ? next : parent.end;
}
export interface DateSuggestion {
  status: "available" | "no-room" | "needs-duration";
  start: string | null;
  end: string | null;
  reason?: "selected-day" | "next-gap" | "earlier-gap" | "parent-start";
  longestGap?: { start: string; end: string };
}

// Suggest a full duration without altering any saved placements or shortening it.
export function suggestDates({ level, preferredDay, durationDays, entries, minDate, maxDate, excludeId, preferFreeSessionDay }: {
  preferFreeSessionDay?: boolean;
  level: CardType;
  preferredDay: string;
  durationDays: number | null;
  entries: Placement[];
  minDate?: string;
  maxDate?: string;
  excludeId?: string;
}): DateSuggestion {
  if (!durationDays || !Number.isSafeInteger(durationDays) || durationDays < 1) return { status: "needs-duration", start: null, end: null };
  const outsideParent = (!!minDate && preferredDay < minDate) || (!!maxDate && preferredDay > maxDate);
  const anchor = outsideParent && minDate ? minDate : preferredDay;
  if (level === "session" && !preferFreeSessionDay) return { status: "available", start: anchor, end: anchor, reason: outsideParent ? "parent-start" : "selected-day" };
  if (level === "session") {
    const occupied = new Set(entries.filter(e => e.level === "session" && e.id !== excludeId).map(e => e.start));
    let candidate = anchor;
    while (occupied.has(candidate) && validDay(candidate) && (!maxDate || candidate <= maxDate)) candidate = addDays(candidate, 1);
    if (validDay(candidate) && (!maxDate || candidate <= maxDate)) return { status:"available", start:candidate, end:candidate, reason:candidate !== anchor ? "next-gap" : outsideParent ? "parent-start" : "selected-day" };
    return { status:"available", start:anchor, end:anchor, reason:outsideParent ? "parent-start" : "selected-day" };
  }
  const occupied = entries.filter((entry) => entry.level === level && entry.id !== excludeId)
    .sort((a, b) => a.start.localeCompare(b.start));
  const gaps: Gap[] = [];
  let cursor = minDate ?? anchor;
  let exhausted = false;
  for (const entry of occupied) {
    if (entry.end < cursor) continue;
    if (maxDate && entry.start > maxDate) break;
    if (entry.start > cursor) gaps.push({ start: cursor, end: addDays(entry.start, -1) });
    const next = addDays(entry.end, 1);
    if (!validDay(next)) { exhausted = true; break; }
    if (next > cursor) cursor = next;
    if (maxDate && cursor > maxDate) break;
  }
  if (!exhausted && validDay(cursor) && (!maxDate || cursor <= maxDate)) gaps.push({ start: cursor, end: maxDate });
  const fit = (gap: Gap, start: string): DateSuggestion | null => {
    if (gap.end && start > gap.end) return null;
    const end = addDays(start, durationDays - 1);
    if (!validDay(end) || (gap.end && end > gap.end)) return null;
    return { status: "available", start, end, reason: start < anchor ? "earlier-gap" : start > anchor ? "next-gap" : outsideParent ? "parent-start" : "selected-day" };
  };
  // Prefer the selected day or a later gap. Only then consider earlier space.
  for (const gap of gaps) {
    const result = fit(gap, gap.start > anchor ? gap.start : anchor);
    if (result) return result;
  }
  for (const gap of gaps) {
    if (gap.start >= anchor) break;
    const result = fit(gap, gap.start);
    if (result) return result;
  }
  const bounded = gaps.filter((gap): gap is { start: string; end: string } => !!gap.end);
  const length = (gap: { start: string; end: string }) => Math.round((parseDay(gap.end).getTime() - parseDay(gap.start).getTime()) / 86400000);
  const longestGap = bounded.sort((a, b) => length(b) - length(a))[0];
  return { status: "no-room", start: null, end: null, longestGap };
}

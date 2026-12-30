import { CARD_TYPES, type CardType } from "../types";
import { validDay } from "./dates";

export interface Placement {
  id: string;
  cardId: string;
  level: CardType;
  start: string;
  end: string;
  parentId: string | null;
  completed?: boolean;
  allowedOverlaps?: { id: string; start: string; end: string }[];
}

export const STORAGE_KEY = "run-companion-deck.plan.v1";
export interface BlockSchedule {
  cardId: string;
  start: string;
  end: string;
  unit: "weeks" | "days";
  duration: number | null;
  customEnd: boolean;
}
export const LEVEL_NAMES: Record<CardType, string> = {
  macro: "Macro phase", mezzo: "Mezzo block", micro: "Micro week", session: "Session",
};

export function covers(entry: Placement, day: string): boolean {
  return entry.start <= day && day <= entry.end;
}

export type PlanStatus = "history" | "in-progress" | "future";
export type PlanStatusFilter = "all" | PlanStatus;
export type PlanLevelFilters = Record<CardType, PlanStatusFilter>;
export const FULL_PLAN_FILTERS: PlanLevelFilters = { macro: "all", mezzo: "all", micro: "all", session: "all" };

// A finished session does not finish its ongoing parent block.
export function placementStatus(entry: Placement, today: string): PlanStatus {
  if (entry.end < today || (entry.level === "session" && entry.completed)) return "history";
  return entry.start > today ? "future" : "in-progress";
}

// Each level filters its own placements; excluded parents hide their descendants too.
export function filterPlanPlacements(entries: Placement[], filters: PlanLevelFilters, today: string): Placement[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  return entries.filter((entry) => {
    const seen = new Set<string>();
    let ancestor: Placement | undefined = entry;
    while (ancestor && !seen.has(ancestor.id)) {
      const filter = filters[ancestor.level];
      if (filter !== "all" && placementStatus(ancestor, today) !== filter) return false;
      seen.add(ancestor.id);
      ancestor = ancestor.parentId ? byId.get(ancestor.parentId) : undefined;
    }
    return true;
  });
}

export function descendantIds(entries: Placement[], id: string): Set<string> {
  const ids = new Set([id]);
  // Depth is small, but use a closure so removals also work with reordered saved data.
  let previousSize = 0;
  while (previousSize !== ids.size) {
    previousSize = ids.size;
    entries.forEach((entry) => { if (entry.parentId && ids.has(entry.parentId)) ids.add(entry.id); });
  }
  return ids;
}

// Completion belongs to one scheduled session and can be corrected on past days.
export function updateSessionCompletion(entries: Placement[], id: string, completed: boolean, today: string): Placement[] {
  const entry = entries.find((item) => item.id === id);
  if (!entry || entry.level !== "session") throw new Error("This planned session is no longer available.");
  if (!validDay(today) || entry.start > today) throw new Error("Sessions can be checked off on their planned day or later.");
  if (typeof completed !== "boolean") throw new Error("Choose a valid completion state.");
  return entries.map((item) => item.id === id ? { ...item, completed } : item);
}

export interface PlanConflict {
  kind: "overlap" | "duplicate" | "outside-parent" | "outside-child" | "same-day";
  blocking: boolean;
  related: Placement;
  start: string;
  end: string;
}

// The date editor and save guard share these rules. Parent/child overlap is expected.
export function placementConflicts(entry: Placement, entries: Placement[]): PlanConflict[] {
  if (!validDay(entry.start) || !validDay(entry.end) || entry.start > entry.end) return [];
  const conflicts: PlanConflict[] = [];
  const parent = entries.find((item) => item.id === entry.parentId);
  if (parent && (entry.start < parent.start || entry.end > parent.end)) {
    conflicts.push({ kind: "outside-parent", blocking: true, related: parent, start: parent.start, end: parent.end });
  }
  const children = descendantIds(entries, entry.id);
  for (const related of entries) {
    if (related.id === entry.id) continue;
    if (children.has(related.id) && (related.start < entry.start || related.end > entry.end)) {
      conflicts.push({ kind: "outside-child", blocking: true, related, start: related.start, end: related.end });
    }
    if (related.level !== entry.level || related.start > entry.end || entry.start > related.end) continue;
    const duplicate = related.cardId === entry.cardId && related.parentId === entry.parentId && related.start === entry.start && related.end === entry.end;
    const start = entry.start > related.start ? entry.start : related.start;
    const end = entry.end < related.end ? entry.end : related.end;
    const accepted = entry.allowedOverlaps?.some((item) => item.id === related.id && item.start === start && item.end === end)
      || related.allowedOverlaps?.some((item) => item.id === entry.id && item.start === start && item.end === end);
    conflicts.push({
      kind: duplicate ? "duplicate" : entry.level === "session" ? "same-day" : "overlap",
      blocking: entry.level !== "session" && !accepted, related,
      start: entry.start > related.start ? entry.start : related.start,
      end: entry.end < related.end ? entry.end : related.end,
    });
  }
  return conflicts.sort((a, b) => Number(b.blocking) - Number(a.blocking) || a.start.localeCompare(b.start) || a.related.id.localeCompare(b.related.id));
}

export function placementError(entry: Placement, entries: Placement[]): string {
  if (!validDay(entry.start) || !validDay(entry.end) || entry.start > entry.end) return "Enter valid dates as YYYY-MM-DD, with the end on or after the start.";
  if (entry.level === "session" && entry.start !== entry.end) return "Place a session on a single day.";
  const previousLevel = CARD_TYPES[CARD_TYPES.indexOf(entry.level) - 1];
  const parent = entries.find((item) => item.id === entry.parentId);
  if (previousLevel && (!parent || parent.level !== previousLevel)) return `Add a ${LEVEL_NAMES[previousLevel].toLowerCase()} first.`;
  if (!previousLevel && entry.parentId) return "A macro phase cannot have a parent.";
  const conflict = placementConflicts(entry, entries).find((item) => item.blocking);
  if (conflict?.kind === "outside-parent") return "Keep these dates within the parent period.";
  if (conflict?.kind === "outside-child") return "These dates would leave planned children outside this period. Adjust their dates first.";
  if (conflict) return "Another period at this level already covers those dates. Choose a free range.";
  return "";
}

// Reject unreadable saves without silently overwriting them on mount.
export function decodePlan(raw: string | null): Placement[] {
  if (raw === null) return [];
  const saved: unknown = JSON.parse(raw);
  if (!saved || typeof saved !== "object" || !("version" in saved) || saved.version !== 1 || !("placements" in saved) || !Array.isArray(saved.placements)) throw new Error("Unsupported saved plan.");
  const entries: Placement[] = saved.placements.map((value: unknown) => {
    if (!value || typeof value !== "object") throw new Error("Invalid placement.");
    const item = value as Placement;
    if (typeof item.id !== "string" || !item.id || typeof item.cardId !== "string" || !item.cardId || !CARD_TYPES.includes(item.level) || !validDay(item.start) || !validDay(item.end) || !(item.parentId === null || typeof item.parentId === "string")) throw new Error("Invalid placement.");
    if (item.completed !== undefined && (typeof item.completed !== "boolean" || item.level !== "session")) throw new Error("Invalid session completion.");
    if (item.allowedOverlaps !== undefined && (!Array.isArray(item.allowedOverlaps) || item.allowedOverlaps.some((overlap) => !overlap || typeof overlap.id !== "string" || !validDay(overlap.start) || !validDay(overlap.end) || overlap.start > overlap.end))) throw new Error("Invalid overlap choice.");
    return item;
  });
  if (new Set(entries.map((item) => item.id)).size !== entries.length || entries.some((item) => placementError(item, entries))) throw new Error("Invalid plan structure.");
  return entries;
}

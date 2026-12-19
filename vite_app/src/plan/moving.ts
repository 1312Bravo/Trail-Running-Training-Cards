import { addDays, parseDay, validDay } from "./dates";
import { descendantIds, placementConflicts, type Placement, type PlanConflict } from "./model";

export const isOverlap = (conflict: PlanConflict) => conflict.kind === "overlap" || conflict.kind === "duplicate";

// Approval applies only to the exact intersection reviewed by the user.
export function keepOverlaps(entries: Placement[], ids: Set<string>): Placement[] {
  return entries.map((entry) => {
    if (!ids.has(entry.id)) return entry;
    const approvals = placementConflicts(entry, entries).filter(isOverlap).map((conflict) => ({ id: conflict.related.id, start: conflict.start, end: conflict.end }));
    return { ...entry, allowedOverlaps: [...(entry.allowedOverlaps ?? []).filter((item) => !approvals.some((approval) => approval.id === item.id)), ...approvals] };
  });
}

export function moveBlock(entries: Placement[], id: string, start: string, withChildren: boolean): Placement[] {
  const entry = entries.find((item) => item.id === id);
  if (!entry || !validDay(start)) throw new Error("Choose a valid start date.");
  const offset = Math.round((parseDay(start).getTime() - parseDay(entry.start).getTime()) / 86400000);
  const ids = withChildren ? descendantIds(entries, id) : new Set([id]);
  return entries.map((item) => {
    if (!ids.has(item.id) || !offset) return item;
    const next = { ...item, start: addDays(item.start, offset), end: addDays(item.end, offset) };
    if (!validDay(next.start) || !validDay(next.end)) throw new Error("Choose dates within the supported calendar.");
    return next;
  });
}

export function moveConflicts(entries: Placement[], ids: Set<string>): PlanConflict[] {
  const seen = new Set<string>();
  return entries.filter((entry) => ids.has(entry.id)).flatMap((entry) => placementConflicts(entry, entries)).filter((conflict) => {
    const key = conflict.kind + conflict.related.id + conflict.start + conflict.end;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  }).sort((a, b) => Number(b.blocking) - Number(a.blocking));
}

// Search forward while preserving the branch's internal spacing and duration.
export function nextMoveStart(entries: Placement[], id: string, start: string, withChildren: boolean): string | null {
  const root = entries.find((entry) => entry.id === id);
  if (!root || !validDay(start)) return null;
  const ids = withChildren ? descendantIds(entries, id) : new Set([id]);
  const parent = entries.find((entry) => entry.id === root.parentId);
  let candidate = parent && start < parent.start ? parent.start : start;
  for (let attempt = 0; attempt <= entries.length * entries.length + 1; attempt++) {
    let next: Placement[];
    try { next = moveBlock(entries, id, candidate, withChildren); } catch { return null; }
    const problems = next.filter((entry) => ids.has(entry.id)).flatMap((entry) => placementConflicts(entry, next).filter((conflict) => conflict.blocking).map((conflict) => ({ entry, conflict })));
    if (!problems.length) return candidate;
    if (problems.some(({ conflict }) => !isOverlap(conflict))) return null;
    let advance = 1;
    for (const { entry, conflict } of problems) {
      if (ids.has(conflict.related.id)) return null;
      advance = Math.max(advance, Math.round((parseDay(conflict.related.end).getTime() - parseDay(entry.start).getTime()) / 86400000) + 1);
    }
    candidate = addDays(candidate, advance);
    if (!validDay(candidate)) return null;
  }
  return null;
}

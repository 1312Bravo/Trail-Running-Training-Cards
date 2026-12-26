import { addDays, durationInUnits, validDay } from "./dates";
import { descendantIds, type Placement } from "./model";
export function duplicateBranch(entries: Placement[], id: string, start: string, makeId: () => string): Placement[] {
 const root = entries.find(e => e.id === id);
 if (!root || !validDay(start)) throw new Error("Choose a valid start date.");
 const offset = start >= root.start ? durationInUnits(root.start,start,"days")! - 1 : 1 - durationInUnits(start,root.start,"days")!;
 const branch = entries.filter(e => descendantIds(entries,id).has(e.id));
 const ids = new Map(branch.map(e => [e.id,makeId()]));
 return branch.map(e => {
  const next = {id:ids.get(e.id)!,cardId:e.cardId,level:e.level,parentId:e.id === id ? e.parentId : ids.get(e.parentId!)!,start:addDays(e.start,offset),end:addDays(e.end,offset)};
  if (!validDay(next.start) || !validDay(next.end)) throw new Error("Dates outside the supported calendar.");
  return next;
 });
}
export function coverageDays(parent: Placement, entries: Placement[]): number {
 const ranges = entries.filter(e => e.parentId === parent.id).sort((a,b)=>a.start.localeCompare(b.start));
 let cursor = parent.start, total = 0;
 for(const child of ranges) {
  const start = child.start > cursor ? child.start : cursor;
  const end = child.end < parent.end ? child.end : parent.end;
  total += durationInUnits(start,end,"days") ?? 0;
  if(end >= cursor) cursor = addDays(end,1);
 }
 return total;
}
export function planTotals(entries: Placement[]) {
 const macros = entries.filter(e=>e.level==="macro").sort((a,b)=>a.start.localeCompare(b.start));
 let end="",days=0;
 for(const m of macros){ const start=end && m.start<=end ? addDays(end,1) : m.start; days+=durationInUnits(start,m.end,"days")??0; if(m.end>end) end=m.end; }
 return {macros:macros.length,days,sessions:entries.filter(e=>e.level==="session").length};
}

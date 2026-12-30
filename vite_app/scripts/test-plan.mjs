import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import ts from "typescript";

// Exercise the actual date and placement helpers without needing browser storage.
async function compile(file, dependencies = {}) {
  let code = ts.transpileModule(await readFile(new URL(`../src/${file}.ts`, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [name, url] of Object.entries(dependencies)) code = code.replaceAll(`from "${name}"`, `from "${url}"`);
  return `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
}
const types = await compile("types");
const dates = await compile("plan/dates");
const { formatDuration, durationInUnits, addDays } = await import(dates);
const { placementConflicts, placementError, decodePlan, updateSessionCompletion, placementStatus, filterPlanPlacements, FULL_PLAN_FILTERS } = await import(await compile("plan/model", { "../types": types, "./dates": dates }));
const { calendarBlockRows, calendarPeriodBlocks } = await import(await compile("plan/calendar", { "./model": await compile("plan/model", { "../types": types, "./dates": dates }) }));
const macro = { id: "macro", cardId: "macro-card", level: "macro", parentId: null, start: "2027-01-01", end: "2027-01-31" };
const mezzo = { id: "mezzo", cardId: "mezzo-card", level: "mezzo", parentId: "macro", start: "2027-01-01", end: "2027-01-14" };
const micro = { id: "micro", cardId: "micro-card", level: "micro", parentId: "mezzo", start: "2027-01-01", end: "2027-01-07" };
const session = { id: "session", cardId: "session-card", level: "session", parentId: "micro", start: "2027-01-03", end: "2027-01-03" };
const plan = [macro, mezzo, micro, session];
const save = (placements) => JSON.stringify({ version: 1, placements });

test("An absent plan is empty while an unreadable stored plan is rejected", () => {
  assert.deepEqual(decodePlan(null), []);
  assert.throws(() => decodePlan(""));
});

test("Parent/child overlap is expected at every level", () => {
  for (const entry of plan) {
    assert.deepEqual(placementConflicts(entry, plan), []);
    assert.equal(placementError(entry, plan), "");
  }
  assert.deepEqual(decodePlan(save(plan)), plan);
});

test("Overlaps report the exact inclusive intersection, including a shared boundary day", () => {
  const candidate = { ...mezzo, id: "new", start: "2027-01-12", end: "2027-01-21" };
  const conflicts = placementConflicts(candidate, plan);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].kind, "overlap");
  assert.equal(conflicts[0].related.id, "mezzo");
  assert.deepEqual([conflicts[0].start, conflicts[0].end], ["2027-01-12", "2027-01-14"]);
  assert.equal(formatDuration(conflicts[0].start, conflicts[0].end), "3 days");
  assert.equal(placementConflicts({ ...candidate, start: "2027-01-14" }, plan)[0].start, "2027-01-14");
  assert.ok(placementError(candidate, [...plan, candidate]));
});

test("Adjacent blocks are valid and a saved card does not conflict with itself", () => {
  const adjacent = { ...mezzo, id: "next", start: "2027-01-15", end: "2027-01-31" };
  assert.deepEqual(placementConflicts(adjacent, plan), []);
  assert.equal(placementError(adjacent, [...plan, adjacent]), "");
  assert.deepEqual(placementConflicts({ ...mezzo, end: "2027-01-13" }, plan), []);
});

test("Same-level overlaps under different parents retain the existing blocking rule", () => {
  const related = { ...mezzo, id: "other", parentId: "other-macro" };
  assert.equal(placementConflicts(mezzo, [macro, related])[0].blocking, true);
});

test("Duplicate blocks have one clear blocking explanation", () => {
  const duplicate = { ...mezzo, id: "duplicate" };
  const conflicts = placementConflicts(duplicate, plan);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].kind, "duplicate");
  assert.equal(conflicts[0].blocking, true);
});

test("Several distinct sessions on a day are informational and remain saveable", () => {
  const second = { ...session, id: "second", cardId: "strength-session" };
  const conflicts = placementConflicts(second, plan);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].kind, "same-day");
  assert.equal(conflicts[0].blocking, false);
  assert.equal(placementError(second, [...plan, second]), "");
  assert.equal(decodePlan(save([...plan, second])).length, 5);
});

test("An identical session on the same day is a warning, with no duplicate overlap note", () => {
  const duplicate = { ...session, id: "duplicate" };
  const conflicts = placementConflicts(duplicate, plan);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].kind, "duplicate");
  assert.equal(conflicts[0].blocking, false);
  assert.equal(placementError(duplicate, [...plan, duplicate]), "");
});

test("A child extending beyond its parent identifies that parent's allowed range", () => {
  const candidate = { ...micro, end: "2027-01-15" };
  const conflicts = placementConflicts(candidate, plan);
  assert.deepEqual(conflicts.map(c => [c.kind, c.related.id, c.start, c.end]), [["outside-parent", "mezzo", "2027-01-01", "2027-01-14"]]);
  assert.ok(placementError(candidate, plan));
});

test("Shortening or moving a parent names all affected descendants without changing dates", () => {
  const original = JSON.stringify(plan);
  const shortened = placementConflicts({ ...macro, end: "2027-01-05" }, plan);
  assert.deepEqual(shortened.map(c => [c.kind, c.related.id]).sort(), [["outside-child", "mezzo"], ["outside-child", "micro"]]);
  const moved = placementConflicts({ ...macro, start: "2027-01-08" }, plan);
  assert.deepEqual(new Set(moved.map(c => c.related.id)), new Set(["mezzo", "micro", "session"]));
  assert.ok(shortened.every(c => c.blocking));
  assert.equal(JSON.stringify(plan), original);
});

test("Invalid ranges use date validation before reporting conflicts", () => {
  for (const candidate of [{ ...mezzo, start: "2027-02-30" }, { ...mezzo, end: "2026-12-31" }]) {
    assert.deepEqual(placementConflicts(candidate, plan), []);
    assert.ok(placementError(candidate, plan));
  }
});

test("Hierarchy and storage checks continue to reject invalid structures", () => {
  assert.ok(placementError({ ...micro, parentId: "macro" }, plan));
  assert.ok(placementError({ ...session, end: "2027-01-04" }, plan));
  assert.throws(() => decodePlan(save([...plan, { ...mezzo, id: "duplicate" }])));
});

const { suggestDates, nextChildStart } = await import(await compile("plan/suggestions", { "./dates": dates }));
test("Adding a block starts after the last child of the selected parent", () => {
  assert.equal(nextChildStart(macro, []), macro.start);
  assert.equal(nextChildStart(macro, plan), "2027-01-15");
  const other = { ...mezzo, id: "other", parentId: "another-macro", end: "2027-01-31" };
  assert.equal(nextChildStart(macro, [...plan, other]), "2027-01-15");
  assert.equal(nextChildStart(macro, [{ ...mezzo, end: macro.end }]), macro.end);
});

test("A full parent does not suggest an overlapping block", () => {
  const full = { ...mezzo, end: macro.end };
  const result = suggestDates({ level: "mezzo", preferredDay: nextChildStart(macro, [full]), durationDays: 7, entries: [macro, full], minDate: macro.start, maxDate: macro.end });
  assert.equal(result.status, "no-room");
  assert.equal(result.start, null);
});
const suggest = (overrides = {}) => suggestDates({ level: "mezzo", preferredDay: "2027-01-15", durationDays: 14, entries: plan, minDate: macro.start, maxDate: macro.end, ...overrides });

test("A selected day that fits keeps the full duration", () => {
  assert.deepEqual(suggest(), { status: "available", start: "2027-01-15", end: "2027-01-28", reason: "selected-day" });
});

test("Suggestions fill a gap between siblings, not just space after the last block", () => {
  const first = { ...mezzo, end: "2027-01-07" };
  const last = { ...mezzo, id: "last", start: "2027-01-22", end: "2027-01-31" };
  const result = suggest({ preferredDay: "2027-01-01", entries: [macro, first, last] });
  assert.equal(result.start, "2027-01-08");
  assert.equal(result.end, "2027-01-21");
  assert.equal(result.reason, "next-gap");
});

test("A later fitting gap takes priority over an earlier one", () => {
  const occupied = { ...mezzo, start: "2027-01-08", end: "2027-01-14" };
  const result = suggest({ preferredDay: "2027-01-10", durationDays: 7, entries: [macro, occupied] });
  assert.equal(result.start, "2027-01-15");
  assert.equal(result.reason, "next-gap");
});

test("An earlier gap is suggested explicitly when no later range fits", () => {
  const occupied = { ...mezzo, start: "2027-01-15", end: "2027-01-31" };
  const result = suggest({ preferredDay: "2027-01-25", entries: [macro, occupied] });
  assert.equal(result.start, "2027-01-01");
  assert.equal(result.end, "2027-01-14");
  assert.equal(result.reason, "earlier-gap");
});

test("A fully planned parent has no suggested start, without a conflicting fallback", () => {
  const occupied = { ...mezzo, end: macro.end };
  const result = suggest({ entries: [macro, occupied] });
  assert.equal(result.status, "no-room");
  assert.equal(result.start, null);
  assert.equal(result.end, null);
  assert.equal(result.longestGap, undefined);
});

test("A short gap is explained without reducing the requested duration", () => {
  const first = { ...mezzo, end: "2027-01-07" };
  const last = { ...mezzo, id: "last", start: "2027-01-15", end: "2027-01-31" };
  const entries = [macro, first, last];
  const original = JSON.stringify(entries);
  const result = suggest({ entries });
  assert.equal(result.status, "no-room");
  assert.equal(result.start, null);
  assert.deepEqual(result.longestGap, { start: "2027-01-08", end: "2027-01-14" });
  assert.equal(JSON.stringify(entries), original);
  assert.equal(suggest({ entries, durationDays: 7 }).start, "2027-01-08");
});

test("Dates before or after a parent begin the search inside that parent", () => {
  for (const preferredDay of ["2026-12-01", "2027-02-01"]) {
    const result = suggest({ preferredDay, entries: [macro] });
    assert.equal(result.start, macro.start);
    assert.equal(result.reason, "parent-start");
  }
});

test("Sessions keep the selected day even with other sessions already on it", () => {
  const result = suggest({ level: "session", preferredDay: session.start, durationDays: 1, minDate: micro.start, maxDate: micro.end });
  assert.equal(result.start, session.start);
  assert.equal(result.end, session.end);
});

test("Macro suggestions can continue beyond existing periods without a parent bound", () => {
  const result = suggestDates({ level: "macro", preferredDay: "2027-01-10", durationDays: 84, entries: plan });
  assert.equal(result.start, "2027-02-01");
  assert.equal(formatDuration(result.start, result.end), "12 weeks");
});

test("All same-level blockers count, and an explicitly excluded placement does not", () => {
  const occupied = { ...mezzo, parentId: "another-parent" };
  assert.equal(suggest({ preferredDay: "2027-01-01", entries: [occupied] }).start, "2027-01-15");
  assert.equal(suggest({ preferredDay: "2027-01-01", excludeId: mezzo.id }).start, "2027-01-01");
});

test("Overlapping and adjacent occupied ranges are treated as continuous", () => {
  const entries = [{ ...mezzo, end: "2027-01-10" }, { ...mezzo, id: "overlap", start: "2027-01-08", end: "2027-01-14" }, { ...mezzo, id: "adjacent", start: "2027-01-15", end: "2027-01-21" }];
  assert.equal(suggest({ entries, durationDays: 7 }).start, "2027-01-22");
});

test("Missing or invalid durations do not invent a date range", () => {
  for (const durationDays of [null, 0, -1, 1.5, Infinity]) assert.equal(suggest({ durationDays }).status, "needs-duration");
});

test("Gap arithmetic keeps inclusive days across leap dates", () => {
  const result = suggest({ preferredDay: "2028-02-27", minDate: "2028-02-01", maxDate: "2028-03-10", durationDays: 4, entries: [] });
  assert.equal(result.end, "2028-03-01");
});


test("Old plans without completion flags still load unchanged", () => {
  assert.deepEqual(decodePlan(save(plan)), plan);
  assert.equal(decodePlan(save(plan)).find(e => e.id === session.id).completed, undefined);
});

test("A session can be completed today and corrected on a later day", () => {
  const original = JSON.stringify(plan);
  const checked = updateSessionCompletion(plan, session.id, true, session.start);
  assert.equal(checked.find(e => e.id === session.id).completed, true);
  assert.equal(JSON.stringify(plan), original);
  const unchecked = updateSessionCompletion(checked, session.id, false, "2027-01-05");
  assert.equal(unchecked.find(e => e.id === session.id).completed, false);
});

test("A past session can receive its first completion check", () => {
  const checked = updateSessionCompletion(plan, session.id, true, "2027-01-10");
  assert.equal(checked.find(e => e.id === session.id).completed, true);
});

test("Future sessions cannot be checked or corrected ahead of their date", () => {
  for (const completed of [true, false]) assert.throws(() => updateSessionCompletion(plan, session.id, completed, "2027-01-02"));
});

test("Repeated cards retain independent completion by placement ID", () => {
  const repeat = { ...session, id: "repeat", start: "2027-01-04", end: "2027-01-04" };
  const checked = updateSessionCompletion([...plan, repeat], session.id, true, "2027-01-05");
  assert.equal(checked.find(e => e.id === session.id).completed, true);
  assert.equal(checked.find(e => e.id === repeat.id).completed, undefined);
  assert.deepEqual(checked.filter(e => e.id !== session.id), [...plan, repeat].filter(e => e.id !== session.id));
});

test("Completion checks round-trip through browser-save decoding", () => {
  const checked = updateSessionCompletion(plan, session.id, true, "2027-01-05");
  assert.deepEqual(decodePlan(save(checked)), checked);
  const unchecked = updateSessionCompletion(checked, session.id, false, "2027-01-05");
  assert.deepEqual(decodePlan(save(unchecked)), unchecked);
});

test("Invalid completion metadata and non-session updates are rejected", () => {
  assert.throws(() => decodePlan(save(plan.map(e => e.id === session.id ? { ...e, completed: "yes" } : e))));
  assert.throws(() => decodePlan(save(plan.map(e => e.id === macro.id ? { ...e, completed: true } : e))));
  assert.throws(() => updateSessionCompletion(plan, macro.id, true, "2027-01-05"));
  assert.throws(() => updateSessionCompletion(plan, "missing", true, "2027-01-05"));
});


test("Tree periods use inclusive day bounds and completed sessions move to history", () => {
  assert.equal(placementStatus(micro, "2027-01-01"), "in-progress");
  assert.equal(placementStatus(micro, "2027-01-07"), "in-progress");
  assert.equal(placementStatus(micro, "2027-01-08"), "history");
  assert.equal(placementStatus(micro, "2026-12-31"), "future");
  assert.equal(placementStatus(session, "2027-01-03"), "in-progress");
  assert.equal(placementStatus({ ...session, completed: true }, "2027-01-03"), "history");
});

test("A session filter leaves the visible parent levels and their settings intact", () => {
  const past = { ...session, id: "past", start: "2027-01-02", end: "2027-01-02" };
  const completed = { ...session, id: "completed", completed: true };
  const future = { ...session, id: "future", start: "2027-01-04", end: "2027-01-04" };
  const entries = [...plan, past, completed, future];
  const before = structuredClone(entries);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, session: "history" }, "2027-01-03"), [macro, mezzo, micro, past, completed]);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, session: "in-progress" }, "2027-01-03"), plan);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, session: "future" }, "2027-01-03"), [macro, mezzo, micro, future]);
  assert.deepEqual(entries, before);
});

test("A parent level filter prunes excluded branches even when lower levels are Full", () => {
  const futureRoot = { ...macro, id: "future-root", start: "2027-02-01", end: "2027-02-28" };
  const entries = [...plan, futureRoot];
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, macro: "future" }, "2027-01-03"), [futureRoot]);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, mezzo: "history" }, "2027-01-03"), [macro, futureRoot]);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, micro: "future" }, "2027-01-03"), [macro, mezzo, futureRoot]);
});

test("Different filters at different levels retain a partial historical branch", () => {
  const filters = { ...FULL_PLAN_FILTERS, macro: "in-progress", micro: "history", session: "history" };
  assert.deepEqual(filterPlanPlacements(plan, filters, "2027-01-08"), plan);
  assert.equal(placementStatus(micro, "2027-01-08"), "history");
  assert.equal(placementStatus(macro, "2027-01-08"), "in-progress");
  assert.equal(session.completed, undefined);
});

test("Empty child matches retain parents, while empty macro matches return an empty tree", () => {
  assert.deepEqual(filterPlanPlacements(plan, { ...FULL_PLAN_FILTERS, session: "history" }, "2027-01-03"), [macro, mezzo, micro]);
  assert.deepEqual(filterPlanPlacements(plan, { ...FULL_PLAN_FILTERS, macro: "history" }, "2027-01-03"), []);
  assert.deepEqual(filterPlanPlacements([], FULL_PLAN_FILTERS, "2027-01-03"), []);
});

test("Full restores all placements and level filtering works with reordered saves", () => {
  const entries = [session, micro, macro, mezzo];
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, micro: "history" }, "2027-01-08"), entries);
  assert.deepEqual(filterPlanPlacements(entries, { ...FULL_PLAN_FILTERS, mezzo: "future" }, "2027-01-08"), [macro]);
  assert.deepEqual(filterPlanPlacements(entries, FULL_PLAN_FILTERS, "2027-01-03"), entries);
});

test("Durations count inclusive dates and round partial weeks upward", () => {
  assert.equal(durationInUnits("2027-01-01", "2027-01-01", "weeks"), 1);
  assert.equal(durationInUnits("2027-01-01", "2027-01-07", "weeks"), 1);
  assert.equal(durationInUnits("2027-01-01", "2027-01-08", "weeks"), 2);
  assert.equal(durationInUnits("2027-01-01", "2027-02-20", "weeks"), 8);
  assert.equal(durationInUnits("2027-01-01", "2027-02-20", "days"), 51);
  assert.equal(addDays("2027-01-01", 9 * 7 - 1), "2027-03-04");
});
test("Duration rounding respects leap years, daylight saving, and invalid ranges", () => {
  assert.equal(durationInUnits("2028-02-28", "2028-03-06", "weeks"), 2);
  assert.equal(durationInUnits("2027-03-26", "2027-04-01", "weeks"), 1);
  assert.equal(durationInUnits("2027-10-29", "2027-11-04", "weeks"), 1);
  assert.equal(durationInUnits("2027-01-08", "2027-01-01", "weeks"), null);
  assert.equal(durationInUnits("", "2027-01-01", "days"), null);
});

test("Calendar context follows parent relationships and excludes session rows", () => {
  assert.deepEqual(calendarBlockRows([session, micro, mezzo, macro], ["macro", "mezzo", "micro", "session"]).map(({entry,depth}) => [entry.id,depth]), [["macro",0],["mezzo",1],["micro",2]]);
});
test("Hiding a calendar context level retains its descendants with compact indentation", () => {
  assert.deepEqual(calendarBlockRows(plan, ["macro", "micro"]).map(({entry,depth}) => [entry.id,depth]), [["macro",0],["micro",1]]);
  assert.deepEqual(calendarBlockRows(plan, ["session"]), []);
  assert.deepEqual(calendarBlockRows([macro,mezzo,micro], ["micro"]).map(({entry,depth}) => [entry.id,depth]), [["micro",0]]);
});
test("Separate calendar branches keep their own parents and work without sessions", () => {
  const otherMacro = {...macro,id:"other-macro",start:"2027-01-02"};
  const otherMezzo = {...mezzo,id:"other-mezzo",parentId:otherMacro.id};
  assert.deepEqual(calendarBlockRows([otherMezzo,micro,otherMacro,mezzo,macro], ["macro","mezzo","micro"]).map(({entry,depth})=>[entry.id,depth]), [["macro",0],["mezzo",1],["micro",2],["other-macro",0],["other-mezzo",1]]);
});

test("Calendar period summary includes crossing boundaries and excludes outside blocks and sessions", () => {
  const crossing = {...macro, id:"crossing", start:"2026-12-01", end:"2027-01-01"};
  const future = {...mezzo, id:"future", start:"2027-02-01", end:"2027-02-28"};
  assert.deepEqual(calendarPeriodBlocks([future,session,crossing,mezzo],"2027-01-01","2027-01-31").map(entry=>entry.id),["crossing","mezzo"]);
  assert.deepEqual(calendarPeriodBlocks([future],"2027-01-01","2027-12-31"),[future]);
});
test("Calendar period summary keeps repeated cards with independent date ranges", () => {
  const repeat = {...micro,id:"repeat",start:"2027-01-08",end:"2027-01-14"};
  assert.deepEqual(calendarPeriodBlocks([repeat,micro],"2027-01-01","2027-01-31").map(entry=>entry.id),["micro","repeat"]);
});

const modelUrl = await compile("plan/model", { "../types": types, "./dates": dates });
const { moveBlock, nextMoveStart, keepOverlaps, moveConflicts } = await import(await compile("plan/moving", { "./model": modelUrl, "./dates": dates }));

test("Moving a whole branch preserves durations, spacing, IDs and completion", () => {
  const original = [...plan.slice(0, 3), { ...session, completed: true }];
  const moved = moveBlock(original, macro.id, "2027-02-01", true);
  assert.equal(moved[0].end, "2027-03-03");
  assert.equal(moved[1].start, "2027-02-01");
  assert.equal(moved[2].end, "2027-02-07");
  assert.equal(moved[3].start, "2027-02-03");
  assert.equal(moved[3].completed, true);
  assert.equal(original[0].start, "2027-01-01");
  assert.deepEqual(decodePlan(save(moved)), moved);
});

test("Moving only a parent leaves child dates unchanged and checks containment", () => {
  const moved = moveBlock(plan, mezzo.id, "2027-01-10", false);
  assert.equal(moved[2], micro);
  assert.ok(placementError(moved[1], moved));
  assert.ok(moveConflicts(moved, new Set([mezzo.id])).some((item) => item.kind === "outside-child"));
});

test("Moving children cannot bypass the unchanged parent's boundaries", () => {
  const moved = moveBlock(plan, mezzo.id, "2027-01-25", true);
  assert.ok(placementError(moved[1], moved));
  const accepted = keepOverlaps(moved, new Set([mezzo.id, micro.id, session.id]));
  assert.ok(placementError(accepted[1], accepted));
});

test("A forward move suggestion avoids sibling conflicts and retains duration", () => {
  const sibling = { ...mezzo, id: "later", start: "2027-01-15", end: "2027-01-20" };
  const available = nextMoveStart([...plan, sibling], mezzo.id, "2027-01-10", true);
  assert.equal(available, null); // Fourteen days cannot fit after the sibling inside January.
  const extended = [{ ...macro, end: "2027-02-15" }, ...plan.slice(1), sibling];
  assert.equal(nextMoveStart(extended, mezzo.id, "2027-01-10", true), "2027-01-21");
});

test("Intentional overlap choices save and reload in both directions", () => {
  const overlapping = { ...mezzo, id: "overlap", start: "2027-01-10", end: "2027-01-20" };
  const reviewed = keepOverlaps([...plan, overlapping], new Set([overlapping.id]));
  assert.equal(placementError(reviewed.at(-1), reviewed), "");
  assert.equal(placementError(reviewed[1], reviewed), "");
  assert.deepEqual(decodePlan(save(reviewed)), reviewed);
  const changed = reviewed.map((entry) => entry.id === overlapping.id ? { ...entry, start: "2027-01-09" } : entry);
  assert.ok(placementError(changed.at(-1), changed));
});

test("Approving an overlap does not approve an unrelated third block", () => {
  const overlapping = { ...mezzo, id: "overlap", start: "2027-01-10", end: "2027-01-20" };
  const reviewed = keepOverlaps([...plan, overlapping], new Set([overlapping.id]));
  const third = { ...mezzo, id: "third", start: "2027-01-18", end: "2027-01-25" };
  assert.ok(placementError(third, [...reviewed, third]));
});

test("Movement uses calendar days across daylight saving and leap days", () => {
  const original = [{ ...macro, start: "2028-02-28", end: "2028-03-01" }];
  assert.equal(moveBlock(original, macro.id, "2028-03-25", true)[0].end, "2028-03-27");
  assert.throws(() => moveBlock(plan, macro.id, "9999-12-31", true));
  assert.equal(nextMoveStart(plan, macro.id, "9999-12-31", true), null);
});

test("Invalid saved overlap metadata is rejected", () => {
  assert.throws(() => decodePlan(save([{ ...macro, allowedOverlaps: [{ id: "x", start: "bad", end: "2027-01-01" }] }])));
});

const { blockGaps, gapDays } = await import(await compile("plan/gaps", { "./dates": dates }));
const { readPreference, savePreference, validTreeSize, validTreeView, validCalendarView, validLevels, validLevelFilters } = await import(await compile("plan/preferences", { "../types": types }));

test("Block gaps merge overlapping child coverage and include both edges", () => {
  const children = [
    { ...mezzo, start: "2027-01-03", end: "2027-01-10" },
    { ...mezzo, id: "second", start: "2027-01-08", end: "2027-01-14" },
    { ...mezzo, id: "third", start: "2027-01-18", end: "2027-01-25" }
  ];
  const gaps = blockGaps(macro, children);
  assert.deepEqual(gaps, [{ start:"2027-01-01",end:"2027-01-02" }, { start:"2027-01-15",end:"2027-01-17" }, { start:"2027-01-26",end:"2027-01-31" }]);
  assert.equal(gapDays(gaps), 11);
});

test("Gap notes ignore grandchildren and do not call session-free days unplanned", () => {
  assert.deepEqual(blockGaps(macro, [micro, session]), []);
  assert.deepEqual(blockGaps(micro, [session]), []);
  assert.deepEqual(blockGaps(macro, [{ ...mezzo, start: macro.start, end: macro.end }]), []);
});

test("Gap dates remain inclusive over leap days and adjacent child blocks", () => {
  const parent = { ...macro, start: "2028-02-28", end: "2028-03-03" };
  assert.deepEqual(blockGaps(parent, [{ ...mezzo, start:"2028-02-28",end:"2028-02-28" }, { ...mezzo,id:"next",start:"2028-03-01",end:"2028-03-03" }]), [{start:"2028-02-29",end:"2028-02-29"}]);
});

test("View preferences validate saved values and tolerate unavailable storage", () => {
  const previous = globalThis.localStorage;
  const saved = new Map();
  try {
    globalThis.localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key,value) => saved.set(key,value) };
    savePreference("size", 120);
    assert.equal(readPreference("size",100,validTreeSize),120);
    savePreference("size",125);
    assert.equal(readPreference("size",100,validTreeSize),100);
    savePreference("view","full");
    assert.equal(readPreference("view","overview",validTreeView),"full");
    assert.equal(validCalendarView("year"),true);
    assert.equal(validLevels([]),true);
    assert.equal(validLevels(["macro","unknown"]),false);
    assert.equal(validLevels(["macro","macro"]),false);
    assert.equal(validLevelFilters(FULL_PLAN_FILTERS),true);
    assert.equal(validLevelFilters({macro:"all"}),false);
    globalThis.localStorage = { getItem: () => { throw new Error("Unavailable"); }, setItem: () => { throw new Error("Unavailable"); } };
    assert.equal(readPreference("view","overview",validTreeView),"overview");
    assert.doesNotThrow(() => savePreference("size",100));
  } finally { if (previous === undefined) delete globalThis.localStorage; else globalThis.localStorage = previous; }
});

const { duplicateBranch, coverageDays, planTotals } = await import(await compile("plan/planActions", { "./dates": dates, "./model": await compile("plan/model", { "../types": types, "./dates": dates }) }));
test("Duplicating a week remaps children and clears completion", () => {
 let id=0;
 const copies=duplicateBranch(plan, micro.id, "2027-01-08", ()=>"copy-"+id++);
 assert.equal(copies.length,2);
 assert.equal(copies[0].start,"2027-01-08");
 assert.equal(copies[0].parentId,mezzo.id);
 assert.equal(copies[1].parentId,copies[0].id);
 assert.equal(copies[1].start,"2027-01-10");
 assert.equal(copies[1].completed,undefined);
 const earlier=duplicateBranch(plan,micro.id,"2026-12-25",()=>"earlier-"+id++);
 assert.equal(earlier[1].start,"2026-12-27");
});
test("Coverage and totals count overlapping dates once", () => {
 assert.equal(coverageDays(macro,[mezzo,{...mezzo,id:"other",start:"2027-01-10",end:"2027-01-20"}]),20);
 assert.deepEqual(planTotals([macro,...plan.slice(1),{...macro,id:"overlap",start:"2027-01-20",end:"2027-02-07"}]),{macros:2,days:38,sessions:1});
});
test("New sessions suggest a free day while edits can retain a busy day", () => {
 const args={level:"session",preferredDay:session.start,durationDays:1,entries:plan,minDate:micro.start,maxDate:micro.end};
 assert.equal(suggestDates({...args,preferFreeSessionDay:true}).start,"2027-01-04");
 assert.equal(suggestDates(args).start,session.start);
});

const { DRAFT_KEY, draftError, draftPlacements, decodeDraft, recommendedDays, writeDraftIfCurrent } = await import(await compile("plan/draft", { "../types":types, "./dates":dates, "./model":await compile("plan/model", {"../types":types,"./dates":dates}) }));
  test("An absent draft is empty while an unreadable stored draft is rejected", () => {
   assert.deepEqual(decodeDraft(null), []);
   assert.throws(() => decodeDraft(""));
  });
const weekDraft=[{id:"week",cardId:"micro-card",level:"micro",parentId:null,offset:0,days:7},{id:"run",cardId:"session-card",level:"session",parentId:"week",offset:2,days:1}];
test("Reusable drafts can start at any block level",()=>{
 for(const level of ["macro","mezzo","micro"]) assert.equal(draftError([{...weekDraft[0],level}]),"");
 assert.equal(draftError(weekDraft),"");
 assert.ok(draftError([{...weekDraft[0],level:"session"}]));
});
test("Draft durations reject overflow and broken hierarchy",()=>{
 assert.ok(draftError([weekDraft[0],{...weekDraft[1],offset:7}]));
 assert.ok(draftError([weekDraft[0],{...weekDraft[1],parentId:"missing"}]));
 assert.ok(draftError([weekDraft[0],{...weekDraft[1],days:2}]));
 assert.ok(draftError([{...weekDraft[0],days:Infinity}]));
});
test("Scheduled copies preserve relative days and remap hierarchy",()=>{
 const copies=draftPlacements(weekDraft,"2027-01-08",mezzo.id,id=>"new-"+id);
 assert.equal(copies[0].parentId,mezzo.id);
 assert.equal(copies[0].end,"2027-01-14");
 assert.equal(copies[1].parentId,"new-week");
 assert.equal(copies[1].start,"2027-01-10");
 assert.equal(placementError(copies[0],[macro,mezzo,...copies]),"");
 assert.equal(weekDraft[1].offset,2);
});
test("Draft storage preserves partial plans and rejects extra roots",()=>{
 assert.deepEqual(decodeDraft(JSON.stringify({version:1,blocks:weekDraft})),weekDraft);
 assert.throws(()=>decodeDraft(JSON.stringify({version:1,blocks:[...weekDraft,{...weekDraft[0],id:"second"}]})));
});
test("Stale draft saves and removals preserve the latest draft", () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const original = writeDraftIfCurrent(storage, null, weekDraft);
  const updated = [{ ...weekDraft[0], days: 10 }, weekDraft[1]];
  const latest = writeDraftIfCurrent(storage, original, updated);

  assert.equal(writeDraftIfCurrent(storage, original, weekDraft.slice(0, 1)), null);
  assert.equal(writeDraftIfCurrent(storage, original, []), null);
  assert.equal(writeDraftIfCurrent(storage, null, weekDraft), null);
  assert.equal(storage.getItem(DRAFT_KEY), latest);
  assert.deepEqual(decodeDraft(latest), updated);

  const recovered = writeDraftIfCurrent(storage, latest, weekDraft);
  assert.deepEqual(decodeDraft(recovered), weekDraft);
  assert.equal(storage.getItem(DRAFT_KEY), recovered);
});
test("Recommended durations use the card range and unit",()=>{
 assert.equal(recommendedDays({card_type:"macro",recommended_duration_weeks:"8-16"}),84);
 assert.equal(recommendedDays({card_type:"micro",recommended_duration_days:"7"}),7);
});
test("Placement requires parents and rejects overlapping scheduled copies",()=>{
 const copies=draftPlacements(weekDraft,"2027-01-08",null);
 assert.ok(placementError(copies[0],copies));
 const overlap=draftPlacements(weekDraft,"2027-01-01",mezzo.id,id=>"new-"+id);
 assert.ok(placementError(overlap[0],[...plan,...overlap]));
});

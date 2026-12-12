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
const { formatDuration } = await import(dates);
const { placementConflicts, placementError, decodePlan } = await import(await compile("plan/model", { "../types": types, "./dates": dates }));
const macro = { id: "macro", cardId: "macro-card", level: "macro", parentId: null, start: "2027-01-01", end: "2027-01-31" };
const mezzo = { id: "mezzo", cardId: "mezzo-card", level: "mezzo", parentId: "macro", start: "2027-01-01", end: "2027-01-14" };
const micro = { id: "micro", cardId: "micro-card", level: "micro", parentId: "mezzo", start: "2027-01-01", end: "2027-01-07" };
const session = { id: "session", cardId: "session-card", level: "session", parentId: "micro", start: "2027-01-03", end: "2027-01-03" };
const plan = [macro, mezzo, micro, session];
const save = (placements) => JSON.stringify({ version: 1, placements });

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

const { suggestDates } = await import(await compile("plan/suggestions", { "./dates": dates }));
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

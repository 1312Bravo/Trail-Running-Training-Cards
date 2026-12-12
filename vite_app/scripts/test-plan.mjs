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

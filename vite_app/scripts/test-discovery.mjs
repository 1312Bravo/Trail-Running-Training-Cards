import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { test } from "node:test";

// Compile these dependency-free TypeScript helpers in memory using the installed compiler.
const modules = new Map();
async function compile(name) {
  if (modules.has(name)) return modules.get(name);
  let code = ts.transpileModule(await readFile(new URL(`../src/${name}.ts`, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const dependency of ["types", "discovery", "data", "previewFocus"]) {
    if (code.includes(`from "./${dependency}"`)) code = code.replaceAll(`from "./${dependency}"`, `from "${await compile(dependency)}"`);
  }
  const url = `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`;
  modules.set(name, url);
  return url;
}
const { searchSessions, cardMatchesSearch, matchesAllTerms, matchesPhilosophies, getChildCards, replacePathwayCard } = await import(await compile("data"));
const { sessionPreviewFacts, sessionPreviewFields, cardPreviewFields } = await import(await compile("presentation"));
const dataPath = new URL("../public/data/library.json", import.meta.url);
const data = JSON.parse(await readFile(dataPath, "utf8"));
const byId = new Map(data.cards.map((card) => [card.id, card]));
const sessions = (profile, query = "") => data.cards.filter((card) => card.card_type === "session" &&
  matchesPhilosophies(data, card, [profile]) && cardMatchesSearch(data, card, query, [profile]));

test("Browse finds mainstream base workouts and excludes unrelated quality", () => {
  const ids = sessions("mainstream_endurance", "  BASE  ").map((card) => card.id);
  for (const id of ["session_009", "session_012", "session_078"]) assert.ok(ids.includes(id), id);
  for (const id of ["session_022", "session_024", "session_026", "session_064"]) assert.ok(!ids.includes(id), id);
});

test("Every philosophy includes its explicit shared sessions", () => {
  for (const [profile, entries] of Object.entries(data.card_library_index.levels.session)) {
    assert.deepEqual(sessions(profile).map((card) => card.id).sort(), entries.map((entry) => entry.card_id).sort(), profile);
    assert.ok(sessions(profile, "base").some((card) => card.id === "session_078"), `${profile} benchmark`);
  }
  assert.ok(!sessions("mainstream_endurance").some((card) => card.id === "session_064"));
});

test("Search includes workout options, family labels, and separate AND terms", () => {
  assert.ok(cardMatchesSearch(data, byId.get("session_015"), "elliptical"));
  assert.ok(cardMatchesSearch(data, byId.get("session_028"), "treadmill"));
  assert.ok(matchesAllTerms(data, byId.get("session_009"), ["base", "easy"], ["mainstream_endurance"]));
  assert.ok(!matchesAllTerms(data, byId.get("session_009"), ["base", "elliptical"], ["mainstream_endurance"]));
});

test("A shared card does not inherit another philosophy's phase context", () => {
  const fixture = structuredClone(data);
  const phase = fixture.cards.find((card) => card.id === "macro_024");
  phase.title = "Unique Evoke Foundation";
  phase.tags = ["evoke_only_marker"];
  const shared = fixture.cards.find((card) => card.id === "session_009");
  assert.ok(cardMatchesSearch(fixture, shared, "evoke only marker", ["evoke_endurance"]));
  assert.ok(!cardMatchesSearch(fixture, shared, "evoke only marker", ["mainstream_endurance"]));
  assert.ok(!cardMatchesSearch(fixture, shared, "evoke only marker", ["cts"]));
});

test("Parent-specific filtering and non-hierarchy references preserve their meaning", () => {
  assert.ok(matchesPhilosophies(data, byId.get("session_009"), ["evoke_endurance"], "micro_124"));
  assert.ok(!matchesPhilosophies(data, byId.get("session_009"), ["evoke_endurance"], "micro_065"));
  const fixture = structuredClone(data);
  fixture.cards.find((card) => card.id === "macro_002").references.push({ card_id: "session_024", relationship: "support" });
  assert.ok(!cardMatchesSearch(fixture, fixture.cards.find((card) => card.id === "session_024"), "base", ["mainstream_endurance"]));
});

test("Every week reaches sessions and every session is reachable", () => {
  const reached = new Set();
  for (const week of data.cards.filter((card) => card.card_type === "micro")) {
    const children = getChildCards(data, data.cards, week, "session");
    assert.ok(children.length, week.id);
    children.forEach((card) => reached.add(card.id));
  }
  for (const card of data.cards.filter((card) => card.card_type === "session")) assert.ok(reached.has(card.id), card.id);
});

test("New pipeline stages and explicit shared weeks appear under the intended parents", () => {
  for (const [parent, type, child] of [
    ["macro_039", "mezzo", "mezzo_079"],
    ["mezzo_079", "micro", "micro_178"],
    ["mezzo_079", "micro", "micro_179"],
    ["mezzo_047", "micro", "micro_180"],
    ["mezzo_080", "micro", "micro_181"],
    ["mezzo_080", "micro", "micro_182"],
    ["micro_130", "session", "session_079"],
  ]) {
    assert.ok(getChildCards(data, data.cards, byId.get(parent), type).some((card) => card.id === child), `${parent} -> ${child}`);
  }
  for (const profile of Object.keys(data.card_library_index.levels.macro)) {
    assert.ok(matchesPhilosophies(data, byId.get("mezzo_080"), [profile]), `${profile} heat block`);
  }
});

test("Recovery menus exclude reviewed development sessions", () => {
  for (const [week, excluded] of [["micro_025", "session_030"], ["micro_075", "session_050"],
    ["micro_111", "session_058"], ["micro_135", "session_064"], ["micro_136", "session_064"], ["micro_147", "session_069"]]) {
    assert.ok(!getChildCards(data, data.cards, byId.get(week), "session").some((card) => card.id === excluded), `${week} excludes ${excluded}`);
  }
});

console.log(`Discovery checks use ${fileURLToPath(dataPath)} (${data.cards.length} cards).`);

test("Replacing a pathway card keeps a valid chain and clears disconnected descendants", () => {
  const empty = { macro: null, mezzo: null, micro: null, session: null };
  const macro = data.cards.find((card) => card.card_type === "macro" && getChildCards(data, data.cards, card, "mezzo").some((mezzo) => getChildCards(data, data.cards, mezzo, "micro").some((micro) => getChildCards(data, data.cards, micro, "session").length)));
  const mezzo = getChildCards(data, data.cards, macro, "mezzo").find((card) => getChildCards(data, data.cards, card, "micro").some((micro) => getChildCards(data, data.cards, micro, "session").length));
  const micro = getChildCards(data, data.cards, mezzo, "micro").find((card) => getChildCards(data, data.cards, card, "session").length);
  const session = getChildCards(data, data.cards, micro, "session")[0];
  const value = { macro: macro.id, mezzo: mezzo.id, micro: micro.id, session: session.id };
  assert.deepEqual(replacePathwayCard(data, value, macro), value);
  const unrelated = data.cards.find((card) => card.card_type === "mezzo" && !getChildCards(data, data.cards, card, "micro").some((item) => item.id === micro.id));
  assert.deepEqual(replacePathwayCard(data, value, unrelated), { ...value, mezzo: unrelated.id, micro: null, session: null });
  assert.deepEqual(value, { macro: macro.id, mezzo: mezzo.id, micro: micro.id, session: session.id });
  assert.deepEqual(replacePathwayCard(data, empty, macro), { ...empty, macro: macro.id });
});

test("Changing a session preserves all parent steps", () => {
  const session = data.cards.find((card) => card.card_type === "session");
  const value = { macro: "macro", mezzo: "mezzo", micro: "micro", session: null };
  assert.deepEqual(replacePathwayCard(data, value, session), { ...value, session: session.id });
});

test("Session search excludes incidental easy warmups in hard workouts", () => {
  const cards = data.cards.filter(card => card.card_type === "session");
  const results = searchSessions(data, cards, "easy");
  assert.ok(results.some(card => card.title === "Easy Aerobic Run"));
  assert.ok(!results.some(card => ["Controlled Threshold Session", "Short Threshold Touch", "Aerobic Power Fartlek"].includes(card.title)));
  assert.equal(searchSessions(data, cards, "easy aerobic")[0].title, "Easy Aerobic Run");
  assert.equal(searchSessions(data, cards, "aerobic easy")[0].title, "Easy Aerobic Run");
  assert.equal(searchSessions(data, cards, "  EASY-AEROBIC  ")[0].title, "Easy Aerobic Run");
  assert.equal(searchSessions(data, cards, "notarealworkout").length, 0);
  assert.equal(searchSessions(data, cards, "").length, cards.length);
  assert.ok(searchSessions(data, cards, "threshold").some(card => card.title === "Controlled Threshold Session"));
  assert.ok(searchSessions(data, cards, "base", ["mainstream_endurance"]).some(card => card.id === "session_009"));
});

test("Session preview effort describes main sets without interval recoveries", () => {
  for (const [title, expected] of [
    ["Aerobic Power Intervals", "RPE 8–9"],
    ["Aerobic Power Fartlek", "RPE 8"],
    ["Aerobic Power Touch", "RPE 8"],
    ["Neuromuscular Strides", "RPE 5–7"],
    ["Easy Aerobic Run", "RPE 2–4"],
    ["Recovery Run", "RPE 1–3"],
  ]) {
    const card = data.cards.find(c => c.title === title);
    assert.ok(card, title);
    assert.ok(sessionPreviewFacts(card).includes(expected), title);
  }
  assert.ok(!sessionPreviewFacts(data.cards.find(c => c.title === "Rest Day")).some(f => f.startsWith("RPE")));
});
test("Session preview excludes warmup and cooldown and combines main option ranges", () => {
  const part = (title, rpe) => ({ title, rpe });
  const card = { card_type: "session", workout_blocks: [
    { block_type: "warmup", options: [{ parts: [part("Warm up", "1-3")] }] },
    { block_type: "main", options: [
      { parts: [part("Warm-up", "1-3"), part("Repetition", "6-7"), part("Easy Recovery", "1-2"), part("Cooldown", "1-2")] },
      { parts: [part("Repetition", "7-8"), part("Easy Float", "2-3")] },
    ] },
    { block_type: "cooldown", options: [{ parts: [part("Easy running", "1-3")] }] },
  ] };
  assert.deepEqual(sessionPreviewFacts(card), ["RPE 6–8"]);
});

test("Main-set previews preserve each option and round only total minutes", () => {
  const fields = sessionPreviewFields(data.cards.find(c => c.title === "Aerobic Power Intervals"));
  assert.equal(fields.find(f => f.label === "Duration").value, "40–75 min");
  assert.deepEqual(fields.find(f => f.label === "Main sets").lines, [
    "6 × 2 min · RPE 8–9", "5 × 3 min · RPE 8–9", "4 × 4 min · RPE 8–9"
  ]);
  const fartlek = sessionPreviewFields(data.cards.find(c => c.title === "Aerobic Power Fartlek"));
  assert.deepEqual(fartlek.find(f => f.label === "Main sets").lines, [
    "10 × 1 min · RPE 8", "8 × 90 sec · RPE 8"
  ]);
});

test("Block previews show duration and concise training aims", () => {
  for (const [title, duration, focus] of [
    ["Base Development", "8–16 weeks", "Build aerobic durability"],
    ["Aerobic Volume Block", "2–6 weeks", "Build sustainable aerobic volume"],
    ["Aerobic Volume Baseline Week", "7 days", "Establish an aerobic baseline"],
  ]) {
    const card = data.cards.find(c => c.title === title);
    const fields = cardPreviewFields(card, data);
    assert.equal(fields.find(f => f.label === "Duration").value, duration, title);
    assert.equal(fields.find(f => f.label === "Focus").value, focus, title);
    assert.equal(fields.find(f => f.label === "Suitable for").value, "All", title);
  }
  const session = data.cards.find(c => c.title === "Easy Aerobic Run");
  assert.deepEqual(cardPreviewFields(session, data), sessionPreviewFields(session));
});

const { PREVIEW_FOCUS } = await import(await compile("previewFocus"));
test("Written preview aims belong to existing block cards", () => {
  for (const [id, aim] of Object.entries(PREVIEW_FOCUS)) {
    assert.ok(byId.has(id), id);
    assert.notEqual(byId.get(id).card_type, "session", id);
    assert.ok(aim.trim().length > 0, id);
  }
});

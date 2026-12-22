import { asText, cardMatchesSearch, displayLabel, matchesPhilosophies, searchCardsByIdentity, sortCards } from "./data";
import { cardHasAncestor } from "./discovery";
import { CARD_TYPES, type CardType, type TrainingCard, type WebLibraryData } from "./types";

export interface CardFilterState {
  search: string;
  searchIn: "identity" | "guidance";
  phases: string[];
  blocks: string[];
  sessionTypes: string[];
  activities: string[];
  durations: string[];
}
export const EMPTY_CARD_FILTERS: CardFilterState = {
  search: "", searchIn: "identity", phases: [], blocks: [], sessionTypes: [], activities: [], durations: [],
};
export type CardFacet = "focus" | "phases" | "blocks" | "sessionTypes" | "activities" | "durations" | "profiles";
export interface FilterOption { value: string; label: string; count: number }
interface DurationRange { low: number; high: number; writtenHigh: number; unit: "min" | "days" | "weeks" }

export function sessionTypeName(card: TrainingCard): string {
  const family = card.session_family;
  return typeof family === "string" ? family : family && typeof family === "object" && "title" in family ? asText(family.title) : "";
}

export function cardActivities(card: TrainingCard): string[] {
  if (!Array.isArray(card.workout_blocks)) return [];
  return [...new Set(card.workout_blocks.flatMap(block => block?.block_type === "main" && Array.isArray(block.options)
    ? block.options.map((option: { title?: unknown }) => asText(option?.title).trim()).filter(Boolean) : []))] as string[];
}

// Use the card's written overall duration, including warm-up and cooldown.
// A trailing + leaves the upper end open. Unrecognized prose stays unclassified.
function durationRange(card: TrainingCard): DurationRange | null {
  const unit = card.card_type === "session" ? "min" : card.card_type === "micro" ? "days" : "weeks";
  const raw = asText(card[unit === "min" ? "typical_duration" : unit === "days" ? "recommended_duration_days" : "recommended_duration_weeks"]);
  if (/^no structured exercise$/i.test(raw.trim())) return { low: 0, high: 0, writtenHigh: 0, unit };
  const match = raw.match(/^\s*(\d+(?:\.\d+)?)(?:\s*[-–—]\s*(\d+(?:\.\d+)?))?\s*(\+)?\s*(minutes?|min|hours?|hrs?|days?|weeks?)?\s*$/i);
  if (!match) return null;
  const scale = unit === "min" && /^(hours?|hrs?)$/i.test(match[4] ?? "") ? 60 : 1;
  const low = Number(match[1]) * scale;
  const writtenHigh = Number(match[2] ?? match[1]) * scale;
  const high = match[3] ? Infinity : writtenHigh;
  return writtenHigh >= low ? { low, high, writtenHigh, unit } : null;
}

export function durationLabel(value: string): string {
  const [unit, amount] = value.split(":");
  if (unit === "min" && Number(amount) === 0) return "Rest / no exercise";
  return `${amount} ${Number(amount) === 1 && unit !== "min" ? unit.slice(0, -1) : unit}`;
}

function matchesDuration(card: TrainingCard, values: string[]): boolean {
  if (!values.length) return true;
  const range = durationRange(card);
  return Boolean(range && values.some(value => {
    const [unit, amount] = value.split(":");
    const number = Number(amount);
    return unit === range.unit && Number.isFinite(number) && number >= range.low && number <= range.high;
  }));
}

function matchesFacets(data: WebLibraryData, card: TrainingCard, filters: CardFilterState, profiles: string[], tags: string[], parentId?: string, omit?: CardFacet): boolean {
  return (omit === "profiles" || matchesPhilosophies(data, card, profiles, parentId)) &&
    (omit === "focus" || !tags.length || tags.some(tag => card.tags?.includes(tag))) &&
    (omit === "phases" || !filters.phases.length || filters.phases.some(id => cardHasAncestor(data, card, id, profiles))) &&
    (omit === "blocks" || !filters.blocks.length || filters.blocks.some(id => cardHasAncestor(data, card, id, profiles))) &&
    (omit === "sessionTypes" || !filters.sessionTypes.length || filters.sessionTypes.includes(sessionTypeName(card))) &&
    (omit === "activities" || !filters.activities.length || cardActivities(card).some(activity => filters.activities.includes(activity))) &&
    (omit === "durations" || matchesDuration(card, filters.durations));
}

export function searchCardCandidates(data: WebLibraryData, cards: TrainingCard[], filters: CardFilterState, profiles: string[]): TrainingCard[] {
  const ordered = sortCards(data, cards);
  if (filters.searchIn === "identity") return searchCardsByIdentity(data, ordered, filters.search, profiles);
  const terms = filters.search.trim().split(/\s+/).filter(Boolean);
  return ordered.filter(card => terms.every(term => cardMatchesSearch(data, card, term, profiles)));
}

export function filterCards(data: WebLibraryData, candidates: TrainingCard[], filters: CardFilterState, profiles: string[], tags: string[], parentId?: string): TrainingCard[] {
  return searchCardCandidates(data, candidates, filters, profiles)
    .filter(card => matchesFacets(data, card, filters, profiles, tags, parentId));
}

export function hasCardFilters(filters: CardFilterState, profiles: string[], tags: string[]): boolean {
  return Boolean(filters.search.trim() || profiles.length || tags.length || filters.phases.length || filters.blocks.length ||
    filters.sessionTypes.length || filters.activities.length || filters.durations.length);
}

export function facetsForType(type: CardType): CardFacet[] {
  if (type === "session") return ["focus", "sessionTypes", "phases", "durations", "activities", "profiles"];
  if (type === "micro") return ["focus", "phases", "blocks", "durations", "profiles"];
  return ["focus", "phases", "durations", "profiles"];
}

// Counts apply every other filter, so adding another choice within a menu can
// broaden that group. Options come from the available cards, never a seed list.
export function cardFilterOptions(data: WebLibraryData, candidates: TrainingCard[], filters: CardFilterState, profiles: string[], tags: string[], parentId?: string): Record<CardFacet, FilterOption[]> {
  const searched = searchCardCandidates(data, candidates, filters, profiles);
  const makeOptions = (facet: CardFacet, labels: Map<string, string>, matches: (card: TrainingCard, value: string) => boolean) => {
    const others = searched.filter(card => matchesFacets(data, card, filters, profiles, tags, parentId, facet));
    return [...labels].map(([value, label]) => ({ value, label, count: others.filter(card => matches(card, value)).length }));
  };
  const related = (type: CardType) => new Map(data.cards.filter(card => card.card_type === type &&
    candidates.some(candidate => cardHasAncestor(data, candidate, card.id, []))).map(card => [card.id, card.title]));
  const focus = new Map(candidates.flatMap(card => card.tags ?? []).filter(tag =>
    !CARD_TYPES.includes(tag as CardType) && tag !== "week" && !(tag in data.philosophies)).map(tag => [tag, displayLabel(tag)]));
  const durations = new Map<string, string>();
  const ranges = candidates.map(durationRange).filter((range): range is DurationRange => Boolean(range));
  for (const range of ranges) {
    const step = range.unit === "min" ? 15 : 1;
    const end = Number.isFinite(range.high) ? range.high : Math.max(range.writtenHigh, ...ranges.filter(item => item.unit === range.unit).map(item => item.writtenHigh));
    // Include a short range's endpoint if no standard time falls inside it.
    if (Math.ceil(range.low / step) * step > end) durations.set(`${range.unit}:${range.low}`, durationLabel(`${range.unit}:${range.low}`));
    for (let amount = Math.ceil(range.low / step) * step; amount <= end; amount += step) {
      const value = `${range.unit}:${amount}`;
      durations.set(value, durationLabel(value));
    }
  }
  for (const value of filters.durations) durations.set(value, durationLabel(value));
  const result = {
    focus: makeOptions("focus", focus, (card, tag) => card.tags?.includes(tag)),
    phases: makeOptions("phases", related("macro"), (card, id) => cardHasAncestor(data, card, id, profiles)),
    blocks: makeOptions("blocks", related("mezzo"), (card, id) => cardHasAncestor(data, card, id, profiles)),
    sessionTypes: makeOptions("sessionTypes", new Map(candidates.map(card => sessionTypeName(card)).filter(Boolean).map(name => [name, name])), (card, name) => sessionTypeName(card) === name),
    activities: makeOptions("activities", new Map(candidates.flatMap(cardActivities).map(name => [name, name])), (card, name) => cardActivities(card).includes(name)),
    durations: makeOptions("durations", durations, (card, value) => matchesDuration(card, [value])),
    profiles: Object.entries(data.philosophies).map(([id, profile]) => ({ value: id, label: profile.name,
      count: searchCardCandidates(data, candidates, filters, [id]).filter(card => matchesFacets(data, card, filters, [id], tags, parentId)).length })),
  };
  for (const facet of Object.keys(result) as CardFacet[]) {
    result[facet].sort((a, b) => facet === "durations" ? Number(a.value.split(":")[1]) - Number(b.value.split(":")[1]) : a.label.localeCompare(b.label));
  }
  return result;
}

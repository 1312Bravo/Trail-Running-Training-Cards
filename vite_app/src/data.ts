import {
  CARD_TYPES,
  DETAIL_SECTION_ORDER,
  type CardType,
  type TrainingCard,
  type WebLibraryData,
} from "./types";
import { cardSearchContext, normalizeSearch } from "./discovery";

export async function loadLibrary(): Promise<WebLibraryData> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/library.json`);
  if (!response.ok) {
    throw new Error(
      "The public card bundle is missing. Run pnpm prepare:data from vite_app after downloading the validated Drive library.",
    );
  }
  return response.json() as Promise<WebLibraryData>;
}

export function asText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

export function asList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => asText(item)).filter(Boolean);
}

function searchableText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(searchableText).join(" ");
  if (value && typeof value === "object") return Object.values(value).map(searchableText).join(" ");
  return "";
}

export function displayText(value: unknown): string {
  return asText(value).replaceAll("_", " ");
}

const LABEL_OVERRIDES: Record<string, string> = {
  cts: "CTS",
  rpe: "RPE",
  utmb: "UTMB",
  vo2max: "VO2max",
};

export function displayLabel(value: unknown): string {
  return displayText(value)
    .replaceAll("-", " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => LABEL_OVERRIDES[word.toLowerCase()] ?? word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export function philosophyName(data: WebLibraryData, id: string): string {
  return data.philosophies[id]?.name ?? displayLabel(id);
}

export function orderedProfiles(data: WebLibraryData, ids: string[]): string[] {
  const order = Object.keys(data.philosophies);
  return [...ids].sort((left, right) => order.indexOf(left) - order.indexOf(right));
}

export function cardTypeLabel(data: WebLibraryData, type: CardType): string {
  return data.display_config.card_type_labels[type] ?? displayLabel(type);
}

export function cardsOfType(cards: TrainingCard[], type: CardType): TrainingCard[] {
  return cards.filter((card) => card.card_type === type);
}

export function sortCards(data: WebLibraryData, cards: TrainingCard[]): TrainingCard[] {
  const profileOrder = Object.keys(data.philosophies);
  return [...cards].sort((left, right) => {
    const typeOrder = CARD_TYPES.indexOf(left.card_type) - CARD_TYPES.indexOf(right.card_type);
    if (typeOrder) return typeOrder;
    const leftProfile = orderedProfiles(data, left.philosophy_profile_ids ?? [])[0] ?? "";
    const rightProfile = orderedProfiles(data, right.philosophy_profile_ids ?? [])[0] ?? "";
    const profileDelta = profileOrder.indexOf(leftProfile) - profileOrder.indexOf(rightProfile);
    if (profileDelta) return profileDelta;
    return left.title.localeCompare(right.title) || left.id.localeCompare(right.id);
  });
}

export function cardMatchesSearch(data: WebLibraryData, card: TrainingCard, query: string, profiles: string[] = []): boolean {
  if (!query.trim()) return true;
  const profileIds = card.philosophy_profile_ids ?? [];
  const tags = card.tags ?? [];
  const haystack = [
    card.title,
    card.slug,
    card.card_type,
    card.summary,
    card.purpose,
    profileIds.join(" "),
    profileIds.map((id) => philosophyName(data, id)).join(" "),
    profileIds.map((id) => id.replaceAll("_", " ").replaceAll("-", " ")).join(" "),
    tags.join(" "),
    tags.map((tag) => tag.replaceAll("_", " ")).join(" "),
    asList(card.suitable_levels).join(" "),
    asText(card.additional_information),
    asList(card.goal_race_context).join(" "),
    asList(card.training_profile).join(" "),
    searchableText(card.workout_blocks),
    searchableText(card.session_family),
    searchableText(Object.fromEntries(Object.entries(card).filter(([field]) => !["references", "id"].includes(field)))),
    cardSearchContext(data, card, profiles),
  ]
    .join(" ")
    .toLowerCase();
  const text = normalizeSearch(haystack);
  const term = normalizeSearch(query);
  const phaseTerm = data.cards.some((item) => item.card_type === "macro" &&
    [item.title, ...item.tags].some((label) => normalizeSearch(label) === term));
  // Phase names must match whole words: "base" must not match "effort-based".
  return phaseTerm
    ? new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(text)
    : text.includes(term);
}

export function matchesAllTerms(data: WebLibraryData, card: TrainingCard, terms: string[], profiles: string[] = []): boolean {
  return terms.every((term) => cardMatchesSearch(data, card, term, profiles));
}

export function getChildCards(
  data: WebLibraryData,
  cards: TrainingCard[],
  parent: TrainingCard,
  childType: CardType,
): TrainingCard[] {
  const childIds = new Set<string>();
  for (const reference of parent.references ?? []) {
    if (reference.relationship === "child") childIds.add(reference.card_id);
  }
  for (const card of cards) {
    for (const reference of card.references ?? []) {
      if (reference.relationship === "parent" && reference.card_id === parent.id) {
        childIds.add(card.id);
      }
    }
  }

  const reuseConfig =
    childType === "mezzo"
      ? data.macro_mezzo_reuse
      : childType === "micro"
        ? data.mezzo_micro_reuse
        : data.micro_session_reuse;
  const childField =
    childType === "mezzo"
      ? "reused_mezzo_card_id"
      : childType === "micro"
        ? "reused_micro_card_id"
        : "reused_session_card_id";
  const parentField =
    childType === "mezzo" ? "macro_card_id" : childType === "micro" ? "mezzo_card_id" : "micro_card_id";
  for (const entry of reuseConfig.entries) {
    if (entry[parentField] === parent.id && typeof entry[childField] === "string") {
      childIds.add(entry[childField] as string);
    }
  }
  return sortCards(data, cards.filter((card) => card.card_type === childType && childIds.has(card.id)));
}

export function reusedCardIds(
  data: WebLibraryData,
  parentId: string | undefined,
  profileIds: string[],
  childType: CardType,
): Set<string> {
  if (!profileIds.length) return new Set();
  const reuseConfig =
    childType === "mezzo"
      ? data.macro_mezzo_reuse
      : childType === "micro"
        ? data.mezzo_micro_reuse
        : data.micro_session_reuse;
  const parentField =
    childType === "mezzo" ? "macro_card_id" : childType === "micro" ? "mezzo_card_id" : "micro_card_id";
  const childField =
    childType === "mezzo"
      ? "reused_mezzo_card_id"
      : childType === "micro"
        ? "reused_micro_card_id"
        : "reused_session_card_id";
  return new Set(
    reuseConfig.entries
      .filter(
        (entry) => (!parentId || entry[parentField] === parentId) && profileIds.includes(String(entry.philosophy_profile_id)),
      )
      .map((entry) => entry[childField])
      .filter((id): id is string => typeof id === "string"),
  );
}

export function matchesPhilosophies(
  data: WebLibraryData,
  card: TrainingCard,
  profileIds: string[],
  parentId?: string,
): boolean {
  if (!profileIds.length) return true;
  const childType = CARD_TYPES[Math.min(CARD_TYPES.indexOf(card.card_type), 3)] as CardType;
  const reused = reusedCardIds(data, parentId, profileIds, childType);
  return reused.has(card.id) || profileIds.some((id) =>
    card.philosophy_profile_ids?.includes(id) ||
    (!parentId && data.card_library_index.levels[card.card_type]?.[id]?.some((entry) => entry.card_id === card.id)),
  );
}

export function orderedDetailFields(card: TrainingCard): string[] {
  const fields = new Set([...DETAIL_SECTION_ORDER, ...Object.keys(card)]);
  const ordered = [...fields].filter(
    (field) => !["id", "slug", "title", "card_type"].includes(field) && field in card,
  );
  if (card.card_type === "session") {
    const promoted = ["session_family", "workout_blocks"].filter((field) => ordered.includes(field));
    const remaining = ordered.filter((field) => !promoted.includes(field));
    const purposeIndex = remaining.indexOf("purpose");
    remaining.splice(purposeIndex < 0 ? 0 : purposeIndex + 1, 0, ...promoted);
    return remaining;
  }
  return ordered;
}

export function formatFieldValue(field: string, value: unknown): string {
  const text = asText(value);
  if (field === "recommended_duration_weeks" && text && !/week/i.test(text)) return `${text} weeks`;
  if (field === "recommended_duration_days" && text && !/day/i.test(text)) return `${text} days`;
  return text;
}

// Replacing a pathway step retains only the continuous chain linked below it.
export function replacePathwayCard(data: WebLibraryData, value: Record<CardType, string | null>, card: TrainingCard): Record<CardType, string | null> {
  const next = { ...value, [card.card_type]: card.id };
  let parent: TrainingCard | undefined = card;
  for (const level of CARD_TYPES.slice(CARD_TYPES.indexOf(card.card_type) + 1)) {
    const child: TrainingCard | undefined = parent
      ? getChildCards(data, data.cards, parent, level).find((candidate) => candidate.id === value[level])
      : undefined;
    next[level] = child?.id ?? null;
    parent = child;
  }
  return next;
}

// Workout discovery searches identity fields, never incidental instructions.
export function searchCardsByIdentity(data: WebLibraryData, cards: TrainingCard[], query: string, profiles: string[] = []): TrainingCard[] {
  const clean = (text: string) => normalizeSearch(text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const term = clean(query);
  if (!term) return cards;
  const words = term.split(" ");
  const phaseTerms = new Set(data.cards.filter(card => card.card_type === "macro").flatMap(card =>
    [card.title, ...card.tags].map(clean)));
  const contains = (text: string, word: string) => text.split(" ").some(token => token === word);
  const familyTitle = (card: TrainingCard) => {
    const family = card.session_family;
    return typeof family === "string" ? family : family && typeof family === "object" && "title" in family ? asText(family.title) : "";
  };
  const ranked = cards.map(card => {
    const title = clean(card.title);
    const family = clean(familyTitle(card));
    const identity = clean([card.title, familyTitle(card), ...(card.tags ?? [])].join(" "));
    const context = clean(cardSearchContext(data, card, profiles));
    const contextMatch = words.every(word => contains(identity, word) ||
      ((phaseTerms.has(term) || phaseTerms.has(word)) && contains(context, word)));
    const matches = words.every(word => contains(identity, word));
    const score = title === term ? 0 : title.startsWith(term) ? 1 : title.includes(term) ? 2 :
      words.every(word => contains(title, word)) ? 3 : family === term ? 4 : matches ? 5 : 6;
    return { card, score, matches: matches || contextMatch };
  });
  return ranked.filter(item => item.matches).sort((a, b) => a.score - b.score).map(item => item.card);
}

export const searchSessions = searchCardsByIdentity;

import { CARD_TYPES, type TrainingCard } from "../types";
import { addDays, parseDay } from "./dates";
import { placementError, type Placement } from "./model";
export const DRAFT_KEY = "run-companion-deck.builder.v1";
export const DRAFT_DAY = "2000-01-01";
export interface DraftBlock {
    id: string;
    cardId: string;
    level: Placement["level"];
    parentId: string | null;
    offset: number;
    days: number;
}
export function recommendedDays(card: TrainingCard): number {
    const raw = card[card.card_type === "micro" ? "recommended_duration_days" : "recommended_duration_weeks"];
    const nums = String(Array.isArray(raw) ? raw.join(" ") : raw ?? "").match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const count = nums.length > 1 ? Math.round((nums[0] + nums[1]) / 2) : nums[0];
    return card.card_type === "session" ? 1 : Math.max(1, (count || (card.card_type === "micro" ? 7 : 4)) * (card.card_type === "micro" ? 1 : 7));
}
export function draftPlacements(blocks: DraftBlock[], start = DRAFT_DAY, parentId: string | null = null, makeId?: (id: string) => string): Placement[] {
    const ids = new Map(blocks.map(b => [b.id, makeId ? makeId(b.id) : b.id]));
    return blocks.map(b => ({ id: ids.get(b.id)!, cardId: b.cardId, level: b.level, parentId: b.parentId ? ids.get(b.parentId)! : parentId, start: addDays(start, b.offset), end: addDays(start, b.offset + b.days - 1) }));
}
export function draftError(blocks: DraftBlock[]): string {
    if (!blocks.length)
        return "";
    if (new Set(blocks.map(b => b.id)).size !== blocks.length || blocks.filter(b => !b.parentId).length !== 1)
        return "Build a single root block.";
    for (const b of blocks) {
        if (!b.id || !b.cardId || !CARD_TYPES.includes(b.level) || !Number.isSafeInteger(b.days) || b.days < 1 || b.days > 3650 || !Number.isSafeInteger(b.offset) || b.offset < 0 || b.offset > 3650)
            return "Choose valid durations and positions.";
        const parent = blocks.find(p => p.id === b.parentId);
        if (!b.parentId) {
            if (b.offset !== 0 || b.level === "session")
                return "Start with a Macro, Mezzo or Micro.";
        }
        else if (!parent || CARD_TYPES.indexOf(b.level) !== CARD_TYPES.indexOf(parent.level) + 1 || b.offset < parent.offset || b.offset + b.days > parent.offset + parent.days)
            return "Keep child blocks within their parent duration.";
        if (b.level === "session" && b.days !== 1)
            return "A session takes one day.";
    }
    return "";
}
export function decodeDraft(raw: string | null): DraftBlock[] {
    if (raw === null)
        return [];
    const saved = JSON.parse(raw);
    if (saved?.version !== 1 || !Array.isArray(saved.blocks))
        throw Error("Unsupported saved draft.");
    const error = draftError(saved.blocks);
    if (error)
        throw Error(error);
    return saved.blocks;
}

export function writeDraftIfCurrent(storage: Pick<Storage, "getItem" | "setItem">, expected: string | null, blocks: DraftBlock[]): string | null {
    if (storage.getItem(DRAFT_KEY) !== expected)
        return null;
    const raw = JSON.stringify({ version: 1, blocks });
    storage.setItem(DRAFT_KEY, raw);
    return raw;
}

export function relativeDay(day: string): number { return Math.round((parseDay(day).getTime() - parseDay(DRAFT_DAY).getTime()) / 86400000) + 1; }
export function placementErrors(entries: Placement[]): string { return entries.map(e => placementError(e, entries)).find(Boolean) ?? ""; }

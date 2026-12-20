import { CARD_TYPES, type CardType } from "../types";
import type { PlanLevelFilters } from "./model";

export const PREFERENCE_PREFIX = "run-companion-deck.plan-view.";
export function readPreference<T>(name: string, fallback: T, valid: (value: unknown) => value is T): T {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(PREFERENCE_PREFIX + name) ?? "null");
    return valid(value) ? value : fallback;
  } catch { return fallback; }
}
export function savePreference(name: string, value: unknown) {
  try { localStorage.setItem(PREFERENCE_PREFIX + name, JSON.stringify(value)); }
  catch { /* View preferences are optional. A failed write must not block planning. */ }
}
export const validTreeView = (value: unknown): value is "overview" | "branch" | "full" => value === "overview" || value === "branch" || value === "full";
export const validTreeSize = (value: unknown): value is number => typeof value === "number" && value >= 60 && value <= 140 && value % 10 === 0;
export const validCalendarView = (value: unknown): value is "month" | "year" => value === "month" || value === "year";
export const validLevels = (value: unknown): value is CardType[] => Array.isArray(value) && value.every((level) => CARD_TYPES.includes(level)) && new Set(value).size === value.length;
export const validLevelFilters = (value: unknown): value is PlanLevelFilters => !!value && typeof value === "object" && CARD_TYPES.every((level) => ["all", "history", "in-progress", "future"].includes((value as PlanLevelFilters)[level]));

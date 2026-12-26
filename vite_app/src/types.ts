export type JsonRecord = Record<string, unknown>;

export interface TrainingCard extends JsonRecord {
  id: string;
  slug: string;
  title: string;
  card_type: CardType;
  summary: string;
  purpose: string;
  tags: string[];
  philosophy_profile_ids: string[];
  suitable_levels: string[];
  references: CardReference[];
}

export type CardType = "macro" | "mezzo" | "micro" | "session";

export interface CardReference {
  card_id: string;
  relationship: string;
  tags?: string[];
}

export interface PhilosophyProfile {
  name: string;
  summary: string;
  detail: string;
  sources: string;
}

export interface LibraryEntry extends JsonRecord {
  card_id: string;
  level?: string;
  title: string;
  description: string;
  source: "direct" | "reused";
  source_profile?: string;
}

export interface WebLibraryData {
  manifest: JsonRecord & { schema_version: string; library_version: string };
  display_config: JsonRecord & {
    field_labels: Record<string, string>;
    card_type_labels: Record<CardType, string>;
    preview_fields: string[];
  };
  macro_mezzo_reuse: { entries: JsonRecord[] };
  mezzo_micro_reuse: { entries: JsonRecord[] };
  micro_session_reuse: { entries: JsonRecord[] };
  card_library_index: {
    levels: Record<string, Record<string, LibraryEntry[]>>;
  };
  cards: TrainingCard[];
  philosophies: Record<string, PhilosophyProfile>;
}

export const APP_TITLE = "Run Companion Deck";
export const APP_MODES = [
  "Explore cards",
  "Find a session",
  "Plan",
  "Coaching philosophies",
] as const;
export type AppMode = (typeof APP_MODES)[number];

export const CARD_TYPES: CardType[] = ["macro", "mezzo", "micro", "session"];
export const PAGE_SIZE = 8;
export const LIBRARY_PAGE_SIZE = 10;

export const DETAIL_SECTION_ORDER = [
  "summary",
  "purpose",
  "suitable_levels",
  "recommended_duration_weeks",
  "recommended_duration_days",
  "typical_duration",
  "timing_guidance",
  "placement_guidance",
  "goal_race_context",
  "training_profile",
  "session_family",
  "week_structure",
  "key_sessions",
  "load_pattern",
  "workout_blocks",
  "expected_adaptations",
  "recovery_requirements",
  "watchouts",
  "progression_rules",
  "regression_rules",
  "philosophy_profile_ids",
  "tags",
  "additional_information",
  "references",
];

export const MODE_INFO: Record<AppMode, { intro: string; bullets: string[] }> = {
  "Explore cards": {
    intro: "Explore the training cards as previews or grouped by coaching philosophy.",
    bullets: [
      "Browse cards shows the familiar card previews.",
      "By philosophy uses the compact library groups and rows.",
      "Choose a card type, then combine focus, phase, duration and philosophy filters.",
      "Search and filter selections stay selected when you switch browsing views.",
      "Open a card name to read its full coaching details.",
    ],
  },
  "Plan": {
    intro: "Schedule your training or build a reusable block.",
    bullets: [
      "Scheduled plan contains your dated tree, calendar and session checkmarks.",
      "Build a block uses durations and relative days, then lets you choose dates when scheduling.",
      "Your plan saves in this browser on this device.",
    ],
  },
  "Find a session": {
    intro: "Find a session in the card library using search, tags, and coaching philosophies.",
    bullets: [
      "Results update as you type.",
      "Combine focus, session type, training phase, duration and philosophy filters.",
      "Select several choices within a filter, or remove selections beneath the controls.",
      "Open a card to read its full guidance.",
      "Your scheduled sessions and checkmarks are in Plan.",
    ],
  },
  "Coaching philosophies": {
    intro: "A reference view for understanding the coaching philosophies used to organize and interpret the cards.",
    bullets: [
      "Read short summaries of each coaching philosophy.",
      "Use Show cards to browse cards connected to a philosophy.",
      "Open full notes or reviewed sources when you want deeper context.",
    ],
  },
};

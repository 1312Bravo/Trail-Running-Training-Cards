import { PREVIEW_FOCUS } from "./previewFocus";
import { asList, asText, displayLabel, formatFieldValue, orderedProfiles, philosophyName } from "./data";
import type { TrainingCard, WebLibraryData } from "./types";

export function fieldLabel(data: WebLibraryData, field: string): string {
  return data.display_config.field_labels[field] ?? field.split("_").map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");
}

export function formatDetailValue(field: string, value: unknown, data: WebLibraryData): string | string[] {
  if (field === "philosophy_profile_ids") {
    return orderedProfiles(data, asList(value)).map((id) => philosophyName(data, id));
  }
  if (Array.isArray(value)) {
    return value.map((item) => field === "suitable_levels" ? displayLabel(item) : asText(item));
  }
  return formatFieldValue(field, value);
}

// Main-set effort excludes the recovery parts written inside repeated workout options.
export function sessionPreviewFields(card: TrainingCard): { label: string; value: string; lines?: string[] }[] {
  if (card.card_type !== "session") return [];
  const family = card.session_family as { title?: unknown } | string | undefined;
  const rpes = new Set<string>();
  const sets: string[] = [];
  const short = (value: string) => value.replace(/minutes?/gi, "min").replace(/seconds?/gi, "sec").replace(/(\d)-(\d)/g, "$1–$2");
  const blocks = Array.isArray(card.workout_blocks) ? card.workout_blocks : [];
  for (const block of blocks) {
    if (block.block_type !== "main" || !Array.isArray(block.options)) continue;
    for (const option of block.options) {
      if (!Array.isArray(option.parts)) continue;
      // Recovery is sometimes a separate part inside a main block.
      // Keep standalone recovery sessions, where gentle movement is the main work.
      const supportPart = (title: unknown) => /\b(recover(?:y|ies)|reset|float|walk down|jog down|easy movement)\b/i.test(asText(title));
      const workParts = option.parts.filter((part: { title?: unknown }) =>
        !/\b(warm[ -]?up|cool[ -]?down)\b/i.test(asText(part.title)));
      const activeParts = workParts.filter((part: { title?: unknown }) => !supportPart(part.title));
      const mainParts = activeParts.length ? activeParts : workParts;
      const prescriptions: string[] = [];
      for (const part of mainParts) {
        const rpe = asText(part.rpe).trim().replace(/^RPE\s*/i, "");
        if (rpe) rpes.add(rpe);
        const duration = asText(part.duration).trim();
        if (duration) prescriptions.push(short(duration) + (rpe ? " · RPE " + short(rpe) : ""));
      }
      if (prescriptions.length) {
        const rounds = asText(option.repeat).match(/^(\d+(?:[-–]\d+)?)\s+rounds?$/i)?.[1];
        // Keep each option intact so its repetitions, duration and effort stay paired.
        const work = prescriptions.join(" + ");
        sets.push(rounds ? short(rounds) + " × " + (prescriptions.length > 1 ? "(" + work + ")" : work) : work);
      }
    }
  }
  const numericRanges = [...rpes].map(value => value.match(/^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?$/));
  const values = numericRanges.flatMap(match => match ? [Number(match[1]), Number(match[2] ?? match[1])] : []);
  const low = Math.min(...values), high = Math.max(...values);
  const effort = rpes.size && numericRanges.every(Boolean)
    ? "RPE " + (low === high ? low : low + "–" + high)
    : rpes.size ? "RPE " + [...rpes].join(" / ") : "";
  const duration = asText(card.typical_duration);
  const roundedDuration = /minutes?/i.test(duration)
    ? short(duration.replace(/\d+/g, value => String(Math.max(5, Math.round(Number(value) / 5) * 5))))
    : duration;
  return [
    { label: "Duration", value: roundedDuration },
    { label: "Main sets", value: effort.replace(/(\d)-(\d)/g, "$1–$2"), lines: [...new Set(sets)] },
    { label: "Session type", value: typeof family === "string" ? family : asText(family?.title) },
  ].filter(field => field.value);
}

export function sessionPreviewFacts(card: TrainingCard): string[] {
  return sessionPreviewFields(card).map(field => field.value);
}

export function cardPreviewFields(card: TrainingCard, data: WebLibraryData): { label: string; value: string; lines?: string[] }[] {
  if (card.card_type === "session") return sessionPreviewFields(card);
  // Tags provide written keywords without inventing a shorter coaching prescription.
  const excluded = new Set(["macro", "mezzo", "micro", "session", "week", ...Object.keys(data.philosophies)]);
  const keywords = (card.tags ?? []).filter(tag => !excluded.has(tag));
  const focus = PREVIEW_FOCUS[card.id] ?? keywords.slice(-2).map(displayLabel).join(" · ");
  const durationField = card.card_type === "micro" ? "recommended_duration_days" : "recommended_duration_weeks";
  const fields = [
    { label: "Duration", value: formatFieldValue(durationField, card[durationField]).replace(/(\d)-(\d)/g, "$1–$2") },
    { label: "Focus", value: focus },
  ];
  if (data.display_config.preview_fields.includes("suitable_levels")) {
    fields.push({ label: "Suitable for", value: asList(card.suitable_levels).map(displayLabel).join(", ") });
  }
  return fields.filter(field => field.value);
}

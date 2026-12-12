import { asList, asText, displayLabel, formatFieldValue, orderedProfiles, philosophyName } from "./data";
import type { WebLibraryData } from "./types";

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

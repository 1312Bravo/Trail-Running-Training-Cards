import { displayText, philosophyName } from "../data";
import { useDismissableDetails } from "../hooks/useDismissableDetails";
import type { WebLibraryData } from "../types";

export function ProfileFilter({
  data,
  value,
  onChange,
}: {
  data: WebLibraryData;
  value: string[];
  onChange: (ids: string[]) => void;
}) {
  const label = value.length
    ? value.map((id) => philosophyName(data, id)).join(", ")
    : "All coaching philosophies";
  const pickerRef = useDismissableDetails();
  return (
    <details className="profile-picker" ref={pickerRef}>
      <summary title="Filter by coaching philosophy, including its shared cards">{label}</summary>
      <div className="profile-picker-menu">
        {Object.entries(data.philosophies).map(([id, profile]) => (
          <label key={id}>
            <input
              type="checkbox"
              aria-label={profile.name}
              checked={value.includes(id)}
              onChange={(event) => onChange(event.target.checked ? [...value, id] : value.filter((item) => item !== id))}
            />
            <span>{profile.name}</span>
          </label>
        ))}
        {value.length > 0 && <button className="plain-button" type="button" onClick={() => onChange([])}>Clear selection</button>}
      </div>
    </details>
  );
}

export function ActiveFilters({
  tags,
  onRemoveTag,
  terms = [],
  onRemoveTerm,
}: {
  tags: string[];
  onRemoveTag: (tag: string) => void;
  terms?: string[];
  onRemoveTerm?: (term: string) => void;
}) {
  if (!tags.length && !terms.length) return null;
  return (
    <div className="active-filters">
      {tags.map((tag) => <button className="filter-chip" type="button" key={`tag-${tag}`} onClick={() => onRemoveTag(tag)}>{displayText(tag)} ×</button>)}
      {terms.map((term) => <button className="filter-chip" type="button" key={`term-${term}`} onClick={() => onRemoveTerm?.(term)}>{term} ×</button>)}
    </div>
  );
}


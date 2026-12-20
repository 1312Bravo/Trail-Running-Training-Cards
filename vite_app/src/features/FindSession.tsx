import { useState } from "react";
import { useDismissableDetails } from "../hooks/useDismissableDetails";
import { ActiveFilters, PaginatedCards, ProfileFilter } from "../components";
import { ResultsSummary } from "./ResultsSummary";
import type { CardResultsProps } from "./types";

function sessionTypeName(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "title" in value && typeof value.title === "string") return value.title;
  return "";
}

export function FindSession({ data, items, search, onSearchChange, onClearFilters, profiles, onProfilesChange, tags, onRemoveTag, onToggleTag, page, onPage, onOpen }: CardResultsProps & {
  search: string;
  onSearchChange: (value: string) => void;
  onClearFilters: () => void;
}) {
  const [family, setFamily] = useState("");
  const familyPicker = useDismissableDetails();
  const families = [...new Set(data.cards.filter(c => c.card_type === "session").map(c => sessionTypeName(c.session_family)).filter(Boolean))].sort();
  const results = family ? items.filter(c => sessionTypeName(c.session_family) === family) : items;
  return <>
    <section className="mode-toolbar session-toolbar">
      <div className="toolbar-controls">
        <input aria-label="Search session cards" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search by name, type, tag or phase" />
        <details className="profile-picker session-family-picker" ref={familyPicker}>
          <summary>{family || "All session types"}</summary>
          <div className="profile-picker-menu">
            {["", ...families].map(type => <button className="session-type-option" type="button" key={type} aria-pressed={family === type} onClick={() => {
              setFamily(type);
              onPage(0);
              if (familyPicker.current) {
                familyPicker.current.open = false;
                familyPicker.current.querySelector("summary")?.focus({ preventScroll: true });
              }
            }}><span>{type || "All session types"}</span><span className="session-type-check" aria-hidden="true">{family === type ? "✓" : ""}</span></button>)}
          </div>
        </details>
        <ProfileFilter data={data} value={profiles} onChange={onProfilesChange} />
      </div>
      <ActiveFilters tags={tags} onRemoveTag={onRemoveTag} />
      <ResultsSummary total={results.length} noun="sessions" filtered={Boolean(search || profiles.length || tags.length || family)} onClear={() => { setFamily(""); onClearFilters(); }} />
    </section>
    <PaginatedCards cards={results} data={data} page={page} onPage={onPage} onOpen={onOpen} selectedTags={tags} onToggleTag={onToggleTag} emptyMessage="No sessions match. Try a workout name, type or tag, or clear the filters." />
  </>;
}

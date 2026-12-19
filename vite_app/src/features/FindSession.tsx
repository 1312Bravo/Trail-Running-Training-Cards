import { ActiveFilters, PaginatedCards, ProfileFilter } from "../components";
import { ResultsSummary } from "./ResultsSummary";
import type { CardResultsProps } from "./types";

export function FindSession({ data, items, search, onSearchChange, onClearFilters, profiles, onProfilesChange, tags, onRemoveTag, onToggleTag, page, onPage, onOpen }: CardResultsProps & {
  search: string;
  onSearchChange: (value: string) => void;
  onClearFilters: () => void;
}) {
  return <>
    <section className="mode-toolbar">
      <div className="toolbar-controls">
        <input aria-label="Search session cards" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search sessions or training phase" />
        <ProfileFilter data={data} value={profiles} onChange={onProfilesChange} />
      </div>
      <ActiveFilters tags={tags} onRemoveTag={onRemoveTag} />
      <ResultsSummary total={items.length} noun="sessions" filtered={Boolean(search || profiles.length || tags.length)} onClear={onClearFilters} />
    </section>
    <PaginatedCards cards={items} data={data} page={page} onPage={onPage} onOpen={onOpen} selectedTags={tags} onToggleTag={onToggleTag} emptyMessage="No sessions match the current filters." />
  </>;
}

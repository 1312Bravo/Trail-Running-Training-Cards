import { ActiveFilters, PaginatedCards, ProfileFilter, ScopeTabs } from "../components";
import { ResultsSummary } from "./ResultsSummary";
import type { CardResultsProps } from "./types";

export function BrowseCards({ data, items, scope, search, onScopeChange, onSearchChange, onClearFilters, profiles, onProfilesChange, tags, onRemoveTag, onToggleTag, page, onPage, onOpen }: CardResultsProps & {
  onClearFilters: () => void;
  scope: string;
  search: string;
  onScopeChange: (scope: string) => void;
  onSearchChange: (search: string) => void;
}) {
  return <>
    <section className="mode-toolbar browse-toolbar">
      <ScopeTabs data={data} value={scope} onChange={onScopeChange} />
      <div className="toolbar-controls">
        <input aria-label="Search cards" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search cards or training phase" />
        <ProfileFilter data={data} value={profiles} onChange={onProfilesChange} />
      </div>
      <ActiveFilters tags={tags} onRemoveTag={onRemoveTag} />
      <ResultsSummary total={items.length} filtered={Boolean(scope !== "All" || search || profiles.length || tags.length)} onClear={onClearFilters} />
    </section>
    <PaginatedCards profiles={profiles} cards={items} data={data} page={page} onPage={onPage} onOpen={onOpen} selectedTags={tags} onToggleTag={onToggleTag} />
  </>;
}

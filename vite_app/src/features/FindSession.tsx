import { CardSearchFilters, PaginatedCards } from "../components";
import { filterCards, hasCardFilters, type CardFilterState } from "../cardFilters";
import { ResultsSummary } from "./ResultsSummary";
import type { CardResultsProps } from "./types";

export function FindSession({ data, filters, onFiltersChange, onClearFilters, profiles, onProfilesChange, tags, onToggleTag, page, onPage, onOpen }: Omit<CardResultsProps, "items"> & {
  filters: CardFilterState;
  onFiltersChange: (value: CardFilterState) => void;
  onClearFilters: () => void;
}) {
  const candidates = data.cards.filter(card => card.card_type === "session");
  const results = filterCards(data, candidates, filters, profiles, tags);
  return <>
    <section className="mode-toolbar session-toolbar">
      <CardSearchFilters data={data} type="session" candidates={candidates} value={filters} onChange={onFiltersChange} collapsibleOnMobile
        profiles={profiles} onProfilesChange={onProfilesChange} tags={tags} onToggleTag={onToggleTag} />
      <ResultsSummary total={results.length} noun="sessions" filtered={hasCardFilters(filters, profiles, tags)} onClear={onClearFilters} />
    </section>
    <PaginatedCards cards={results} data={data} page={page} onPage={onPage} onOpen={onOpen} selectedTags={tags} onToggleTag={onToggleTag}
      emptyMessage="No sessions match. Remove a selection above, try another search, or clear the filters." />
  </>;
}

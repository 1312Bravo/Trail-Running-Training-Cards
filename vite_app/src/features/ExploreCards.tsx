import { CardSearchFilters, PaginatedCards, ScopeTabs } from "../components";
import { EMPTY_CARD_FILTERS, filterCards, hasCardFilters, type CardFilterState } from "../cardFilters";
import type { CardType, TrainingCard, WebLibraryData } from "../types";
import { CardLibrary } from "./CardLibrary";
import { ResultsSummary } from "./ResultsSummary";

export interface ExploreCardsState {
  view: "all" | "philosophy";
  scope: string;
  filters: Partial<Record<CardType, CardFilterState>>;
  expanded: string[];
  pages: Record<string, number>;
}
export const INITIAL_EXPLORE_STATE: ExploreCardsState = { view: "all", scope: "Macro", filters: {}, expanded: [], pages: {} };

export function ExploreCards({ data, cardsById, state, onChange, profiles, onProfilesChange, tags, onToggleTag, onRemoveTag, onOpen }: {
  data: WebLibraryData;
  cardsById: Map<string, TrainingCard>;
  state: ExploreCardsState;
  onChange: (value: ExploreCardsState) => void;
  profiles: string[];
  onProfilesChange: (ids: string[]) => void;
  tags: string[];
  onToggleTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onOpen: (card: TrainingCard) => void;

}) {
  const updateFilters = (changes: Partial<ExploreCardsState>) => onChange({ ...state, ...changes, pages: {} });
  const activeScope = state.scope;
  const type = activeScope.toLowerCase() as CardType;
  const filters = state.filters[type] ?? EMPTY_CARD_FILTERS;
  const eligible = data.cards.filter(card => card.card_type === type);
  const cards = filterCards(data, eligible, filters, profiles, tags);
  const filtered = hasCardFilters(filters, profiles, tags);
  const clear = () => {
    onProfilesChange([]);
    tags.forEach(onRemoveTag);
    updateFilters({ filters: { ...state.filters, [type]: { ...EMPTY_CARD_FILTERS } }, expanded: [] });
  };
  const setPage = (key: string, page: number) => onChange({ ...state, pages: { ...state.pages, [key]: page } });
  return <>
    <section className="mode-toolbar browse-toolbar">
      <nav className="explore-views" aria-label="Card browsing view">
        <button type="button" className={"mode-tab" + (state.view === "all" ? " is-selected" : "")}
          aria-pressed={state.view === "all"} onClick={() => onChange({ ...state, view: "all" })}>Browse cards</button>
        <button type="button" className={"mode-tab" + (state.view === "philosophy" ? " is-selected" : "")}
          aria-pressed={state.view === "philosophy"} onClick={() => onChange({ ...state, view: "philosophy" })}>By philosophy</button>
      </nav>
      <ScopeTabs data={data} value={state.scope} includeAll={false} onChange={scope => updateFilters({ scope })} />
      <CardSearchFilters key={type} data={data} type={type} candidates={eligible} value={filters} collapsibleOnMobile
        onChange={next => updateFilters({ filters: { ...state.filters, [type]: next } })}
        profiles={profiles} onProfilesChange={next => { onProfilesChange(next); updateFilters({}); }}
        tags={tags} onToggleTag={tag => { onToggleTag(tag); updateFilters({}); }} />
      {state.view === "all"
        ? <ResultsSummary total={cards.length} filtered={filtered} onClear={clear} />
        : filtered && <div className="results-summary"><button className="text-action" type="button" onClick={clear}>Clear filters</button></div>}
    </section>
    {state.view === "all"
      ? <PaginatedCards data={data} cards={cards} profiles={profiles} page={state.pages.all ?? 0}
          onPage={page => setPage("all", page)} onOpen={onOpen} selectedTags={tags}
          onToggleTag={tag => { onToggleTag(tag); updateFilters({}); }} />
      : <CardLibrary data={data} cardsById={cardsById} level={activeScope} search={filters.search} filters={filters} tags={tags}
          onLevelChange={scope => updateFilters({ scope })} onSearchChange={search => updateFilters({ filters: { ...state.filters, [type]: { ...filters, search } } })}
          expandedProfiles={state.expanded} onExpandedChange={expanded => onChange({ ...state, expanded })}
          pages={state.pages} onPage={setPage} onOpen={id => { const card = cardsById.get(id); if (card) onOpen(card); }} hideToolbar appearance="explore"
          allowedCardIds={new Set(eligible.map(card => card.id))} profileIds={profiles} />}
  </>;
}

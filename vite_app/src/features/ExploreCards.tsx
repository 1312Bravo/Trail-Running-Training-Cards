import { ActiveFilters, PaginatedCards, ProfileFilter, ScopeTabs } from "../components";
import { cardMatchesSearch, matchesPhilosophies, sortCards } from "../data";
import type { TrainingCard, WebLibraryData } from "../types";
import { CardLibrary } from "./CardLibrary";
import { ResultsSummary } from "./ResultsSummary";

export interface ExploreCardsState {
  view: "all" | "philosophy";
  scope: string;
  search: string;
  expanded: string[];
  groupLevels?: Record<string, string>;
  pages: Record<string, number>;
}
export const INITIAL_EXPLORE_STATE: ExploreCardsState = { view: "all", scope: "All", search: "", expanded: [], pages: {} };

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
  const updateFilters = (changes: Partial<ExploreCardsState>) => onChange({ ...state, ...changes, groupLevels: {}, pages: {} });
  const activeScope = state.view === "all" ? state.scope : "All";
  const eligible = data.cards.filter(card => (activeScope === "All" || card.card_type === activeScope.toLowerCase()) &&
    tags.every(tag => card.tags?.includes(tag)));
  const cards = sortCards(data, eligible.filter(card =>
    cardMatchesSearch(data, card, state.search, profiles) && matchesPhilosophies(data, card, profiles)));
  const filtered = Boolean(activeScope !== "All" || state.search || profiles.length || tags.length);
  const clear = () => {
    onProfilesChange([]);
    tags.forEach(onRemoveTag);
    updateFilters({ scope: "All", search: "", expanded: [] });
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
      {state.view === "all" && <ScopeTabs data={data} value={state.scope} onChange={scope => updateFilters({ scope })} />}
      <div className="toolbar-controls">
        <input aria-label="Search explored cards" placeholder="Search cards or training phase" value={state.search}
          onChange={event => updateFilters({ search: event.target.value })} />
        <ProfileFilter data={data} value={profiles} onChange={next => { onProfilesChange(next); updateFilters({}); }} />
      </div>
      <ActiveFilters tags={tags} onRemoveTag={tag => { onRemoveTag(tag); updateFilters({}); }} />
      {state.view === "all"
        ? <ResultsSummary total={cards.length} filtered={filtered} onClear={clear} />
        : filtered && <div className="results-summary"><button className="text-action" type="button" onClick={clear}>Clear filters</button></div>}
    </section>
    {state.view === "all"
      ? <PaginatedCards data={data} cards={cards} profiles={profiles} page={state.pages.all ?? 0}
          onPage={page => setPage("all", page)} onOpen={onOpen} selectedTags={tags}
          onToggleTag={tag => { onToggleTag(tag); updateFilters({}); }} />
      : <CardLibrary data={data} cardsById={cardsById} level={activeScope} search={state.search}
          onLevelChange={scope => updateFilters({ scope })} onSearchChange={search => updateFilters({ search })}
          expandedProfiles={state.expanded} onExpandedChange={expanded => onChange({ ...state, expanded })}
          pages={state.pages} onPage={setPage} onOpen={id => { const card = cardsById.get(id); if (card) onOpen(card); }} hideToolbar appearance="explore"
          groupLevels={state.groupLevels} onGroupLevelChange={(id, level) => onChange({ ...state, groupLevels: { ...state.groupLevels, [id]: level }, pages: { ...state.pages, ["library_" + id]: 0 } })}
          allowedCardIds={new Set(eligible.map(card => card.id))} profileIds={profiles} />}
  </>;
}

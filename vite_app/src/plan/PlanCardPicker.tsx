import { useState } from "react";
import { ActiveFilters, CardsGrid, Pagination, ProfileFilter } from "../components";
import { cardMatchesSearch, cardsOfType, getChildCards, matchesPhilosophies, sortCards } from "../data";
import { PAGE_SIZE, type CardType, type TrainingCard, type WebLibraryData } from "../types";

export function PlanCardPicker({ data, level, parent, selectedTags, onToggleTag, profiles, onProfilesChange, onOpen, onSelect }: {
  data: WebLibraryData;
  level: CardType;
  parent?: TrainingCard;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  onOpen: (card: TrainingCard) => void;
  onSelect: (card: TrainingCard) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const candidates = parent ? getChildCards(data, data.cards, parent, level) : cardsOfType(data.cards, level);
  const visible = sortCards(data, candidates.filter((card) => cardMatchesSearch(data, card, search) &&
    selectedTags.every((tag) => card.tags?.includes(tag)) && matchesPhilosophies(data, card, profiles, parent?.id)));
  const currentPage = Math.min(page, Math.max(0, Math.ceil(visible.length / PAGE_SIZE) - 1));
  return <>
    <section className="mode-toolbar">
      <div className="toolbar-controls">
        <input aria-label={`Search ${level} cards`} placeholder={`Search ${level} cards`} value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
        <ProfileFilter data={data} value={profiles} onChange={(next) => { setPage(0); onProfilesChange(next); }} />
      </div>
      <ActiveFilters tags={selectedTags} onRemoveTag={onToggleTag} terms={[]} onRemoveTerm={() => {}} />
    </section>
    {visible.length ? <div className="paginated-cards" data-page-start>
      <CardsGrid data={data} cards={visible.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)} onOpen={onOpen} onSelect={onSelect} selectedTags={selectedTags} onToggleTag={onToggleTag} />
      <Pagination total={visible.length} pageSize={PAGE_SIZE} page={currentPage} onChange={setPage} />
    </div> : <p className="empty-state">No {level} cards match these filters.</p>}
  </>;
}

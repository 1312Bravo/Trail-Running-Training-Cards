import { useState } from "react";
import { ActiveFilters, PaginatedCards, ProfileFilter } from "../components";
import { cardMatchesSearch, cardsOfType, getChildCards, matchesPhilosophies, sortCards } from "../data";
import { type CardType, type TrainingCard, type WebLibraryData } from "../types";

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
  return <>
    <section className="mode-toolbar">
      <div className="toolbar-controls">
        <input aria-label={`Search ${level} cards`} placeholder={`Search ${level} cards`} value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
        <ProfileFilter data={data} value={profiles} onChange={(next) => { setPage(0); onProfilesChange(next); }} />
      </div>
      <ActiveFilters tags={selectedTags} onRemoveTag={onToggleTag} />
    </section>
    <PaginatedCards data={data} cards={visible} page={page} onPage={setPage} onOpen={onOpen} onSelect={onSelect}
      selectedTags={selectedTags} onToggleTag={onToggleTag} emptyMessage={`No ${level} cards match these filters.`} />
  </>;
}

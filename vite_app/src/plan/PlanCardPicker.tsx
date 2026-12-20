import { useState } from "react";
import { ActiveFilters, PaginatedCards, ProfileFilter } from "../components";
import { cardMatchesSearch, cardsOfType, getChildCards, matchesPhilosophies, sortCards } from "../data";
import { type CardType, type TrainingCard, type WebLibraryData } from "../types";
import "./PlanCardPicker.css";

export function PlanCardPicker({ data, level, parent, selectedTags, onToggleTag, profiles, onProfilesChange, onOpen, onSelect, excludeCardId }: {
  data: WebLibraryData;
  level: CardType;
  parent?: TrainingCard;
  excludeCardId?: string;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  onOpen: (card: TrainingCard) => void;
  onSelect: (card: TrainingCard) => void;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [source, setSource] = useState<"linked" | "free">("linked");
  const linked = parent ? getChildCards(data, data.cards, parent, level) : [];
  const linkedIds = new Set(linked.map((card) => card.id));
  const all = cardsOfType(data.cards, level);
  const candidates = !parent ? all : source === "linked" ? linked : all.filter((card) => !linkedIds.has(card.id));
  // Free choice uses each card's own library context, outside the parent's links.
  const filterParentId = parent && source === "linked" ? parent.id : undefined;
  const visible = sortCards(data, candidates.filter((card) => card.id !== excludeCardId && cardMatchesSearch(data, card, search, profiles) &&
    selectedTags.every((tag) => card.tags?.includes(tag)) && matchesPhilosophies(data, card, profiles, filterParentId)));
  const eligible = candidates.filter((card) => card.id !== excludeCardId);
  const emptyMessage = !eligible.length ? parent && source === "linked" ? `No ${level} cards are linked to this parent. Try Free choice.` : `No ${level} cards are available here.` : !parent ? `No ${level} cards match these filters.` : source === "linked"
    ? `No linked ${level} cards match these filters. Try Free choice or adjust the filters.`
    : `No other ${level} cards match these filters. Try Linked or adjust the filters.`;
  return <>
    {parent && <>
      <div className="plan-card-source plan-view-tabs" role="group" aria-label="Card source">
        <button type="button" className="text-action" aria-pressed={source === "linked"} onClick={() => { setSource("linked"); setPage(0); }}>Linked</button>
        <button type="button" className="text-action" aria-pressed={source === "free"} onClick={() => { setSource("free"); setPage(0); }}>Free choice</button>
      </div>
      <p className="plan-card-source-note">{source === "linked" ? `Cards linked to ${parent.title}.` : `Other ${level} cards in the library.`}</p>
    </>}
    <section className="mode-toolbar">
      <div className="toolbar-controls">
        <input aria-label={`Search ${level} cards`} placeholder={`Search ${level} cards`} value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} />
        <ProfileFilter data={data} value={profiles} onChange={(next) => { setPage(0); onProfilesChange(next); }} />
      </div>
      <ActiveFilters tags={selectedTags} onRemoveTag={onToggleTag} />
    </section>
    <PaginatedCards data={data} cards={visible} page={page} onPage={setPage} onOpen={onOpen} onSelect={onSelect}
      selectedTags={selectedTags} onToggleTag={onToggleTag} emptyMessage={emptyMessage} />
  </>;
}

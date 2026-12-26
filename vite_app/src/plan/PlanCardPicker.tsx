import { useState } from "react";
import { CardSearchFilters, PaginatedCards } from "../components";
import { cardsOfType, getChildCards } from "../data";
import { EMPTY_CARD_FILTERS, filterCards, hasCardFilters } from "../cardFilters";
import { ResultsSummary } from "../features/ResultsSummary";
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
  const [filters, setFilters] = useState(EMPTY_CARD_FILTERS);
  const [page, setPage] = useState(0);
  const [source, setSource] = useState<"linked" | "free">("linked");
  const linked = parent ? getChildCards(data, data.cards, parent, level) : [];
  const linkedIds = new Set(linked.map((card) => card.id));
  const all = cardsOfType(data.cards, level);
  const candidates = !parent ? all : source === "linked" ? linked : all.filter((card) => !linkedIds.has(card.id));
  // Free choice uses each card's own library context, outside the parent's links.
  const filterParentId = parent && source === "linked" ? parent.id : undefined;
  const eligible = candidates.filter((card) => card.id !== excludeCardId);
  const visible = filterCards(data, eligible, filters, profiles, selectedTags, filterParentId);
  const toggleTag = (tag: string) => { setPage(0); onToggleTag(tag); };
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
      <CardSearchFilters key={level} data={data} type={level} candidates={eligible} value={filters}
        onChange={next => { setFilters(next); setPage(0); }} profiles={profiles}
        onProfilesChange={next => { setPage(0); onProfilesChange(next); }} tags={selectedTags} onToggleTag={toggleTag} parentId={filterParentId} />
      <ResultsSummary total={visible.length} filtered={hasCardFilters(filters, profiles, selectedTags)} onClear={() => {
        setFilters({ ...EMPTY_CARD_FILTERS }); onProfilesChange([]); selectedTags.forEach(onToggleTag); setPage(0);
      }} />
    </section>
    <PaginatedCards data={data} cards={visible} page={page} onPage={setPage} onOpen={onOpen} onSelect={onSelect}
      selectedTags={selectedTags} onToggleTag={toggleTag} emptyMessage={emptyMessage} />
  </>;
}

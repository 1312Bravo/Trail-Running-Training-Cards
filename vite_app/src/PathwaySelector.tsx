import { useState } from "react";
import { ActiveFilters, CardPreview, PaginatedCards, PathwaySteps, ProfileFilter } from "./components";
import { cardMatchesSearch, cardsOfType, getChildCards, matchesPhilosophies, replacePathwayCard, sortCards } from "./data";
import { CARD_TYPES, type CardType, type TrainingCard, type WebLibraryData } from "./types";

export type PathwayValue = Record<CardType, string | null>;
const BLOCK_LABELS: Record<CardType, string> = { macro: "Macro phase", mezzo: "Mezzo block", micro: "Micro week", session: "Session" };

export function PathwaySelector({
  data, cardsById, value, onChange, onOpen, selectedTags, onToggleTag, profiles, onProfilesChange,
  selectLabel = "Select", onSelectCard, onResetFrom, showCompletedCards = true, selectionLocked = false,
}: {
  data: WebLibraryData;
  cardsById: Map<string, TrainingCard>;
  value: PathwayValue;
  onChange: (next: PathwayValue) => void;
  onOpen: (card: TrainingCard) => void;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  selectLabel?: string;
  onSelectCard?: (card: TrainingCard) => void;
  onResetFrom?: (level: CardType) => void;
  showCompletedCards?: boolean;
  selectionLocked?: boolean;
}) {
  const [input, setInput] = useState("");
  const [changing, setChanging] = useState<CardType | null>(null);
  const [page, setPage] = useState(0);
  const [notice, setNotice] = useState("");
  const selected = Object.fromEntries(CARD_TYPES.map((level) => [level, value[level] ? cardsById.get(value[level]!) ?? null : null])) as Record<CardType, TrainingCard | null>;
  const nextLevel = changing ?? CARD_TYPES.find((level) => !selected[level]);
  const previousLevel = nextLevel ? CARD_TYPES[CARD_TYPES.indexOf(nextLevel) - 1] : null;
  const parent = previousLevel ? selected[previousLevel] : null;
  const candidates = nextLevel ? parent ? getChildCards(data, data.cards, parent, nextLevel) : cardsOfType(data.cards, nextLevel) : [];
  const visible = sortCards(data, candidates.filter((card) =>
    cardMatchesSearch(data, card, input, profiles) &&
    (selectedTags.length === 0 || selectedTags.every((tag) => card.tags?.includes(tag))) &&
    matchesPhilosophies(data, card, profiles, parent?.id),
  ));

  function focusSearch() {
    window.requestAnimationFrame(() => (document.getElementById("pathway-search") ?? document.getElementById("pathway-completed-heading"))?.focus({ preventScroll: true }));
  }

  function cancelChange() {
    const level = changing;
    setChanging(null); setInput(""); setPage(0);
    window.requestAnimationFrame(() => document.getElementById("pathway-change-" + level)?.focus({ preventScroll: true }));
  }

  function choose(card: TrainingCard) {
    const next = replacePathwayCard(data, value, card);
    const cleared = CARD_TYPES.filter((level) => value[level] && !next[level]);
    onChange(next);
    onSelectCard?.(card);
    setNotice(cleared.length ? "Cleared " + cleared.map((level) => BLOCK_LABELS[level].toLowerCase()).join(" and ") + ". These cards are not linked to the new selection." : "");
    setChanging(null); setInput(""); setPage(0); focusSearch();
  }

  function removeFrom(level: CardType) {
    if (onResetFrom) onResetFrom(level);
    else {
      const next = { ...value };
      for (const item of CARD_TYPES.slice(CARD_TYPES.indexOf(level))) next[item] = null;
      onChange(next);
    }
    setChanging(null); setInput(""); setPage(0); setNotice(""); focusSearch();
  }

  function changeCard(level: CardType) {
    setChanging(level); setInput(""); setPage(0); setNotice(""); focusSearch();
  }

  function clearFilters() {
    setInput(""); onProfilesChange([]);
    selectedTags.forEach(onToggleTag);
    setPage(0); focusSearch();
  }

  return <>
    <section className="pathway-selection" aria-label="Selected pathway">
      <PathwaySteps steps={CARD_TYPES.map((level) => {
        const card = selected[level];
        return { level, active: !selectionLocked && level === nextLevel, title: card?.title, openLabel: "Open", onOpen: card ? () => onOpen(card) : undefined,
          emptyLabel: level === nextLevel ? "Choose a card" : "Not selected",
          actions: card ? <>
            <button className="text-action" type="button" disabled={selectionLocked} id={"pathway-change-" + level} aria-label={"Change " + level + " card"} onClick={() => changeCard(level)}>Change</button>
            <button className="text-action" type="button" onClick={() => removeFrom(level)}>Reset</button>
          </> : undefined };
      })} />
      <div className="pathway-summary-footer-rule" />
      <button className="plain-button clear-pathway" type="button" disabled={!CARD_TYPES.some((level) => value[level])} onClick={() => removeFrom("macro")}>Reset pathway</button>
    </section>
    {notice && <p className="pathway-notice" role="status">{notice}</p>}
    {nextLevel && !selectionLocked ? <>
      <header className="pathway-current-step">
        <h2>{changing ? "Change your " : "Choose a "}{BLOCK_LABELS[nextLevel].toLowerCase()}</h2>
        {parent && <p>Within {parent.title}</p>}
        {changing && <><p className="pathway-change-note">Linked lower selections will stay. Selections that no longer fit will be cleared.</p>
          <button type="button" className="text-action" onClick={cancelChange}>Cancel change</button></>}
      </header>
      <section className="mode-toolbar pathway-toolbar" aria-label="Pathway card filters">
        <div className="toolbar-controls">
          <input id="pathway-search" aria-label={"Search " + nextLevel + " cards"} value={input} onChange={(event) => { setInput(event.target.value); setPage(0); }} placeholder={"Search " + nextLevel + " cards"} />
          <ProfileFilter data={data} value={profiles} onChange={(next) => { onProfilesChange(next); setPage(0); }} />
        </div>
        <ActiveFilters tags={selectedTags} onRemoveTag={(tag) => { onToggleTag(tag); setPage(0); }} />
        <div className="results-summary"><p>{visible.length} {visible.length === 1 ? "card" : "cards"} available</p>
          {Boolean(input || profiles.length || selectedTags.length) && <button className="text-action" type="button" onClick={clearFilters}>Clear filters</button>}</div>
      </section>
      <PaginatedCards cards={visible} data={data} page={page} onPage={setPage}
        onOpen={onOpen} onSelect={choose} selectLabel={changing ? "Use this card" : selectLabel} selectedTags={selectedTags} onToggleTag={(tag) => { onToggleTag(tag); setPage(0); }}
        emptyMessage={candidates.length ? "No cards match the current pathway filters. Try clearing the filters." : "No linked cards are available for this step. Change the card above to explore another pathway."} />
    </> : selectionLocked ? null : showCompletedCards ? <section className="pathway-completed" aria-label="Completed pathway" id="pathway-completed-heading" tabIndex={-1}>
      <div className="card-grid pathway-completed-grid">{CARD_TYPES.map((level) => {
        const card = selected[level];
        return card ? <section className="pathway-completed-block" aria-label={BLOCK_LABELS[level]} key={level}>
          <h3>{BLOCK_LABELS[level]}</h3>
          <CardPreview card={card} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
        </section> : null;
      })}</div>
    </section> : <p className="pathway-complete">Pathway selection complete.</p>}
  </>;
}

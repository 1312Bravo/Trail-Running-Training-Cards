import { Fragment } from "react";
import { cardPreviewFields } from "../presentation";
import { Pagination, ScopeTabs } from "../components";
import { cardMatchesSearch, displayLabel, philosophyName } from "../data";
import { filterCards, type CardFilterState } from "../cardFilters";
import { CARD_TYPES, LIBRARY_PAGE_SIZE, type CardType, type LibraryEntry, type TrainingCard, type WebLibraryData } from "../types";

export function CardLibrary({ data, cardsById, level, search, onLevelChange, onSearchChange, expandedProfiles, onExpandedChange, pages, onPage, onOpen, groupLevels = {}, onGroupLevelChange, appearance = "standard", hideToolbar = false, allowedCardIds, profileIds = [], filters, tags = [] }: {
  filters?: CardFilterState;
  tags?: string[];
  groupLevels?: Record<string, string>;
  onGroupLevelChange?: (profileId: string, level: string) => void;
  appearance?: "standard" | "explore";
  hideToolbar?: boolean;
  allowedCardIds?: Set<string>;
  profileIds?: string[];
  data: WebLibraryData;
  cardsById: Map<string, TrainingCard>;
  level: string;
  search: string;
  onLevelChange: (level: string) => void;
  onSearchChange: (query: string) => void;
  expandedProfiles: string[];
  onExpandedChange: (ids: string[]) => void;
  pages: Record<string, number>;
  onPage: (key: string, page: number) => void;
  onOpen: (id: string) => void;
}) {
  const levels = level === "All" ? CARD_TYPES : [level.toLowerCase() as CardType];
  const profileEntries = Object.keys(data.philosophies).filter(id => !profileIds.length || profileIds.includes(id)).map((profileId) => {
    const merged = new Map<string, LibraryEntry & { level: string }>();
    for (const level of levels) {
      for (const entry of data.card_library_index.levels[level]?.[profileId] ?? []) merged.set(entry.card_id, { ...entry, level });
    }
    const matchedIds = filters ? new Set(filterCards(data, [...merged.keys()].map(id => cardsById.get(id)).filter((card): card is TrainingCard => Boolean(card)), filters, [profileId], tags).map(card => card.id)) : null;
    const entries = [...merged.values()].filter((entry) => {
      if (allowedCardIds && !allowedCardIds.has(entry.card_id)) return false;
      if (matchedIds) return matchedIds.has(entry.card_id);
      const haystack = [entry.title, entry.description, entry.card_id, entry.level, entry.source, entry.source === "direct" ? "original" : "shared", entry.source_profile, entry.source_profile?.replaceAll("_", " ")].join(" ").toLowerCase();
      const card = cardsById.get(entry.card_id);
      return haystack.includes(search.trim().toLowerCase().replaceAll("_", " ")) ||
        Boolean(card && cardMatchesSearch(data, card, search, [profileId]));
    });
    return [profileId, entries] as const;
  }).filter(([, entries]) => entries.length > 0);
  const toggleExpanded = (id: string) => onExpandedChange(expandedProfiles.includes(id) ? expandedProfiles.filter((item) => item !== id) : [id]);

  return <>
    {!hideToolbar && <div className="library-toolbar">
      <ScopeTabs data={data} value={level} onChange={onLevelChange} />
      <input aria-label="Search library" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search titles, descriptions, IDs, or source" />
    </div>}
    {profileEntries.length === 0 ? <p className="empty-state">No cards match the current library filters.</p> : <>
      <div className={"library-profile-grid" + (appearance === "explore" ? " explore-philosophy-grid" : "")}>
        {profileEntries.map(([profileId, entries]) => {
          const expanded = expandedProfiles.includes(profileId);
          return <div className={expanded ? "library-group is-expanded" : "library-group"} key={profileId}>
            <button className="library-group-toggle" type="button" onClick={() => toggleExpanded(profileId)} aria-expanded={expanded} aria-controls={"library-profile-" + profileId}>
              {appearance === "explore" ? <>
                <span className="explore-philosophy-name">{philosophyName(data, profileId)}</span>
                <span className="explore-philosophy-count">{entries.length} cards</span>
                <span className="explore-philosophy-chevron" aria-hidden="true">{expanded ? "⌄" : "›"}</span>
              </> : <><span aria-hidden="true">{expanded ? "⌄" : "›"}</span>{philosophyName(data, profileId)} · {entries.length} cards</>}
            </button>
            <div id={"library-profile-" + profileId} hidden={!expanded}>
              {expanded && <LibraryGroup levelFilter={groupLevels[profileId] ?? "All"} onLevelFilter={onGroupLevelChange ? next => onGroupLevelChange(profileId, next) : undefined} compact={appearance === "explore"} entries={entries} data={data} cardsById={cardsById}
                page={pages["library_" + profileId] ?? 0} onPage={(page) => onPage("library_" + profileId, page)} onOpen={onOpen} />}
            </div>
          </div>;
        })}
      </div>
    </>}
  </>;
}

function LibraryGroup({
  compact = false,
  levelFilter = "All",
  onLevelFilter,
  entries,
  data,
  cardsById,
  page,
  onPage,
  onOpen,
}: {
  levelFilter?: string;
  onLevelFilter?: (level: string) => void;
  compact?: boolean;
  entries: LibraryEntry[];
  data: WebLibraryData;
  cardsById: Map<string, TrainingCard>;
  page: number;
  onPage: (page: number) => void;
  onOpen: (id: string) => void;
}) {
  const visible = compact && levelFilter !== "All" ? entries.filter(entry => (entry.level ?? cardsById.get(entry.card_id)?.card_type) === levelFilter) : entries;
  const pageCount = Math.max(1, Math.ceil(visible.length / LIBRARY_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const pageEntries = visible.slice(safePage * LIBRARY_PAGE_SIZE, (safePage + 1) * LIBRARY_PAGE_SIZE);
  const directCount = visible.filter((entry) => entry.source === "direct").length;
  const reusedCount = visible.length - directCount;
  return <div className="library-expanded" data-page-start>
    {compact && onLevelFilter && <nav className="explore-level-filters" aria-label="Filter this philosophy by card level">
      {["All", ...CARD_TYPES].map(level => {
        const count = level === "All" ? entries.length : entries.filter(entry => (entry.level ?? cardsById.get(entry.card_id)?.card_type) === level).length;
        return <button type="button" key={level} aria-pressed={levelFilter === level} disabled={!count}
          className={levelFilter === level ? "is-selected" : ""} onClick={() => onLevelFilter(level)}>
          {displayLabel(level)} <span>{count}</span>
        </button>;
      })}
    </nav>}
    <p className="library-entry-count">{directCount} {compact ? "philosophy-specific" : "original"} · {reusedCount} shared</p>
    <div className="library-table">
      {!compact && <div className="library-table-head"><span>Card</span><span>Description</span><span>Level</span><span>Source</span></div>}
      {pageEntries.map((entry, index) => {
        const level = entry.level ?? cardsById.get(entry.card_id)?.card_type ?? "";
        const source = entry.source === "reused"
          ? entry.source_profile ? `Shared from ${philosophyName(data, entry.source_profile)}` : "Shared"
          : "Original";
        if (compact) {
          const card = cardsById.get(entry.card_id);
          const facts = card ? cardPreviewFields(card, data) : [];
          const focus = facts.find(field => field.label === "Focus")?.value ?? card?.summary ?? entry.description;
          const duration = facts.find(field => field.label === "Duration")?.value;
          const previousLevel = index ? pageEntries[index - 1].level ?? cardsById.get(pageEntries[index - 1].card_id)?.card_type : null;
          const headings: Record<string, string> = { macro: "Macro phases", mezzo: "Mezzo blocks", micro: "Micro weeks", session: "Sessions" };
          return <Fragment key={entry.card_id}>
            {level !== previousLevel && <h2 className="explore-level-heading">{headings[level] ?? displayLabel(level)}</h2>}
            <div className="explore-library-row">
              <div className="explore-row-name">
                <button className="plain-button library-card-link" type="button" onClick={() => onOpen(entry.card_id)}>{entry.title}</button>
                <span className="explore-row-source">{entry.source === "direct" ? "Philosophy-specific" : source}</span>
              </div>
              <p className="explore-row-focus">{focus}</p>
              <span className="explore-row-duration">{duration}</span>
            </div>
          </Fragment>;
        }
        return <div className="library-table-row" key={entry.card_id}>
          <button className="plain-button library-card-link" type="button" onClick={() => onOpen(entry.card_id)}>{entry.title}</button>
          <span className="library-description">{entry.description}</span>
          <span className="library-meta">{displayLabel(level)}</span>
          <span className="library-meta">{source}</span>
        </div>;
      })}
    </div>
    <Pagination total={visible.length} pageSize={LIBRARY_PAGE_SIZE} page={safePage} onChange={onPage} />
  </div>;
}


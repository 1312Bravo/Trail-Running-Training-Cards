import { Pagination, ScopeTabs } from "../components";
import { cardMatchesSearch, displayLabel, philosophyName } from "../data";
import { CARD_TYPES, LIBRARY_PAGE_SIZE, type CardType, type LibraryEntry, type TrainingCard, type WebLibraryData } from "../types";

export function CardLibrary({ data, cardsById, level, search, onLevelChange, onSearchChange, expandedProfiles, onExpandedChange, pages, onPage, onOpen }: {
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
  const profileEntries = Object.keys(data.philosophies).map((profileId) => {
    const merged = new Map<string, LibraryEntry & { level: string }>();
    for (const level of levels) {
      for (const entry of data.card_library_index.levels[level]?.[profileId] ?? []) merged.set(entry.card_id, { ...entry, level });
    }
    const entries = [...merged.values()].filter((entry) => {
      const haystack = [entry.title, entry.description, entry.card_id, entry.level, entry.source, entry.source === "direct" ? "original" : "shared", entry.source_profile, entry.source_profile?.replaceAll("_", " ")].join(" ").toLowerCase();
      const card = cardsById.get(entry.card_id);
      return haystack.includes(search.trim().toLowerCase().replaceAll("_", " ")) ||
        Boolean(card && cardMatchesSearch(data, card, search, [profileId]));
    });
    return [profileId, entries] as const;
  }).filter(([, entries]) => entries.length > 0);
  const toggleExpanded = (id: string) => onExpandedChange(expandedProfiles.includes(id) ? expandedProfiles.filter((item) => item !== id) : [id]);

  return <>
    <div className="library-toolbar">
      <ScopeTabs data={data} value={level} onChange={onLevelChange} />
      <input aria-label="Search library" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search titles, descriptions, IDs, or source" />
    </div>
    {profileEntries.length === 0 ? <p className="empty-state">No cards match the current library filters.</p> : <>
      <div className="library-profile-grid">
        {profileEntries.map(([profileId, entries]) => {
          const expanded = expandedProfiles.includes(profileId);
          return <div className={expanded ? "library-group is-expanded" : "library-group"} key={profileId}>
            <button className="library-group-toggle" type="button" onClick={() => toggleExpanded(profileId)} aria-expanded={expanded} aria-controls={"library-profile-" + profileId}>
              <span aria-hidden="true">{expanded ? "⌄" : "›"}</span>{philosophyName(data, profileId)} · {entries.length} cards
            </button>
            <div id={"library-profile-" + profileId} hidden={!expanded}>
              {expanded && <LibraryGroup entries={entries} data={data} cardsById={cardsById}
                page={pages["library_" + profileId] ?? 0} onPage={(page) => onPage("library_" + profileId, page)} onOpen={onOpen} />}
            </div>
          </div>;
        })}
      </div>
    </>}
  </>;
}

function LibraryGroup({
  entries,
  data,
  cardsById,
  page,
  onPage,
  onOpen,
}: {
  entries: LibraryEntry[];
  data: WebLibraryData;
  cardsById: Map<string, TrainingCard>;
  page: number;
  onPage: (page: number) => void;
  onOpen: (id: string) => void;
}) {
  const pageCount = Math.max(1, Math.ceil(entries.length / LIBRARY_PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const directCount = entries.filter((entry) => entry.source === "direct").length;
  const reusedCount = entries.length - directCount;
  return <div className="library-expanded" data-page-start>
    <p className="library-entry-count">{directCount} original · {reusedCount} shared</p>
    <div className="library-table">
      <div className="library-table-head"><span>Card</span><span>Description</span><span>Level</span><span>Source</span></div>
      {entries.slice(safePage * LIBRARY_PAGE_SIZE, (safePage + 1) * LIBRARY_PAGE_SIZE).map((entry) => {
        const level = entry.level ?? cardsById.get(entry.card_id)?.card_type ?? "";
        const source = entry.source === "reused"
          ? entry.source_profile ? `Shared from ${philosophyName(data, entry.source_profile)}` : "Shared"
          : "Original";
        return <div className="library-table-row" key={entry.card_id}>
          <button className="plain-button library-card-link" type="button" onClick={() => onOpen(entry.card_id)}>{entry.title}</button>
          <span className="library-description">{entry.description}</span>
          <span className="library-meta">{displayLabel(level)}</span>
          <span className="library-meta">{source}</span>
        </div>;
      })}
    </div>
    <Pagination total={entries.length} pageSize={LIBRARY_PAGE_SIZE} page={safePage} onChange={onPage} />
  </div>;
}


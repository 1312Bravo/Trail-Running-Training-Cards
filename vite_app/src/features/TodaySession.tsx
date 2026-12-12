import { ActiveFilters, PaginatedCards, ProfileFilter } from "../components";
import type { CardResultsProps } from "./types";

export function TodaySession({ data, items, input, onInputChange, terms, onAddTerm, onRemoveTerm, profiles, onProfilesChange, tags, onRemoveTag, onToggleTag, page, onPage, onOpen }: CardResultsProps & {
  input: string;
  onInputChange: (value: string) => void;
  terms: string[];
  onAddTerm: () => void;
  onRemoveTerm: (term: string) => void;
}) {
  return <>
    <section className="mode-toolbar">
      <div className="toolbar-controls">
        <form className="search-with-add" onSubmit={(event) => { event.preventDefault(); onAddTerm(); }}>
          <input aria-label="Search session cards" value={input} onChange={(event) => onInputChange(event.target.value)} placeholder="Search today's session" />
          <button className="plain-button" type="submit" disabled={!input.trim()}>Add</button>
        </form>
        <ProfileFilter data={data} value={profiles} onChange={onProfilesChange} />
      </div>
      <ActiveFilters tags={tags} onRemoveTag={onRemoveTag} terms={terms} onRemoveTerm={onRemoveTerm} />
    </section>
    <PaginatedCards cards={items} data={data} page={page} onPage={onPage} onOpen={onOpen} selectedTags={tags} onToggleTag={onToggleTag} emptyMessage="No session cards match the current search." />
  </>;
}

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { asText, displayLabel, philosophyName } from "../data";
import { cardFilterOptions, durationLabel, facetsForType, type CardFacet, type CardFilterState, type FilterOption } from "../cardFilters";
import { useDismissableDetails } from "../hooks/useDismissableDetails";
import type { CardType, TrainingCard, WebLibraryData } from "../types";

const FACET_LABELS: Record<CardFacet, string> = {
  focus: "Focus", phases: "Training phase", blocks: "Training block", sessionTypes: "Session type",
  activities: "Activity / variation", durations: "Duration", profiles: "Coaching philosophy",
};

function FilterMenu({ label, options, selected, onToggle, onClear, children }: {
  label: string;
  options: FilterOption[];
  selected: string[];
  onToggle: (value: string) => void;
  onClear: () => void;
  children?: ReactNode;
}) {
  const picker = useDismissableDetails();
  const [query, setQuery] = useState("");
  const [placement, setPlacement] = useState({ above: false, right: false, height: 480 });
  useEffect(() => {
    const position = () => {
      if (!picker.current?.open) return;
      const rect = picker.current.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 20;
      const above = rect.top - 20;
      const openAbove = below < 280 && above > below;
      const menuWidth = Math.min(Math.max(rect.width, 304), window.innerWidth - 32);
      const gridRight = picker.current.closest(".discovery-filter-grid")?.getBoundingClientRect().right ?? window.innerWidth - 16;
      const alignRight = rect.left + menuWidth > Math.min(gridRight, window.innerWidth - 16) && rect.right - menuWidth >= 16;
      setPlacement({ above: openAbove, right: alignRight, height: Math.max(140, Math.min(480, openAbove ? above : below)) });
    };
    const details = picker.current;
    details?.addEventListener("toggle", position);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      details?.removeEventListener("toggle", position);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [picker]);
  const id = useId();
  const visible = options.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase()));
  return <details className="profile-picker discovery-picker" ref={picker} onToggle={event => {
    if (!event.currentTarget.open) setQuery("");
  }}>
    <summary aria-labelledby={`${id}-label ${id}-value`}>
      <span className="discovery-filter-label" id={`${id}-label`}>{label}</span>
      <span className="discovery-filter-value" id={`${id}-value`}>{selected.length ? `${selected.length} selected` : "Any"}</span>
    </summary>
    <div className={"profile-picker-menu discovery-picker-menu" + (placement.above ? " opens-above" : "") + (placement.right ? " opens-right" : "")} style={{ maxHeight: placement.height }}>
      <div className="discovery-menu-header">
        <span>Choose one or more</span>
        {selected.length > 0 && <button className="text-action" type="button" onClick={onClear}>Clear</button>}
      </div>
      {options.length > 8 && <input className="discovery-menu-search" type="search" aria-label={`Search ${label.toLowerCase()} options`}
        placeholder="Find an option…" value={query} onChange={event => setQuery(event.target.value)} />}
      <div className="discovery-options">
        {visible.map(option => <label key={option.value}>
          <input type="checkbox" aria-label={option.label} checked={selected.includes(option.value)} onChange={() => onToggle(option.value)} />
          <span>{option.label}</span><span className="discovery-option-count" aria-label={`${option.count} matching ${option.count === 1 ? "card" : "cards"}`}>{option.count}</span>
        </label>)}
        {!visible.length && <p className="discovery-menu-empty">{query ? "No options match this text." : "No options available for these cards."}</p>}
      </div>
      {children}
      <button className="text-action discovery-menu-done" type="button" onClick={() => {
        if (picker.current) { picker.current.open = false; picker.current.querySelector("summary")?.focus(); }
      }}>Done</button>
    </div>
  </details>;
}

function CustomDuration({ type, onAdd }: { type: CardType; onAdd: (value: string) => void }) {
  const [amount, setAmount] = useState("");
  const unit = type === "session" ? "min" : type === "micro" ? "days" : "weeks";
  const valid = amount.trim() !== "" && Number.isSafeInteger(Number(amount)) && Number(amount) > 0;
  const add = () => { if (valid) { onAdd(`${unit}:${Number(amount)}`); setAmount(""); } };
  return <div className="discovery-custom-duration">
    <label><span>Other {unit === "min" ? "minutes" : unit}</span>
      <input type="number" min="1" step="1" value={amount} onChange={event => setAmount(event.target.value)}
        onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(); } }} /></label>
    <button className="text-action" type="button" disabled={!valid} onClick={add}>Add</button>
  </div>;
}

export function CardSearchFilters({ data, type, candidates, value, onChange, profiles, onProfilesChange, tags, onToggleTag, parentId, collapsibleOnMobile = false }: {
  data: WebLibraryData;
  type: CardType;
  candidates: TrainingCard[];
  value: CardFilterState;
  onChange: (value: CardFilterState) => void;
  profiles: string[];
  onProfilesChange: (profiles: string[]) => void;
  tags: string[];
  onToggleTag: (tag: string) => void;
  parentId?: string;
  collapsibleOnMobile?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const id = useId();
  const options = useMemo(() => cardFilterOptions(data, candidates, value, profiles, tags, parentId), [data, candidates, value, profiles, tags, parentId]);
  const facets = facetsForType(type);
  const selected = (facet: CardFacet) => facet === "focus" ? tags : facet === "profiles" ? profiles : value[facet];
  const selectedCount = facets.reduce((count, facet) => count + selected(facet).length, 0);
  const setFacet = (facet: CardFacet, next: string[]) => {
    if (facet === "profiles") onProfilesChange(next);
    else if (facet === "focus") {
      new Set([...tags, ...next]).forEach(tag => { if (tags.includes(tag) !== next.includes(tag)) onToggleTag(tag); });
    } else onChange({ ...value, [facet]: next });
  };
  const toggle = (facet: CardFacet, item: string) => setFacet(facet, selected(facet).includes(item)
    ? selected(facet).filter(value => value !== item) : [...selected(facet), item]);
  const labelFor = (facet: CardFacet, item: string) => options[facet].find(option => option.value === item)?.label ??
    (facet === "profiles" ? philosophyName(data, item) : facet === "durations" ? durationLabel(item) :
      facet === "phases" || facet === "blocks" ? data.cards.find(card => card.id === item)?.title ?? item : displayLabel(item));
  return <div className="card-discovery">
    <label className="discovery-search-label" htmlFor={id}>Search {type} cards</label>
    <div className="discovery-search-field">
      <input ref={inputRef} id={id} type="search" autoComplete="off" value={value.search} placeholder="Search a name, focus or training phase…"
        aria-describedby={`${id}-search-help`} onChange={event => onChange({ ...value, search: event.target.value })} />
      {value.search && <button className="text-action" type="button" aria-label="Clear search text" onClick={() => {
        onChange({ ...value, search: "" }); inputRef.current?.focus();
      }}>Clear</button>}
    </div>
    <div className="discovery-search-scope" role="group" aria-label="Search in">
      <span>Search in</span>
      <button className="text-action" type="button" aria-pressed={value.searchIn === "identity"} onClick={() => onChange({ ...value, searchIn: "identity" })}>Names &amp; tags</button>
      <button className="text-action" type="button" aria-pressed={value.searchIn === "guidance"} onClick={() => onChange({ ...value, searchIn: "guidance" })}>All card text</button>
    </div>
    <p className="discovery-help" id={`${id}-search-help`}>{value.searchIn === "identity"
      ? "Search names, tags, session types and linked training phases."
      : "Search card guidance, workout options and linked training phases."}</p>
    {collapsibleOnMobile && <button className="discovery-filter-toggle" type="button" aria-expanded={filtersExpanded} aria-controls={`${id}-filters`} onClick={() => {
      if (filtersExpanded) panelRef.current?.querySelectorAll("details[open]").forEach(details => { (details as HTMLDetailsElement).open = false; });
      setFiltersExpanded(!filtersExpanded);
    }}><span>Filters {selectedCount > 0 && <span className="discovery-filter-count">· {selectedCount} active</span>}</span><span className="discovery-filter-chevron" aria-hidden="true" /></button>}
    <div ref={panelRef} id={`${id}-filters`} className={`discovery-filter-panel${collapsibleOnMobile ? " is-mobile-collapsible" : ""}${filtersExpanded ? " is-expanded" : ""}`}>
    <div className="discovery-filter-grid" data-facets={facets.length}>
      {facets.map(facet => {
        const choices = [...options[facet]];
        for (const item of selected(facet)) {
          if (!choices.some(option => option.value === item)) choices.push({ value: item, label: labelFor(facet, item), count: 0 });
        }
        const label = facet === "focus" && type === "micro" ? "Focus / week purpose" : FACET_LABELS[facet];
        return <FilterMenu key={facet} label={label} options={choices} selected={selected(facet)} onToggle={item => toggle(facet, item)} onClear={() => setFacet(facet, [])}>
          {facet === "durations" && <><p className="discovery-duration-help">Matches written duration ranges that include your chosen {type === "session" ? "time. Check individual workout options" : "duration"}.</p>
            <CustomDuration type={type} onAdd={item => { if (!value.durations.includes(item)) setFacet(facet, [...value.durations, item]); }} /></>}
          {facet === "activities" && <p className="discovery-duration-help">Named workout variations from the cards. Terrain keywords are also available under Focus.</p>}
        </FilterMenu>;
      })}
    </div>
    </div>
    {selectedCount > 0 && <div className="active-filters discovery-active-filters" aria-label="Active filters">
      <span className="discovery-active-label">Active filters</span>
      {facets.flatMap(facet => selected(facet).map(item => <button className="filter-chip" type="button" key={`${facet}:${item}`}
        aria-label={`Remove ${FACET_LABELS[facet].toLowerCase()}: ${labelFor(facet, item)}`} onClick={() => toggle(facet, item)}>
        <span className="discovery-chip-label">{FACET_LABELS[facet]}:</span> {asText(labelFor(facet, item))} <span aria-hidden="true">×</span>
      </button>))}
    </div>}
  </div>;
}

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { CardPips, CardPreview, Modal } from "../components";
import { CARD_TYPES, type CardType, type TrainingCard, type WebLibraryData } from "../types";
import { planTotals } from "./planActions";
import { relativeDay } from "./draft";
import { blockGaps, gapDays } from "./gaps";
import { readPreference, savePreference, validTreeView, validTreeSize, validLevelFilters } from "./preferences";
import { dateKey, formatDate, formatDuration } from "./dates";
import { useDismissableDetails } from "../hooks/useDismissableDetails";
import { covers, descendantIds, filterPlanPlacements, FULL_PLAN_FILTERS, placementStatus, type PlanLevelFilters, type PlanStatus, type PlanStatusFilter, type Placement } from "./model";

type TreeView = "overview" | "branch" | "full";
const TREE_VIEWS: { id: TreeView; label: string }[] = [{ id: "overview", label: "Compact" }, { id: "branch", label: "Path" }, { id: "full", label: "Full tree" }];

const STATUS_LABELS: Record<PlanStatus, string> = { history: "History", "in-progress": "In progress", future: "Future" };
const STATUS_FILTERS: { id: PlanStatusFilter; label: string }[] = [
  { id: "in-progress", label: "In progress" }, { id: "future", label: "Future" },
  { id: "history", label: "History" }, { id: "all", label: "Full" },
];
const DEFAULT_LEVEL_FILTERS: PlanLevelFilters = { macro: "in-progress", mezzo: "in-progress", micro: "in-progress", session: "in-progress" };

export function PlanTree({ data, selectedTags, onToggleTag, entries, cards, day, calendarFocus, revealParent, onReturnToEditor, disabled, onAdd, onEdit, onOpen, onRemove, onReplace, onMove, onDuplicate, onGap, recentlySavedId, relative = false, rootLevel = "macro" }: {
  relative?: boolean;
  rootLevel?: CardType;
  recentlySavedId?: string | null;
  data: WebLibraryData;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  day: string;
  calendarFocus: { day: string; planned: boolean } | null;
  revealParent?: { id: string } | null;
  onReturnToEditor?: () => void;
  disabled: boolean;
  onAdd: (parentId: string | null) => void;
  onEdit: (entry: Placement) => void;
  onMove: (entry: Placement) => void;
  onDuplicate: (entry: Placement) => void;
  onGap: (parentId: string, start: string, end: string) => void;
  onOpen: (card: TrainingCard) => void;
  onRemove: (id: string) => boolean | Promise<boolean>;
  onReplace: (entry: Placement) => void;
}) {
  const today = relative ? "2000-01-01" : dateKey(new Date());
  const treeDate = (day: string) => relative ? "Day " + relativeDay(day) : formatDate(day);
  const totals = planTotals(entries);
  const pathPickerRef = useDismissableDetails();
  const [treeSize, setTreeSize] = useState(() => readPreference("tree-size", 100, validTreeSize));
  const [levelFilters, setLevelFilters] = useState<PlanLevelFilters>(() => relative ? { ...FULL_PLAN_FILTERS } : readPreference("tree-filters", { ...DEFAULT_LEVEL_FILTERS }, validLevelFilters));
  const [view, setView] = useState<TreeView>(() => relative ? "overview" : readPreference("tree-view", "overview", validTreeView));
  const [focusId, setFocusId] = useState<string | null>(null);
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [removing, setRemoving] = useState<string | null>(null);
  const [removalPending, setRemovalPending] = useState(false);
  const [removalError, setRemovalError] = useState("");
  const [focusNotice, setFocusNotice] = useState("");
  const [connectedId, setConnectedId] = useState<string | null>(null);
  const [moreActionsId, setMoreActionsId] = useState<string | null>(null);
  useEffect(() => {
    if (!moreActionsId) return;
    const dismiss = (event: PointerEvent) => {
      const group = document.getElementById(`plan-tree-more-group-${moreActionsId}`);
      if (!group?.contains(event.target as Node)) setMoreActionsId(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMoreActionsId(null);
      document.getElementById(`plan-tree-more-trigger-${moreActionsId}`)?.focus();
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [moreActionsId]);
  useEffect(() => { if (!relative) savePreference("tree-view", view); }, [view]);
  useEffect(() => { if (!relative) savePreference("tree-size", treeSize); }, [treeSize]);
  useEffect(() => { if (!relative) savePreference("tree-filters", levelFilters); }, [levelFilters]);
  useEffect(() => {
    if (!revealParent) return;
    setLevelFilters({ ...FULL_PLAN_FILTERS });
    setView("overview"); setFocusId(null); setFocusDay(null); setFocusNotice(""); setCollapsed(new Set());
    const frame = requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>("[data-plan-id]")).find(node => node.dataset.planId === revealParent.id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [revealParent]);
  useEffect(() => {
    if (!calendarFocus) return;
    if (!calendarFocus.planned) setLevelFilters({ ...FULL_PLAN_FILTERS });
    setFocusNotice("");
    setFocusDay(calendarFocus.planned ? calendarFocus.day : null);
    setFocusId(null);
    setView(calendarFocus.planned ? "branch" : "overview");
    setCollapsed(new Set());
    setRemoving(null);
  }, [calendarFocus]);
  useEffect(() => {
    if (view !== "branch") return;
    const emptyDay = focusDay && !entries.some((entry) => covers(entry, focusDay));
    const missingCard = focusId && !entries.some((entry) => entry.id === focusId);
    if (!emptyDay && !missingCard) return;
    setFocusNotice(emptyDay ? `No cards planned for ${treeDate(focusDay!)}.` : "This branch is no longer in your plan.");
    setFocusDay(null);
    setFocusId(null);
    setCollapsed(new Set());
    setRemoving(null);
    setView("overview");
    document.getElementById("plan-tree")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [entries, focusDay, focusId, view]);
  const sorted = entries.slice().sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
  const entriesById = new Map(sorted.map((entry) => [entry.id, entry]));
  const revealTarget = revealParent ? entriesById.get(revealParent.id) : undefined;
  const connected = connectedId ? descendantIds(entries, connectedId) : new Set<string>();
  let connectedParent = connectedId ? entriesById.get(connectedId)?.parentId : null;
  while (connectedParent && !connected.has(connectedParent)) {
    connected.add(connectedParent);
    connectedParent = entriesById.get(connectedParent)?.parentId;
  }
  const removalTarget = removing ? entriesById.get(removing) : undefined;
  const removalCount = removalTarget ? descendantIds(entries, removalTarget.id).size - 1 : 0;
  const closeRemoval = useCallback(() => { setRemoving(null); setRemovalError(""); }, []);
  // A selected path includes every ancestor regardless of its status.
  const matching = view === "branch" ? sorted : filterPlanPlacements(sorted, levelFilters, today);
  const plannedParents = new Set(sorted.map((entry) => entry.parentId));
  const matchingParents = new Set(matching.map((entry) => entry.parentId));
  const filtersActive = view !== "branch" && CARD_TYPES.some((level) => levelFilters[level] !== "all");
  const deepestFiltered = filtersActive ? CARD_TYPES.slice().reverse().find((level) => levelFilters[level] !== "all") : undefined;
  const preferred = deepestFiltered ? matching.filter((entry) => entry.level === deepestFiltered) : matching;
  const focusCandidates = preferred.length ? preferred : matching;
  const focused = focusId ? matching.find((entry) => entry.id === focusId) : undefined;
  const activeFocus = focused
    ?? (filtersActive ? [] : focusCandidates.filter((entry) => covers(entry, day))).sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0]
    ?? focusCandidates.slice().sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0];
  const pathLabel = (entry: Placement) => `${entry.level[0].toUpperCase() + entry.level.slice(1)} · ${cards.get(entry.cardId)?.title ?? "Unavailable card"} · ${treeDate(entry.start)}`;
  // A calendar day can contain several sessions; include every matching path.
  const path = new Set<string>();
  const targets = focusDay ? matching.filter((entry) => covers(entry, focusDay)) : activeFocus ? [activeFocus] : [];
  for (const target of targets) {
    let ancestor: Placement | undefined = target;
    while (ancestor && !path.has(ancestor.id)) {
      path.add(ancestor.id);
      ancestor = ancestor.parentId ? entriesById.get(ancestor.parentId) : undefined;
    }
  }
  const visible = view === "branch" ? matching.filter((entry) => path.has(entry.id)) : matching;
  const recentlySaved = recentlySavedId ? entriesById.get(recentlySavedId) : undefined;
  let savedHidden = !!recentlySaved && !visible.some((entry) => entry.id === recentlySaved.id);
  const checkedParents = new Set<string>();
  let savedParentId = recentlySaved?.parentId;
  while (savedParentId && !checkedParents.has(savedParentId)) {
    checkedParents.add(savedParentId);
    if (view !== "branch" && collapsed.has(savedParentId)) savedHidden = true;
    savedParentId = entriesById.get(savedParentId)?.parentId;
  }
  function showSavedCard(entry: Placement) {
    focus(entry);
    requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>("[data-plan-id]")).find((node) => node.dataset.planId === entry.id);
      target?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      target?.focus({ preventScroll: true });
    });
  }
  const childrenByParent = new Map<string | null, Placement[]>();
  for (const entry of visible) {
    const siblings = childrenByParent.get(entry.parentId) ?? [];
    siblings.push(entry);
    childrenByParent.set(entry.parentId, siblings);
  }
  function focus(entry: Placement) {
    setMoreActionsId(null);
    setFocusNotice("");
    setFocusDay(null);
    setFocusId(entry.id);
    setView("branch");
  }
  function showAllStatuses() {
    setLevelFilters({ ...FULL_PLAN_FILTERS });
    setFocusNotice("");
    setCollapsed(new Set());
  }
  function changeView(next: TreeView) {
    setFocusNotice("");
    setView(next);
    if (view === "full" && next !== "full") {
      window.setTimeout(() => document.getElementById("plan-tree")?.scrollIntoView({ block: "start", behavior: "smooth" }), 0);
    }
  }
  function changeStatusFilter(level: CardType, next: PlanStatusFilter) {
    setLevelFilters((current) => ({ ...current, [level]: next }));
    setFocusNotice("");
    setFocusId(null);
    setFocusDay(null);
    setCollapsed(new Set());
  }
  function levelControls(level: CardType) {
    return <div className={`plan-tree-level-controls${level === "macro" ? " is-root" : ""}`}>
      <span className="plan-tree-level-label">{level}</span>
      {!relative && view !== "branch" && <div className="plan-view-tabs" role="group" aria-label={`${level[0].toUpperCase() + level.slice(1)} visibility`}>
        {STATUS_FILTERS.map((option) => <button key={option.id} type="button" className="text-action" aria-pressed={levelFilters[level] === option.id} onClick={() => changeStatusFilter(level, option.id)}>{option.label}</button>)}
      </div>}
    </div>;
  }
  function emptyLevelMessage(level: CardType) {
    const filter = levelFilters[level];
    if (filter === "all") return `No ${level} cards are planned here.`;
    const label = filter === "in-progress" ? "in-progress" : filter === "history" ? "historical" : "future";
    return `No ${label} ${level} cards here. Change the ${level} filter above to see other placements.`;
  }
  function toggle(id: string) {
    setCollapsed((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  }
  function node(entry: Placement) {
    const card = cards.get(entry.cardId);
    const status = relative ? "future" : placementStatus(entry, today);
    const isCurrent = status === "in-progress";
    const children = childrenByParent.get(entry.id) ?? [];
    const childLevel = CARD_TYPES[CARD_TYPES.indexOf(entry.level) + 1];
    const hasPlannedChildren = plannedParents.has(entry.id);
    const noMatchingChildren = !matchingParents.has(entry.id);
    const gaps = blockGaps(entry, entries);
    const uncoveredDays = gapDays(gaps);
    const closed = view !== "branch" && collapsed.has(entry.id);
    const moreOpen = moreActionsId === entry.id;
    const dates = <div className="plan-tree-dates"><span>{treeDate(entry.start)}{entry.end !== entry.start && <> - {treeDate(entry.end)}</>}</span><small>{formatDuration(entry.start, entry.end)}{entry.level === "session" && entry.completed && <span> · ✓ Completed</span>}</small><span className="plan-tree-status-a11y">{relative ? "" : STATUS_LABELS[status]}</span></div>;
    function runMoreAction(action: () => void) {
      document.getElementById(`plan-tree-more-trigger-${entry.id}`)?.focus();
      setMoreActionsId(null);
      action();
    }
    return <li className={`plan-tree-branch${isCurrent ? " is-current-branch" : ""}`} key={entry.id}>
      <div data-plan-id={entry.id} tabIndex={-1} onMouseEnter={() => setConnectedId(entry.id)} onMouseLeave={() => setConnectedId(null)} onFocusCapture={() => setConnectedId(entry.id)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setConnectedId(null); }} data-status={status} className={`plan-tree-node${connected.has(entry.id) ? " is-connected" : ""} plan-color-${entry.level}${isCurrent ? " is-current" : ""}${status === "history" ? " is-historical" : ""}${status === "future" ? " is-future" : ""}${activeFocus?.id === entry.id ? " is-focused" : ""}`}>
        <div className="plan-tree-card-content">
        {view === "overview" && <div className="plan-tree-summary">
          <button type="button" className="plan-tree-summary-title" onClick={() => focus(entry)} aria-label={`Show branch for ${card?.title ?? "unavailable card"}, ${treeDate(entry.start)}`}>{card?.title ?? "Unavailable card"}</button>
          <div className="plan-tree-summary-level"><span>{entry.level}</span><CardPips type={entry.level} /></div>
        </div>}
        {view === "overview" ? dates : <>
          <div className="plan-tree-preview-meta">{dates}</div>
          {card ? <div className="plan-tree-preview">
            <CardPreview card={card} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} />
          </div> : <p className="plan-notice">Unavailable card</p>}
        </>}
        </div>
        <div className="plan-tree-actions">
          <button type="button" className="text-action" onClick={() => focus(entry)}>Show branch</button>
          {(view === "overview" || !card) && <button type="button" className="text-action" disabled={!card} onClick={() => card && onOpen(card)}>Open card</button>}
          <button type="button" className="text-action" disabled={disabled || !card} onClick={() => onEdit(entry)}>{relative ? "Edit duration" : "Edit dates"}</button>
        </div>
        <div className="plan-tree-branch-actions">
          {view !== "branch" && children.length > 0 && <button className="text-action" aria-expanded={!closed} onClick={() => toggle(entry.id)}>{closed ? `Show ${children.length}` : "Collapse"}</button>}
          <div className="plan-tree-more" id={`plan-tree-more-group-${entry.id}`} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMoreActionsId((current) => current === entry.id ? null : current); }}>
            <button type="button" id={`plan-tree-more-trigger-${entry.id}`} className="text-action plan-tree-more-trigger" aria-expanded={moreOpen} aria-controls={`plan-tree-more-options-${entry.id}`} onClick={() => setMoreActionsId(moreOpen ? null : entry.id)}>More actions <span aria-hidden="true">{moreOpen ? "−" : "+"}</span></button>
            <div className="plan-tree-more-options" id={`plan-tree-more-options-${entry.id}`} hidden={!moreOpen}>
              {!relative && entry.level !== "session" && <button type="button" className="text-action" disabled={disabled} onClick={() => runMoreAction(() => onMove(entry))}>Move block</button>}
              {!relative && entry.level === "micro" && <button type="button" className="text-action" disabled={disabled} onClick={() => runMoreAction(() => onDuplicate(entry))}>Duplicate week</button>}
              {entry.level === "session" && <button type="button" className="text-action" disabled={disabled} onClick={() => runMoreAction(() => onReplace(entry))}>Replace session</button>}
              <button type="button" className="text-action plan-tree-remove" disabled={disabled} onClick={() => runMoreAction(() => setRemoving(entry.id))}>Remove</button>
            </div>
          </div>
        </div>
      </div>
      {childLevel && <div className={`plan-tree-child-group${closed ? " is-collapsed" : ""}`}>
        {!closed && levelControls(childLevel)}
        <div className="plan-tree-add-child"><button type="button" className="text-action" disabled={disabled || !card} onClick={() => { setCollapsed((current) => { const next = new Set(current); next.delete(entry.id); return next; }); onAdd(entry.id); }}>+ Add {childLevel}</button></div>
        {!closed && uncoveredDays > 0 && <details className="plan-tree-gaps"><summary>{uncoveredDays} {uncoveredDays === 1 ? "day" : "days"} without {childLevel} blocks</summary><ul>{gaps.map((gap) => <li key={gap.start}>{treeDate(gap.start)}{gap.start !== gap.end && <> – {treeDate(gap.end)}</>} · {formatDuration(gap.start, gap.end)} <button type="button" className="text-action" disabled={disabled} onClick={() => onGap(entry.id, gap.start, gap.end)}>Add {childLevel}</button></li>)}</ul></details>}
        {!closed && !hasPlannedChildren && <p className="plan-tree-level-empty">No {childLevel === "session" ? "sessions" : childLevel + " blocks"} added yet.</p>}
        {!closed && (children.length ? <ul className="plan-tree-children">{children.map(node)}</ul> : hasPlannedChildren && noMatchingChildren ? <p className="plan-tree-level-empty">{emptyLevelMessage(childLevel)}</p> : null)}
      </div>}
    </li>;
  }
  return <section id="plan-tree" className={`plan-tree plan-tree-view-${view}`} aria-label="Your training plan">
    <div className="plan-tree-toolbar"><h2>{relative ? "Your building block" : "Your plan"}</h2>
      {revealParent && onReturnToEditor && <p className="plan-tree-focus-notice">
        Viewing all statuses{revealTarget ? ` for ${cards.get(revealTarget.cardId)?.title ?? "the selected block"}` : ""}. {" "}
        <button type="button" className="text-action" onClick={onReturnToEditor}>Return to date selection</button>
      </p>}
    </div>
    {!relative && !!entries.length && <div className="plan-total-summary" role="group" aria-label="Plan summary">
      <div className="plan-total-stats">
        <span>{totals.macros} {totals.macros === 1 ? "phase" : "phases"}</span>
        <span>{totals.days >= 7 ? <>{Math.floor(totals.days / 7)} {totals.days < 14 ? "week" : "weeks"}{totals.days % 7 ? ` + ${totals.days % 7} days` : ""}</> : <>{totals.days} {totals.days === 1 ? "day" : "days"}</>} planned</span>
        {totals.sessions > 0 && <span>{totals.sessions} {totals.sessions === 1 ? "session" : "sessions"}</span>}
      </div>
    </div>}
    {recentlySaved && savedHidden && <p className="plan-tree-focus-notice" role="status">{cards.get(recentlySaved.cardId)?.title ?? "Your card"} is saved and hidden in this view. <button type="button" className="text-action" onClick={() => showSavedCard(recentlySaved)}>Show saved card</button></p>}
    {focusNotice && <p className="plan-tree-focus-notice" role="status">{focusNotice}</p>}
    {!entries.length ? <div className="plan-tree-empty"><h3>Start with a {relative ? rootLevel : "macro"} card</h3><p>{relative ? "Set a duration, then add smaller blocks and sessions as you go." : "Choose its dates, then add mezzo blocks, micro blocks and sessions when you need them."}</p><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>Choose {relative ? rootLevel : "macro"} card</button></div>
      : <>
        {filtersActive && matching.length > 0 && matching.length < entries.length && <p className="plan-tree-period-note" role="status">Some plan statuses are hidden by the filters. <button type="button" className="text-action" onClick={showAllStatuses}>Show all statuses</button></p>}
        <div className={`plan-tree-sticky-tools${view !== "overview" ? " is-sticky" : ""}`}>
          <div className="plan-tree-view-controls plan-view-tabs" role="group" aria-label="Plan tree view">
            {TREE_VIEWS.map((option) => <button key={option.id} className="text-action" aria-pressed={view === option.id} onClick={() => changeView(option.id)}>{option.label}</button>)}
          </div>
          {view !== "overview" && <>
            <div className="plan-tree-size">
              <label htmlFor="plan-tree-size">Tree size</label>
              <div className="plan-tree-size-adjust">
                <button type="button" className="plan-tree-size-step" aria-label="Make tree smaller" disabled={treeSize === 60} onClick={() => setTreeSize((size) => Math.max(60, size - 10))}>−</button>
                <input id="plan-tree-size" type="range" min="60" max="140" step="10" value={treeSize} aria-valuetext={`${treeSize}%`} style={{ "--tree-size-progress": `${(treeSize - 60) / 80 * 100}%` } as CSSProperties} onChange={(event) => setTreeSize(Number(event.target.value))} />
                <button type="button" className="plan-tree-size-step" aria-label="Make tree larger" disabled={treeSize === 140} onClick={() => setTreeSize((size) => Math.min(140, size + 10))}>+</button>
              </div>
              <button type="button" className="plan-tree-size-value" title="Reset to 100%" aria-label={`Tree size ${treeSize}%. Reset to 100%`} onClick={() => setTreeSize(100)}><output htmlFor="plan-tree-size">{treeSize}%</output></button>
            </div>
            {levelControls(relative ? rootLevel : "macro")}
          </>}
        </div>
        {view === "branch" && matching.length > 0 ? <div className="plan-tree-focus-controls">
          <div className="plan-tree-focus-picker"><span>Path to</span>
            <details className="plan-tree-path-picker" ref={pathPickerRef}>
              <summary aria-label={`Path to: ${focusDay ? `Cards on ${treeDate(focusDay)}` : activeFocus ? pathLabel(activeFocus) : "Choose a card"}`}>{focusDay ? `Cards on ${treeDate(focusDay)}` : activeFocus ? pathLabel(activeFocus) : "Choose a card"}</summary>
              <div className="plan-tree-path-menu" role="group" aria-label="Choose a path">
                {focusDay && <p className="plan-tree-path-day">Cards on {treeDate(focusDay)}</p>}
                {matching.map((entry) => <button key={entry.id} type="button" aria-label={pathLabel(entry)} aria-pressed={!focusDay && activeFocus?.id === entry.id} onClick={() => {
                  setFocusNotice(""); setFocusDay(null); setFocusId(entry.id);
                  if (pathPickerRef.current) { pathPickerRef.current.open = false; pathPickerRef.current.querySelector("summary")?.focus(); }
                }}><span className="plan-tree-path-title">{cards.get(entry.cardId)?.title ?? "Unavailable card"}</span><small>{entry.level} · {treeDate(entry.start)}</small></button>)}
              </div>
            </details>
          </div>
        </div> : view === "full" ? <p className="plan-tree-view-hint">Previews of every planned card. Adjust tree size to fit your view.</p> : null}
        {view === "overview" && levelControls(relative ? rootLevel : "macro")}
        {!relative && <div className="plan-tree-add-root"><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>+ Add macro</button></div>}
        {!matching.length && <p className="plan-tree-filter-empty">Your plan has saved blocks, but none match these status filters. <button type="button" className="text-action" onClick={showAllStatuses}>Show all statuses</button></p>}
        <div className="plan-tree-scroll" hidden={!matching.length} tabIndex={0} role="region" aria-label="Plan branches. Scroll horizontally to explore.">
          <ul className="plan-tree-roots" style={{ zoom: view === "overview" ? 1 : treeSize / 100 }}>{(childrenByParent.get(null) ?? []).map(node)}</ul>
        </div>
      </>}

    {removalTarget && <Modal variant="confirmation" label={removalCount ? "Remove branch?" : "Remove card?"} descriptionId="plan-removal-description" onClose={closeRemoval}>
      <h2>{removalCount ? "Remove branch?" : "Remove card?"}</h2>
      <p className="confirmation-dates">{treeDate(removalTarget.start)}{removalTarget.end !== removalTarget.start && <> - {treeDate(removalTarget.end)}</>}</p>
      <p id="plan-removal-description"><strong>{cards.get(removalTarget.cardId)?.title ?? "Unavailable card"}</strong>{removalCount ? ` and its ${removalCount} planned child card${removalCount === 1 ? "" : "s"}` : ""} will be removed from your plan.</p>
        {removalError && <p className="plan-error" role="alert">{removalError}</p>}
        <div className="confirmation-actions">
        <button type="button" className="text-action" onClick={closeRemoval}>Keep</button>
          <button type="button" className="text-action" disabled={disabled || removalPending} onClick={async () => {
            setRemovalPending(true); setRemovalError("");
            try {
              if (await onRemove(removalTarget.id)) closeRemoval();
              else setRemovalError("The card could not be removed. Close this dialog to review the save message.");
            } catch { setRemovalError("The card could not be removed. Try again."); }
            finally { setRemovalPending(false); }
          }}>Remove{removalCount ? " branch" : " card"}</button>
      </div>
    </Modal>}
  </section>;
}

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { CardPips, CardPreview, Modal } from "../components";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { formatDate, formatDuration } from "./dates";
import { covers, descendantIds, type Placement } from "./model";

type TreeView = "overview" | "branch" | "full";
const TREE_VIEWS: { id: TreeView; label: string }[] = [{ id: "overview", label: "Overview" }, { id: "branch", label: "Branch" }, { id: "full", label: "Full tree" }];

export function PlanTree({ data, selectedTags, onToggleTag, entries, cards, day, calendarFocus, disabled, onAdd, onEdit, onOpen, onRemove }: {
  data: WebLibraryData;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  day: string;
  calendarFocus: { day: string; planned: boolean } | null;
  disabled: boolean;
  onAdd: (parentId: string | null) => void;
  onEdit: (entry: Placement) => void;
  onOpen: (card: TrainingCard) => void;
  onRemove: (id: string) => void;
}) {
  const [treeSize, setTreeSize] = useState(100);
  const [view, setView] = useState<TreeView>("overview");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [removing, setRemoving] = useState<string | null>(null);
  const [focusNotice, setFocusNotice] = useState("");
  useEffect(() => {
    if (!calendarFocus) return;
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
    setFocusNotice(emptyDay ? `No cards planned for ${formatDate(focusDay!)}.` : "This branch is no longer in your plan.");
    setFocusDay(null);
    setFocusId(null);
    setCollapsed(new Set());
    setRemoving(null);
    setView("overview");
    document.getElementById("plan-tree")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [entries, focusDay, focusId, view]);
  const sorted = entries.slice().sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
  const entriesById = new Map(sorted.map((entry) => [entry.id, entry]));
  const removalTarget = removing ? entriesById.get(removing) : undefined;
  const removalCount = removalTarget ? descendantIds(entries, removalTarget.id).size - 1 : 0;
  const closeRemoval = useCallback(() => setRemoving(null), []);
  const focused = focusId ? entriesById.get(focusId) : undefined;
  const activeFocus = focused
    ?? sorted.filter((entry) => covers(entry, day)).sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0]
    ?? sorted.slice().sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0];
  // A calendar day can contain several sessions; include every matching path.
  const path = new Set<string>();
  const targets = focusDay ? sorted.filter((entry) => covers(entry, focusDay)) : activeFocus ? [activeFocus] : [];
  for (const target of targets) {
    let ancestor: Placement | undefined = target;
    while (ancestor && !path.has(ancestor.id)) {
      path.add(ancestor.id);
      ancestor = ancestor.parentId ? entriesById.get(ancestor.parentId) : undefined;
    }
  }
  const visible = view === "branch" ? sorted.filter((entry) => path.has(entry.id)) : sorted;
  const childrenByParent = new Map<string | null, Placement[]>();
  for (const entry of visible) {
    const siblings = childrenByParent.get(entry.parentId) ?? [];
    siblings.push(entry);
    childrenByParent.set(entry.parentId, siblings);
  }
  function focus(entry: Placement) {
    setFocusNotice("");
    setFocusDay(null);
    setFocusId(entry.id);
    setView("branch");
  }
  function showWholePlan() {
    setFocusNotice("");
    setFocusDay(null);
    setFocusId(null);
    setCollapsed(new Set());
    setRemoving(null);
    setView("overview");
  }
  function toggle(id: string) {
    setCollapsed((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  }
  function node(entry: Placement) {
    const card = cards.get(entry.cardId);
    const children = childrenByParent.get(entry.id) ?? [];
    const childLevel = CARD_TYPES[CARD_TYPES.indexOf(entry.level) + 1];
    const closed = view !== "branch" && collapsed.has(entry.id);
    return <li className="plan-tree-branch" key={entry.id}>
      <div className={`plan-tree-node plan-color-${entry.level}${covers(entry, day) ? " is-current" : ""}${activeFocus?.id === entry.id ? " is-focused" : ""}`}>
        <div className="plan-tree-dates"><span>{formatDate(entry.start)}{entry.end !== entry.start && <> - {formatDate(entry.end)}</>}</span><small>{formatDuration(entry.start, entry.end)}</small></div>
        {view === "overview" ? <div className="plan-tree-summary">
          <button type="button" className="plan-tree-summary-title" onClick={() => focus(entry)} aria-label={`Show branch for ${card?.title ?? "unavailable card"}, ${formatDate(entry.start)}`}>{card?.title ?? "Unavailable card"}</button>
          <div className="plan-tree-summary-level"><span>{entry.level}</span><CardPips type={entry.level} /></div>
        </div> : card ? <div className="plan-tree-preview-scale"><CardPreview card={card} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag} /></div>
          : <p className="plan-notice">Unavailable card</p>}
        <div className="plan-tree-actions">
          <button type="button" className="text-action" onClick={() => focus(entry)}>Show branch</button>
          <button type="button" className="text-action" disabled={!card} onClick={() => card && onOpen(card)}>Open card</button>
          <button type="button" className="text-action" disabled={disabled || !card} onClick={() => onEdit(entry)}>Edit dates</button>
        </div>
        <div className="plan-tree-branch-actions">
          {childLevel && <button className="text-action" disabled={disabled || !card} onClick={() => { setCollapsed((current) => { const next = new Set(current); next.delete(entry.id); return next; }); onAdd(entry.id); }}>+ Add {childLevel}</button>}
          {view !== "branch" && children.length > 0 && <button className="text-action" aria-expanded={!closed} onClick={() => toggle(entry.id)}>{closed ? `Show ${children.length}` : "Collapse"}</button>}
          <button type="button" className="text-action" disabled={disabled} onClick={() => setRemoving(entry.id)}>Remove</button>
        </div>
      </div>
      {children.length > 0 && !closed && <ul className="plan-tree-children">{children.map(node)}</ul>}
    </li>;
  }
  return <section id="plan-tree" className={`plan-tree plan-tree-view-${view}`} aria-label="Your training plan">
    <div className="plan-tree-toolbar"><div><h2>Your plan</h2><p>Build your plan one block at a time.</p></div></div>
    {focusNotice && <p className="plan-tree-focus-notice" role="status">{focusNotice}</p>}
    {!entries.length ? <div className="plan-tree-empty"><h3>Start with a macro card</h3><p>Choose its dates, then add mezzo blocks, micro blocks and sessions when you need them.</p><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>Choose macro card</button></div>
      : <>
        <div className="plan-tree-view-controls plan-view-tabs" role="group" aria-label="Plan tree view">
          {TREE_VIEWS.map((option) => <button key={option.id} className="text-action" aria-pressed={view === option.id} onClick={() => { setFocusNotice(""); setView(option.id); }}>{option.label}</button>)}
        </div>
        <div className="plan-tree-size">
          <label htmlFor="plan-tree-size">Tree size</label>
          <div className="plan-tree-size-adjust">
            <button type="button" className="plan-tree-size-step" aria-label="Make tree smaller" disabled={treeSize === 60} onClick={() => setTreeSize((size) => Math.max(60, size - 10))}>−</button>
            <input id="plan-tree-size" type="range" min="60" max="140" step="10" value={treeSize} aria-valuetext={`${treeSize}%`} style={{ "--tree-size-progress": `${(treeSize - 60) / 80 * 100}%` } as CSSProperties} onChange={(event) => setTreeSize(Number(event.target.value))} />
            <button type="button" className="plan-tree-size-step" aria-label="Make tree larger" disabled={treeSize === 140} onClick={() => setTreeSize((size) => Math.min(140, size + 10))}>+</button>
          </div>
          <button type="button" className="plan-tree-size-value" title="Reset to 100%" aria-label={`Tree size ${treeSize}%. Reset to 100%`} onClick={() => setTreeSize(100)}><output htmlFor="plan-tree-size">{treeSize}%</output></button>
        </div>
        {view === "branch" ? <div className="plan-tree-focus-controls"><label className="plan-tree-focus-picker">Show branch to
          <select value={focusDay ? "selected-day" : activeFocus?.id ?? ""} onChange={(event) => { setFocusNotice(""); setFocusDay(null); setFocusId(event.target.value); }}>
            {focusDay && <option value="selected-day">Cards on {formatDate(focusDay)}</option>}
            {sorted.map((entry) => <option key={entry.id} value={entry.id}>{entry.level}: {cards.get(entry.cardId)?.title ?? "Unavailable card"} ({formatDate(entry.start)})</option>)}
          </select>
        </label><button type="button" className="text-action" onClick={showWholePlan}>Show whole plan</button></div> : <p className="plan-tree-view-hint">{view === "overview" ? "Choose a title to explore its branch." : "Small previews of every branch. Open any card for details."}</p>}
        <div className="plan-tree-add-root"><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>+ Add macro</button></div>
        <div className="plan-tree-scroll" tabIndex={0} role="region" aria-label="Plan branches. Scroll horizontally to explore.">
          <ul className="plan-tree-roots" style={{ zoom: treeSize / 100 }}>{(childrenByParent.get(null) ?? []).map(node)}</ul>
        </div>
      </>}

    {removalTarget && <Modal variant="confirmation" label={removalCount ? "Remove branch?" : "Remove card?"} descriptionId="plan-removal-description" onClose={closeRemoval}>
      <h2>{removalCount ? "Remove branch?" : "Remove card?"}</h2>
      <p className="confirmation-dates">{formatDate(removalTarget.start)}{removalTarget.end !== removalTarget.start && <> - {formatDate(removalTarget.end)}</>}</p>
      <p id="plan-removal-description"><strong>{cards.get(removalTarget.cardId)?.title ?? "Unavailable card"}</strong>{removalCount ? ` and its ${removalCount} planned child card${removalCount === 1 ? "" : "s"}` : ""} will be removed from your plan.</p>
      <div className="confirmation-actions">
        <button type="button" className="text-action" onClick={closeRemoval}>Keep</button>
        <button type="button" className="text-action" disabled={disabled} onClick={() => { onRemove(removalTarget.id); closeRemoval(); }}>Remove{removalCount ? " branch" : " card"}</button>
      </div>
    </Modal>}
  </section>;
}

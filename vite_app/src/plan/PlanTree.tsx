import { useState, type CSSProperties } from "react";
import { CardPips, CardPreview } from "../components";
import { CARD_TYPES, type TrainingCard, type WebLibraryData } from "../types";
import { formatDate } from "./dates";
import { covers, descendantIds, type Placement } from "./model";

type TreeView = "overview" | "branch" | "full";
const TREE_VIEWS: { id: TreeView; label: string }[] = [{ id: "overview", label: "Overview" }, { id: "branch", label: "Branch" }, { id: "full", label: "Full tree" }];

export function PlanTree({ data, selectedTags, onToggleTag, entries, cards, day, disabled, onAdd, onEdit, onOpen, onRemove }: {
  data: WebLibraryData;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  day: string;
  disabled: boolean;
  onAdd: (parentId: string | null) => void;
  onEdit: (entry: Placement) => void;
  onOpen: (card: TrainingCard) => void;
  onRemove: (id: string) => void;
}) {
  const [treeSize, setTreeSize] = useState(100);
  const [view, setView] = useState<TreeView>("overview");
  const [focusId, setFocusId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [removing, setRemoving] = useState<string | null>(null);
  const sorted = entries.slice().sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));
  const entriesById = new Map(sorted.map((entry) => [entry.id, entry]));
  const focused = focusId ? entriesById.get(focusId) : undefined;
  const activeFocus = focused
    ?? sorted.filter((entry) => covers(entry, day)).sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0]
    ?? sorted.slice().sort((a, b) => CARD_TYPES.indexOf(b.level) - CARD_TYPES.indexOf(a.level))[0];
  // A branch contains exactly the chosen placement and its ancestors.
  const path = new Set<string>();
  let ancestor: Placement | undefined = activeFocus;
  while (ancestor && !path.has(ancestor.id)) {
    path.add(ancestor.id);
    ancestor = ancestor.parentId ? entriesById.get(ancestor.parentId) : undefined;
  }
  const visible = view === "branch" ? sorted.filter((entry) => path.has(entry.id)) : sorted;
  const childrenByParent = new Map<string | null, Placement[]>();
  for (const entry of visible) {
    const siblings = childrenByParent.get(entry.parentId) ?? [];
    siblings.push(entry);
    childrenByParent.set(entry.parentId, siblings);
  }
  function focus(entry: Placement) {
    setFocusId(entry.id);
    setView("branch");
  }
  function showWholePlan() {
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
    const count = removing === entry.id ? descendantIds(entries, entry.id).size - 1 : 0;
    return <li className="plan-tree-branch" key={entry.id}>
      <div className={`plan-tree-node plan-color-${entry.level}${covers(entry, day) ? " is-current" : ""}${activeFocus?.id === entry.id ? " is-focused" : ""}`}>
        <div className="plan-tree-dates">{formatDate(entry.start)}{entry.end !== entry.start && <> - {formatDate(entry.end)}</>}</div>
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
          {removing === entry.id && <div className="plan-tree-remove" role="group" aria-label="Confirm removal">
            <p>Remove this {entry.level}{count ? ` and its ${count} planned child card${count === 1 ? "" : "s"}` : ""}?</p>
            <button className="text-action" onClick={() => { onRemove(entry.id); setRemoving(null); }}>Remove{count ? " branch" : " card"}</button>
            <button className="text-action" onClick={() => setRemoving(null)}>Keep</button>
          </div>}
        <div className="plan-tree-branch-actions">
          {childLevel && <button className="text-action" disabled={disabled || !card} onClick={() => { setCollapsed((current) => { const next = new Set(current); next.delete(entry.id); return next; }); onAdd(entry.id); }}>+ Add {childLevel}</button>}
          {view !== "branch" && children.length > 0 && <button className="text-action" aria-expanded={!closed} onClick={() => toggle(entry.id)}>{closed ? `Show ${children.length}` : "Collapse"}</button>}
          <button type="button" className="text-action" disabled={disabled} onClick={() => setRemoving(entry.id)}>Remove</button>
        </div>
      </div>
      {children.length > 0 && !closed && <ul className="plan-tree-children">{children.map(node)}</ul>}
    </li>;
  }
  return <section className={`plan-tree plan-tree-view-${view}`} aria-label="Your training plan">
    <div className="plan-tree-toolbar"><div><h2>Your plan</h2><p>Build your plan one block at a time.</p></div></div>
    {!entries.length ? <div className="plan-tree-empty"><h3>Start with a macro card</h3><p>Choose its dates, then add mezzo blocks, micro blocks and sessions when you need them.</p><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>Choose macro card</button></div>
      : <>
        <div className="plan-tree-view-controls" role="group" aria-label="Plan tree view">
          {TREE_VIEWS.map((option) => <button key={option.id} className="text-action" aria-pressed={view === option.id} onClick={() => setView(option.id)}>{option.label}</button>)}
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
          <select value={activeFocus?.id ?? ""} onChange={(event) => setFocusId(event.target.value)}>
            {sorted.map((entry) => <option key={entry.id} value={entry.id}>{entry.level}: {cards.get(entry.cardId)?.title ?? "Unavailable card"} ({formatDate(entry.start)})</option>)}
          </select>
        </label><button type="button" className="text-action" onClick={showWholePlan}>Show whole plan</button></div> : <p className="plan-tree-view-hint">{view === "overview" ? "Choose a title to explore its branch." : "Small previews of every branch. Open any card for details."}</p>}
        <div className="plan-tree-add-root"><button className="text-action" disabled={disabled} onClick={() => onAdd(null)}>+ Add macro</button></div>
        <div className="plan-tree-scroll" tabIndex={0} role="region" aria-label="Plan branches. Scroll horizontally to explore.">
          <ul className="plan-tree-roots" style={{ zoom: treeSize / 100 }}>{(childrenByParent.get(null) ?? []).map(node)}</ul>
        </div>
      </>}

  </section>;
}

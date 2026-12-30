import { useMemo, useRef, useState } from "react";
import { CardPreview } from "../components";
import { CARD_TYPES, type CardType, type TrainingCard, type WebLibraryData } from "../types";
import { PlanTree } from "./PlanTree";
import { PlanCardPicker } from "./PlanCardPicker";
import { descendantIds } from "./model";
import { decodeDraft, DRAFT_KEY, draftError, draftPlacements, recommendedDays, relativeDay, writeDraftIfCurrent, type DraftBlock } from "./draft";
import { PlaceDraft } from "./PlaceDraft";
import "./plan.css";
export function BuildPlan({ data, onOpen, selectedTags, onToggleTag, profiles, onProfilesChange, onPlaced }: {
    data: WebLibraryData;
    onOpen: (c: TrainingCard) => void;
    selectedTags: string[];
    onToggleTag: (t: string) => void;
    profiles: string[];
    onProfilesChange: (p: string[]) => void;
    onPlaced: (arrival: {
        id: string;
        day: string;
    }) => void;
}) {
    const [initial] = useState(() => {
        try {
            const raw = localStorage.getItem(DRAFT_KEY);
            return { raw, blocks: decodeDraft(raw), error: "" };
        } catch {
            return { raw: null, blocks: [] as DraftBlock[], error: "The saved draft could not be read. Saving is paused." };
        }
    });
    const savedDraft = useRef(initial.raw);
    const [saving, setSaving] = useState(false);
    const [blocks, setBlocks] = useState(initial.blocks), [error, setError] = useState(initial.error);
    const [recentlySavedId, setRecentlySavedId] = useState<string | null>(null);
    const [scope, setScope] = useState<CardType>("macro");
    const [editor, setEditor] = useState<{
        parentId: string | null;
        id?: string;
        card?: TrainingCard;
    } | null>(null);
    const [days, setDays] = useState(7), [offset, setOffset] = useState(0), [placing, setPlacing] = useState(false);
    const cards = useMemo(() => new Map(data.cards.map(c => [c.id, c])), [data]);
    const unavailable = blocks.some(b => !cards.has(b.cardId));
    const parent = editor?.parentId ? blocks.find(b => b.id === editor.parentId) : undefined;
    const level = parent ? CARD_TYPES[CARD_TYPES.indexOf(parent.level) + 1] : scope;
    const entries = draftPlacements(blocks);
    function begin(parentId: string | null, id?: string) {
        const existing = blocks.find(b => b.id === id), p = blocks.find(b => b.id === parentId);
        setError(initial.error);
        setEditor({ parentId, id, card: existing ? cards.get(existing.cardId) : undefined });
        setDays(existing?.days ?? 7);
        const siblings = blocks.filter(b => b.parentId === parentId);
        setOffset(existing?.offset ?? (p ? Math.max(p.offset, ...siblings.map(b => b.offset + b.days)) : 0));
        requestAnimationFrame(() => document.getElementById("draft-editor")?.scrollIntoView({ block: "start" }));
    }
    async function commit(next: DraftBlock[]) {
        if (initial.error || saving)
            return false;
        const invalid = draftError(next);
        if (invalid) {
            setError(invalid);
            return false;
        }
        setSaving(true);
        try {
            const write = () => writeDraftIfCurrent(localStorage, savedDraft.current, next);
            const raw = navigator.locks ? await navigator.locks.request(DRAFT_KEY, write) : write();
            if (raw === null) {
                setError("The draft changed in another tab. Reopen Build a block to load the latest saved draft.");
                return false;
            }
            savedDraft.current = raw;
            setRecentlySavedId(next.find(b => !blocks.includes(b))?.id ?? null);
            setBlocks(next);
            setError("");
            return true;
        }
        catch {
            setError("This browser could not save the draft.");
            return false;
        } finally {
            setSaving(false);
        }
    }
    const unit = editor?.card?.card_type === "macro" || editor?.card?.card_type === "mezzo" ? 7 : 1;
    return <div className="my-plan build-plan">
  {!blocks.length && <div className="plan-view-tabs build-scope" role="group" aria-label="Starting level">{(["macro", "mezzo", "micro"] as const).map(s => <button type="button" className="text-action" aria-pressed={scope === s} key={s} onClick={() => { setScope(s); setEditor(null); }}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>}
  {blocks.length > 0 && <div className="preview-select-row"><button type="button" className="text-action" disabled={!!initial.error || unavailable || saving} onClick={() => setPlacing(true)}>Add to My Plan</button><small>Reusable draft · Saved in this browser</small></div>}
  <PlanTree relative recentlySavedId={recentlySavedId} rootLevel={blocks.find(b => !b.parentId)?.level ?? scope} data={data} entries={entries} cards={cards} day="2000-01-01" calendarFocus={null} disabled={!!initial.error || saving} selectedTags={selectedTags} onToggleTag={onToggleTag} onOpen={onOpen} onAdd={id => begin(id)} onEdit={p => begin(p.parentId, p.id)} onMove={p => begin(p.parentId, p.id)} onDuplicate={() => { }} onGap={(id, start) => { begin(id); setOffset(relativeDay(start) - 1); }} onReplace={p => { begin(p.parentId, p.id); setEditor({ parentId: p.parentId, id: p.id }); }} onRemove={id => { const ids = descendantIds(entries, id); return commit(blocks.filter(b => !ids.has(b.id))); }}/>
  {editor && <section id="draft-editor" className="plan-editor">
   {!editor.card ? <><div className="plan-editor-heading"><h3>Choose a {level} card</h3><button type="button" className="text-action" onClick={() => setEditor(null)}>Close</button></div><PlanCardPicker key={`${level}:${parent?.cardId ?? "root"}`} data={data} level={level} parent={parent ? cards.get(parent.cardId) : undefined} selectedTags={selectedTags} onToggleTag={onToggleTag} profiles={profiles} onProfilesChange={onProfilesChange} onOpen={onOpen} onSelect={card => { setEditor({ ...editor, card }); setDays(recommendedDays(card)); }}/></> :
                <div className="plan-schedule-layout"><section className="plan-active-card" aria-label="Card being built"><CardPreview card={editor.card} data={data} onOpen={onOpen} selectedTags={selectedTags} onToggleTag={onToggleTag}/></section><form className="plan-schedule-form" onSubmit={async e => { e.preventDefault(); const b: DraftBlock = { id: editor.id ?? crypto.randomUUID(), parentId: editor.parentId, cardId: editor.card!.id, level: editor.card!.card_type, offset, days }; if (await commit(editor.id ? blocks.map(old => old.id === editor.id ? b : old) : [...blocks, b])) {
                    setEditor(null);
                    requestAnimationFrame(() => document.getElementById("plan-tree")?.scrollIntoView({ block: "start" }));
                } }}>
    <div className="plan-schedule-heading-row"><h3 className="plan-schedule-title">Duration and position</h3><button type="button" className="text-action" disabled={saving} onClick={() => setEditor(null)}>Close</button></div>
    <p className="plan-schedule-recommendation">Recommended {editor.card.card_type === "session" ? "single day" : String(editor.card[editor.card.card_type === "micro" ? "recommended_duration_days" : "recommended_duration_weeks"] ?? recommendedDays(editor.card) / unit) + " " + (unit === 7 ? "weeks" : "days")}</p>
    <div className="plan-schedule-fields">{parent && <div className="plan-schedule-field"><label htmlFor="draft-position">Start on day</label><input id="draft-position" type="number" min={parent.offset + 1} step="1" value={offset + 1} onChange={e => setOffset(Number(e.target.value) - 1)} required/></div>}
    {editor.card.card_type !== "session" && <div className="plan-schedule-field"><label htmlFor="draft-duration">Duration in {unit === 7 ? "weeks" : "days"}</label><input id="draft-duration" type="number" min="1" step="1" value={days / unit} onChange={e => setDays(Number(e.target.value) * unit)} required/></div>}</div>
    <p className="plan-schedule-preview plan-schedule-selected-range">Day {offset + 1}{days > 1 ? " – Day " + (offset + days) : ""}</p>
    {error && <p className="plan-error" role="alert">{error}</p>}
    <div className="preview-select-row"><button type="submit" className="text-action" disabled={saving}>Save block</button></div>
   </form></div>}
  </section>}
  {unavailable && <p className="plan-error">Some draft cards are unavailable in this library. Remove or replace them before placement.</p>}
  {error && !editor?.card && <p className="plan-error" role="alert">{error}</p>}
  {placing && <PlaceDraft blocks={blocks} data={data} onOpen={onOpen} onClose={() => setPlacing(false)} onPlaced={onPlaced}/>}
 </div>;
}

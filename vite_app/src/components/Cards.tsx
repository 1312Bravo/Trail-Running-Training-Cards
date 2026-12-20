import { CenteredText } from "./CenteredText";
import { Fragment } from "react";
import { asList, asText, displayLabel, displayText, orderedProfiles, philosophyName } from "../data";
import { fieldLabel, cardPreviewFields } from "../presentation";
import type { CardType, TrainingCard, WebLibraryData } from "../types";

const PIP_COUNTS: Record<CardType, number> = { macro: 4, mezzo: 3, micro: 2, session: 1 };

export function CardPips({ type }: { type: CardType }) {
  return (
    <span className="preview-card-pips" aria-hidden="true">
      {Array.from({ length: PIP_COUNTS[type] }, (_, index) => (
        <span className="preview-card-pip" key={index}>★</span>
      ))}
    </span>
  );
}

export function TagLabels({
  tags,
  selectedTags,
  onToggle,
  footer = false,
  interactive = true,
}: {
  tags: string[];
  selectedTags: string[];
  onToggle: (tag: string) => void;
  footer?: boolean;
  interactive?: boolean;
}) {
  if (!tags.length) return null;
  return (
    <div className={footer ? "preview-footer-tags" : "preview-tag-labels"}>
      {tags.map((tag) => interactive ? (
        <button
          type="button"
          key={tag}
          className={`tag-link ${selectedTags.includes(tag) ? "is-active" : ""}`}
          aria-pressed={selectedTags.includes(tag)}
          onClick={() => onToggle(tag)}
          title={`Filter by ${displayText(tag)}`}
        >
          {displayLabel(tag)}
        </button>
      ) : <span className="detail-tag" key={tag}>{displayLabel(tag)}</span>)}
    </div>
  );
}

export function CardPreview({
  card,
  data,
  onOpen,
  onSelect,
  selectLabel,
  selectedTags,
  onToggleTag,
  compact = false,
  profiles = [],
}: {
  card: TrainingCard;
  data: WebLibraryData;
  onOpen: (card: TrainingCard) => void;
  onSelect?: (card: TrainingCard) => void;
  selectLabel?: string;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  compact?: boolean;
  profiles?: string[];
}) {
  const facts = cardPreviewFields(card, data);
  const previewFacts = facts.length ? <dl className={"preview-facts " + (card.card_type === "session" ? "preview-facts-session" : "preview-facts-block")}>{facts.map(fact => {
    // Use the middle written option for a brief glance, preserving an actual prescription.
    const preview = fact.lines?.length ? fact.lines[Math.floor(fact.lines.length / 2)] : fact.value;
    return <div key={fact.label} className={fact.label === "Focus" ? "preview-focus" : fact.label === "Main sets" ? "preview-main-sets" : undefined}>
      <dt>{fact.label}</dt><dd title={fact.lines?.length ? "Representative option. Open the card for all workout choices." : undefined}>{fact.label === "Main sets" ? preview.split(" · ").map((part, index) => <Fragment key={index}>{index > 0 && " · "}<span className="preview-set-fragment">{part}</span></Fragment>) : fact.label === "Focus" ? <CenteredText text={preview} /> : preview}</dd>
    </div>;
  })}</dl> : null;
  const fields = [
    "summary",
    "purpose",
    "suitable_levels",
    "goal_race_context",
    "training_profile",
    "philosophy_profile_ids",
  ].filter((field) => data.display_config.preview_fields.includes(field) && (card.card_type === "session" || field !== "suitable_levels"));
  return (
    <div className="preview-card-item">
      {onSelect && <div className="preview-select-row"><button className="text-action" type="button" onClick={() => onSelect(card)}>{selectLabel ?? "Select"}</button></div>}
      <article className={`preview-card card-${card.card_type} ${compact ? "preview-card-compact" : ""}`}>
      <div className="preview-card-title">
        <span className="preview-card-title-text">{card.title}</span>
        <CardPips type={card.card_type} />
      </div>
      <div className="preview-action-row">
        <div className={`preview-card-meta preview-card-type-${card.card_type}`}>
          {displayLabel(card.card_type)}
        </div>
        <div className="preview-actions">
          <button className="text-action" type="button" onClick={() => onOpen(card)}>
            {compact ? "Open full card" : "Open card"}
          </button>
        </div>
      </div>
      {profiles.length > 0 && !profiles.some(id => card.philosophy_profile_ids?.includes(id)) && <p className="shared-card-note">Shared with {profiles.map(id => philosophyName(data, id)).join(", ")} · from {orderedProfiles(data, card.philosophy_profile_ids ?? []).map(id => philosophyName(data, id)).join(", ")}</p>}
      {!fields.includes("summary") && previewFacts}
      {fields.map((field) => {
        const value = card[field];
        if (field === "summary") {
          return <Fragment key={field}>{Boolean(value) && <p className="preview-summary">{asText(value)}</p>}{previewFacts}</Fragment>;
        }
        if (field === "philosophy_profile_ids") {
          const names = orderedProfiles(data, asList(value)).map((id) => philosophyName(data, id));
          if (!names.length) return null;
          return <PreviewField key={field} label={fieldLabel(data, field)} value={names.join(", ")} />;
        }
        const values = asList(value);
        const text = values.length ? values.map((item) => field === "suitable_levels" ? displayLabel(item) : item).join(", ") : asText(value);
        return text ? <PreviewField key={field} label={fieldLabel(data, field)} value={text} /> : null;
      })}
      <TagLabels tags={card.tags ?? []} selectedTags={selectedTags} onToggle={onToggleTag} footer />
      </article>
    </div>
  );
}

function PreviewField({ label, value }: { label: string; value: string }) {
  return (
    <div className="preview-field">
      <span className="preview-field-label">{label}:</span>
      <span className="preview-field-value">{value}</span>
    </div>
  );
}

export function CardsGrid({
  profiles = [],
  cards,
  data,
  onOpen,
  onSelect,
  selectLabel,
  selectedTags,
  onToggleTag,
}: {
  profiles?: string[];
  cards: TrainingCard[];
  data: WebLibraryData;
  onOpen: (card: TrainingCard) => void;
  onSelect?: (card: TrainingCard) => void;
  selectLabel?: string;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
}) {
  return (
    <div className="card-grid">
      {cards.map((card) => (
        <CardPreview
          key={card.id}
          profiles={profiles}
          card={card}
          data={data}
          onOpen={onOpen}
          onSelect={onSelect}
          selectLabel={selectLabel}
          selectedTags={selectedTags}
          onToggleTag={onToggleTag}
        />
      ))}
    </div>
  );
}

import { asList, asText, displayLabel, displayText, orderedProfiles, philosophyName } from "../data";
import { fieldLabel } from "../presentation";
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
}: {
  card: TrainingCard;
  data: WebLibraryData;
  onOpen: (card: TrainingCard) => void;
  onSelect?: (card: TrainingCard) => void;
  selectLabel?: string;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  compact?: boolean;
}) {
  const fields = [
    "summary",
    "purpose",
    "suitable_levels",
    "goal_race_context",
    "training_profile",
    "philosophy_profile_ids",
  ].filter((field) => data.display_config.preview_fields.includes(field));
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
      {fields.map((field) => {
        const value = card[field];
        if (field === "summary") {
          return value ? <p className="preview-summary" key={field}>{asText(value)}</p> : null;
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
  cards,
  data,
  onOpen,
  onSelect,
  selectLabel,
  selectedTags,
  onToggleTag,
}: {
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


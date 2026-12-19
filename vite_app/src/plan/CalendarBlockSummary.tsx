import type { Placement } from "./model";
import type { TrainingCard } from "../types";
import { formatDateRange } from "./dates";
import { calendarPeriodBlocks } from "./calendar";

export function CalendarBlockSummary({ entries, cards, start, end, period, highlightedId, onHighlight }: {
  entries: Placement[];
  cards: Map<string, TrainingCard>;
  start: string;
  end: string;
  period: "month" | "year";
  highlightedId: string | null;
  onHighlight: (id: string) => void;
}) {
  const blocks = calendarPeriodBlocks(entries, start, end);
  if (!blocks.length) return null;
  return <section className="calendar-block-summary" aria-label="Blocks in the displayed calendar period">
    {(["macro", "mezzo", "micro"] as const).map((level) => {
      const placements = blocks.filter((entry) => entry.level === level);
      const label = level[0].toUpperCase() + level.slice(1);
      return <section className="calendar-block-column" aria-label={label + " blocks"} key={level}>
        <h4>{label}</h4>
        {placements.length ? <div className={"calendar-block-list" + (placements.length > 3 ? " is-scrollable" : "")} role="region" aria-label={label + " names and date ranges"} tabIndex={placements.length > 3 ? 0 : undefined}>
          <ul>{placements.map((entry) => <li key={entry.id}>
            <button type="button" className="calendar-block-choice" aria-pressed={highlightedId === entry.id} aria-label={"Highlight dates for " + (cards.get(entry.cardId)?.title ?? "Unavailable card") + ", " + formatDateRange(entry.start, entry.end)} onClick={() => onHighlight(entry.id)}>
            <span className="calendar-block-name">{cards.get(entry.cardId)?.title ?? "Unavailable card"}</span>
            <span className="calendar-block-range">{formatDateRange(entry.start, entry.end)}</span>
            </button>
          </li>)}</ul>
        </div> : <p className="calendar-block-empty">No blocks this {period}.</p>}
      </section>;
    })}
  </section>;
}

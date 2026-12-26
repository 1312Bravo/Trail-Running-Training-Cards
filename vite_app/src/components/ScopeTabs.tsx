import { CARD_TYPES, type WebLibraryData } from "../types";

export function ScopeTabs({ data, value, onChange, includeAll = true }: { data: WebLibraryData; value: string; onChange: (level: string) => void; includeAll?: boolean }) {
  const levels = [...(includeAll ? ["All"] : []), ...CARD_TYPES.map((type) => type[0].toUpperCase() + type.slice(1))];
  return <nav className="scope-tabs" aria-label="Card level">
    {levels.map((level) => {
      const count = level === "All" ? data.cards.length : data.cards.filter((card) => card.card_type === level.toLowerCase()).length;
      return <button type="button" key={level} className={value === level ? "scope-tab is-selected" : "scope-tab"} aria-pressed={value === level} aria-label={`${level}, ${count} cards`} onClick={() => onChange(level)}>
        <span className="scope-tab-label">{level}</span>
        <span className="scope-tab-count">{count}</span>
      </button>;
    })}
  </nav>;
}

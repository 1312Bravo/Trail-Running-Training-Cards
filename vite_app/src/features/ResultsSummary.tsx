export function ResultsSummary({ total, noun = "cards", filtered, onClear }: {
  total: number;
  noun?: "cards" | "sessions";
  filtered: boolean;
  onClear: () => void;
}) {
  return <div className="results-summary">
    <p role="status" aria-live="polite" aria-atomic="true">{total} {total === 1 ? noun.slice(0, -1) : noun}{filtered ? " found" : " available"}</p>
    {filtered && <button className="text-action" type="button" onClick={onClear}>Clear filters</button>}
  </div>;
}

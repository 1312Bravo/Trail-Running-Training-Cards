import { useDismissableDetails } from "../hooks/useDismissableDetails";
import { APP_MODES, APP_TITLE, MODE_INFO, type AppMode } from "../types";

export function AppHeader({ mode, planSaveStatus, onModeChange }: {
  mode: AppMode;
  planSaveStatus: string;
  onModeChange: (mode: AppMode) => void;
}) {
  const modeInfoRef = useDismissableDetails();
  return (
      <header className="app-header">
        <h1 className="app-title" aria-label={APP_TITLE}>
          <span>Run Companion</span>
          <img className="title-deck-mark" src="/runner-deck-mark.png" alt="" />
          <span>Deck</span>
        </h1>
        <p className="app-subtitle">Run &amp; Train with Deck of Cards</p>
        <div className="mode-navigation-row">
          <nav className="mode-navigation" aria-label="App mode">
            {APP_MODES.map((item) => <button type="button" key={item} aria-current={mode === item ? "page" : undefined} className={mode === item ? "mode-tab is-selected" : "mode-tab"} onClick={() => onModeChange(item)}>{item}</button>)}
          </nav>
          <details className="mode-info" ref={modeInfoRef}>
            <summary aria-label={`About ${mode}`} title={`About ${mode}`}>ⓘ</summary>
            <div className="mode-info-copy"><strong>{mode}</strong><p>{MODE_INFO[mode].intro}</p><ul>{MODE_INFO[mode].bullets.map((line) => <li key={line}>{line}</li>)}</ul>{mode === "Plan" && <p className="mode-info-status" role="status">{planSaveStatus} · This device</p>}</div>
          </details>
        </div>
      </header>
  );
}

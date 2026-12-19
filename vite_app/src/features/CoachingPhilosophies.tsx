import { matchesPhilosophies } from "../data";
import { MarkdownContent } from "../components";
import type { WebLibraryData } from "../types";

export function CoachingPhilosophies({ data, onShowCards, onReadPhilosophy, onViewSources }: {
  data: WebLibraryData;
  onShowCards: (profileId: string) => void;
  onReadPhilosophy: (profileId: string) => void;
  onViewSources: (profileId: string) => void;
}) {
  const philosophyIds = Object.keys(data.philosophies);
  return <div className="philosophy-grid">
    {philosophyIds.map((profileId) => {
      const profile = data.philosophies[profileId];
      const lines = profile.summary.split(/\r?\n/);
      const firstHeading = lines.findIndex((line) => line.startsWith("# "));
      const title = firstHeading >= 0 ? lines[firstHeading].slice(2).trim() : profile.name;
      const body = firstHeading >= 0 ? lines.slice(firstHeading + 1).join("\n").trim() : profile.summary;
      const website = body.match(/^\[[^\]]+\]\(https?:\/\/[^\s)]+\)/)?.[0] ?? "";
      const summary = website ? body.slice(website.length).trim() : body;
      const available = data.cards.filter((card) => matchesPhilosophies(data, card, [profileId]));
      const originalCount = available.filter((card) => card.philosophy_profile_ids?.includes(profileId)).length;
      const sharedCount = available.length - originalCount;
      return <article className="philosophy-card" key={profileId}>
        <h2 className="philosophy-card-title">{title}</h2>
        <div className="philosophy-card-actions">
          <div className="philosophy-card-count">{available.length} cards available<small>{originalCount} original · {sharedCount} shared</small></div>
          <div className="philosophy-actions">
            <button className="plain-button" type="button" onClick={() => onShowCards(profileId)}>Show cards</button>
            <button className="plain-button" type="button" onClick={() => onReadPhilosophy(profileId)}>Read full philosophy</button>
            <button className="plain-button" type="button" onClick={() => onViewSources(profileId)}>View sources</button>
          </div>
        </div>
        <div className="philosophy-website">{website && <MarkdownContent source={website} />}</div>
        <div className="philosophy-summary-content"><MarkdownContent source={summary} /></div>
      </article>;
    })}
  </div>;
}

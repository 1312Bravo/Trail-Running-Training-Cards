import { ExploreCards, INITIAL_EXPLORE_STATE } from "./features/ExploreCards";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MarkdownContent, Modal } from "./components";
import { CardDetail } from "./detail";
import { BuildPlan } from "./plan/BuildPlan";
import { MyPlan } from "./plan/MyPlan";
import { AppHeader } from "./app/AppHeader";
import { AppFooter } from "./app/AppFooter";
import { FindSession } from "./features/FindSession";
import { CoachingPhilosophies } from "./features/CoachingPhilosophies";
import { APP_MODES, APP_TITLE, type AppMode, type TrainingCard, type WebLibraryData } from "./types";
import { searchSessions, cardMatchesSearch, cardsOfType, loadLibrary, matchesAllTerms, matchesPhilosophies, sortCards } from "./data";

type ModalState =
  | { type: "card"; cardId: string }
  | { type: "philosophy"; profileId: string }
  | { type: "sources"; profileId: string }
  | null;

export default function App() {
  const [data, setData] = useState<WebLibraryData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mode, setMode] = useState<AppMode>(APP_MODES[0]);
  const [planView, setPlanView] = useState<"scheduled" | "builder">("scheduled");
  const [planArrival, setPlanArrival] = useState<{id:string;day:string}|null>(null);
  const [planSaveStatus, setPlanSaveStatus] = useState("Saved in this browser");
  const [modal, setModal] = useState<ModalState>(null);
  const [cardHistory, setCardHistory] = useState<string[]>([]);

  const [exploreState, setExploreState] = useState(INITIAL_EXPLORE_STATE);
  const [profiles, setProfiles] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [sessionSearch, setSessionSearch] = useState("");

  const [pages, setPages] = useState<Record<string, number>>({});

  useEffect(() => {
    loadLibrary().then(setData).catch((error: unknown) => {
      setLoadError(error instanceof Error ? error.message : "The card library could not be loaded.");
    });
  }, []);

  const cardsById = useMemo(
    () => new Map((data?.cards ?? []).map((card) => [card.id, card])),
    [data],
  );
  const currentCard = modal?.type === "card" ? cardsById.get(modal.cardId) : undefined;
  const activeHistory = cardHistory.map((id) => cardsById.get(id)).filter((card): card is TrainingCard => Boolean(card));

  const setPage = (key: string, page: number) => setPages((current) => ({ ...current, [key]: page }));
  const pageFor = (key: string) => pages[key] ?? 0;
  const resetPages = () => setPages({});

  const openCard = (card: TrainingCard) => {
    setCardHistory([]);
    setModal({ type: "card", cardId: card.id });
  };
  const closeModal = useCallback(() => {
    setModal(null);
    setCardHistory([]);
  }, []);
  const changeMode = (next: AppMode) => {
    setMode(next);
    if(next !== "Plan") setPlanArrival(null);
    closeModal();
  };
  const toggleTag = (tag: string) => {
    setTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]);
    resetPages();
  };
  const removeTag = (tag: string) => { setTags((current) => current.filter((item) => item !== tag)); resetPages(); };


  if (!data) {
    return (
      <main className="load-state">
        <h1>{APP_TITLE}</h1>
        {loadError ? <div className="load-error"><p>{loadError}</p><code>pnpm prepare:data</code></div> : <p>Loading the training-card library…</p>}
      </main>
    );
  }

  const filtered = (items: TrainingCard[], query: string, andTerms: string[] = [], parentId?: string) =>
    sortCards(data, items.filter((card) =>
      cardMatchesSearch(data, card, query, profiles) &&
      matchesAllTerms(data, card, andTerms, profiles) &&
      (tags.length === 0 || tags.every((tag) => card.tags?.includes(tag))) &&
      matchesPhilosophies(data, card, profiles, parentId),
    ));

  const sharedResults = {
    data, profiles, tags, onOpen: openCard, onRemoveTag: removeTag, onToggleTag: toggleTag,
    onProfilesChange: (next: string[]) => { setProfiles(next); resetPages(); },
  };
  const renderMode = () => {
    if (mode === "Plan") return <>
      <nav className="plan-view-tabs build-scope" aria-label="Plan views">
        <button type="button" className="text-action" aria-pressed={planView === "scheduled"} onClick={() => setPlanView("scheduled")}>Scheduled plan</button>
        <button type="button" className="text-action" aria-pressed={planView === "builder"} onClick={() => setPlanView("builder")}>Build a block</button>
      </nav>
      {planView === "scheduled"
        ? <MyPlan arrival={planArrival} data={data} onOpen={openCard} selectedTags={tags} onToggleTag={toggleTag} profiles={profiles} onProfilesChange={setProfiles} onSaveStatusChange={setPlanSaveStatus} />
        : <BuildPlan data={data} onOpen={openCard} selectedTags={tags} onToggleTag={toggleTag} profiles={profiles} onProfilesChange={setProfiles} onPlaced={arrival => { setPlanArrival(arrival); setPlanView("scheduled"); }} />}
    </>;
    if (mode === "Explore cards") return <ExploreCards {...sharedResults} cardsById={cardsById} state={exploreState}
      onChange={setExploreState} />;
    if (mode === "Find a session") return <FindSession {...sharedResults}
      items={searchSessions(data, filtered(cardsOfType(data.cards, "session"), ""), sessionSearch, profiles)} search={sessionSearch}
      onSearchChange={(next) => { setSessionSearch(next); resetPages(); }}
      onClearFilters={() => { setSessionSearch(""); setProfiles([]); setTags([]); resetPages(); }}
      page={pageFor("find_sessions")} onPage={(page) => setPage("find_sessions", page)} />;
    return <CoachingPhilosophies data={data}
      onShowCards={(profileId) => { setMode("Explore cards"); setExploreState({ ...INITIAL_EXPLORE_STATE }); setTags([]); setProfiles([profileId]); resetPages(); closeModal(); }}
      onReadPhilosophy={(profileId) => setModal({ type: "philosophy", profileId })}
      onViewSources={(profileId) => setModal({ type: "sources", profileId })} />;
  };

  const referenceCard = (card: TrainingCard) => {
    setCardHistory((history) => [...history, modal?.type === "card" ? modal.cardId : ""].filter(Boolean));
    setModal({ type: "card", cardId: card.id });
  };

  return <>
    <main className="app-shell">
      <AppHeader mode={mode} planSaveStatus={planSaveStatus} onModeChange={changeMode} />
      <section className="app-content">{renderMode()}</section>
      <AppFooter />
    </main>

    {currentCard && <Modal onClose={closeModal} contentKey={currentCard.id}>
      <CardDetail
        card={currentCard}
        data={data}
        cardsById={cardsById}
        history={activeHistory}
        onBack={() => {
          const previousId = cardHistory[cardHistory.length - 1];
          if (!previousId) return;
          setCardHistory((history) => history.slice(0, -1));
          setModal({ type: "card", cardId: previousId });
        }}
        onReference={referenceCard}
        onToggleTag={toggleTag}
        selectedTags={tags}
      />
    </Modal>}

    {modal?.type === "philosophy" && <Modal onClose={closeModal} wide>
      <div className="philosophy-detail"><p>Practical overview</p><MarkdownContent source={data.philosophies[modal.profileId]?.summary ?? ""} /><details><summary>Full philosophy and authoring notes</summary><MarkdownContent source={data.philosophies[modal.profileId]?.detail ?? ""} /></details></div>
    </Modal>}

    {modal?.type === "sources" && <Modal onClose={closeModal} wide>
      <div className="source-note"><p className="source-note-caption">Reviewed sources used to inform this library's interpretation.</p><MarkdownContent source={data.philosophies[modal.profileId]?.sources ?? ""} /></div>
    </Modal>}
  </>;
}

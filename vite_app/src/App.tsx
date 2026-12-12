import { useCallback, useEffect, useMemo, useState } from "react";
import { CardPreview, MarkdownContent, Modal } from "./components";
import { CardDetail } from "./detail";
import { PathwaySelector } from "./PathwaySelector";
import { MyPlan } from "./plan/MyPlan";
import { AppHeader } from "./app/AppHeader";
import { AppFooter } from "./app/AppFooter";
import { BrowseCards } from "./features/BrowseCards";
import { TodaySession } from "./features/TodaySession";
import { CardLibrary } from "./features/CardLibrary";
import { CoachingPhilosophies } from "./features/CoachingPhilosophies";
import { APP_MODES, APP_TITLE, type AppMode, type CardType, type TrainingCard, type WebLibraryData } from "./types";
import { cardMatchesSearch, cardsOfType, loadLibrary, matchesAllTerms, matchesPhilosophies, sortCards } from "./data";

type ModalState =
  | { type: "card"; cardId: string }
  | { type: "preview"; cardId: string }
  | { type: "philosophy"; profileId: string }
  | { type: "sources"; profileId: string }
  | null;

export default function App() {
  const [data, setData] = useState<WebLibraryData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [mode, setMode] = useState<AppMode>(APP_MODES[0]);
  const [planSaveStatus, setPlanSaveStatus] = useState("Saved in this browser");
  const [modal, setModal] = useState<ModalState>(null);
  const [cardHistory, setCardHistory] = useState<string[]>([]);

  const [scope, setScope] = useState("All");
  const [search, setSearch] = useState("");
  const [profiles, setProfiles] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [todayTerms, setTodayTerms] = useState<string[]>([]);
  const [todayInput, setTodayInput] = useState("");
  const [pathway, setPathway] = useState<Record<CardType, string | null>>({
    macro: null,
    mezzo: null,
    micro: null,
    session: null,
  });
  const [libraryLevel, setLibraryLevel] = useState("All");
  const [librarySearch, setLibrarySearch] = useState("");
  const [expandedProfiles, setExpandedProfiles] = useState<string[]>([]);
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
  const previewCard = modal?.type === "preview" ? cardsById.get(modal.cardId) : undefined;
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
    closeModal();
  };
  const toggleTag = (tag: string) => {
    setTags((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]);
    resetPages();
  };
  const removeTag = (tag: string) => setTags((current) => current.filter((item) => item !== tag));
  const addSearchTerm = () => {
    const term = todayInput.trim();
    if (!term) return;
    setTodayTerms((current) => current.includes(term) ? current : [...current, term]);
    setTodayInput("");
    resetPages();
  };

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
    if (mode === "My Plan") return <MyPlan data={data} onOpen={openCard} selectedTags={tags} onToggleTag={toggleTag} profiles={profiles} onProfilesChange={setProfiles} onSaveStatusChange={setPlanSaveStatus} />;
    if (mode === "Browse cards") return <BrowseCards {...sharedResults}
      items={filtered(data.cards.filter((card) => scope === "All" || card.card_type === scope.toLowerCase()), search)}
      scope={scope} search={search} onScopeChange={(next) => { setScope(next); resetPages(); }}
      onSearchChange={(next) => { setSearch(next); resetPages(); }} page={pageFor("browse_cards")} onPage={(page) => setPage("browse_cards", page)} />;
    if (mode === "Today session") return <TodaySession {...sharedResults}
      items={filtered(cardsOfType(data.cards, "session"), "", todayTerms)} input={todayInput} onInputChange={setTodayInput}
      terms={todayTerms} onAddTerm={addSearchTerm} onRemoveTerm={(term) => setTodayTerms((current) => current.filter((item) => item !== term))}
      page={pageFor("today_sessions")} onPage={(page) => setPage("today_sessions", page)} />;
    if (mode === "Card library") return <CardLibrary data={data} cardsById={cardsById} level={libraryLevel} search={librarySearch}
      onLevelChange={(next) => { setLibraryLevel(next); setExpandedProfiles([]); resetPages(); }} onSearchChange={setLibrarySearch}
      expandedProfiles={expandedProfiles} onExpandedChange={setExpandedProfiles} pages={pages} onPage={setPage}
      onOpen={(id) => setModal({ type: "preview", cardId: id })} />;
    if (mode === "Build pathway") return <PathwaySelector data={data} cardsById={cardsById} value={pathway} onChange={setPathway}
      onOpen={openCard} selectedTags={tags} onToggleTag={toggleTag} profiles={profiles} onProfilesChange={sharedResults.onProfilesChange} />;
    return <CoachingPhilosophies data={data}
      onShowCards={(profileId) => { setMode("Browse cards"); setScope("All"); setProfiles([profileId]); closeModal(); }}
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

    {previewCard && <Modal onClose={closeModal}>
      <div className="library-preview-wrap">
        <CardPreview card={previewCard} data={data} onOpen={() => setModal({ type: "card", cardId: previewCard.id })} compact selectedTags={tags} onToggleTag={toggleTag} />
      </div>
    </Modal>}

    {modal?.type === "philosophy" && <Modal onClose={closeModal} wide>
      <MarkdownContent source={data.philosophies[modal.profileId]?.detail ?? ""} className="philosophy-detail" />
    </Modal>}

    {modal?.type === "sources" && <Modal onClose={closeModal} wide>
      <div className="source-note"><p className="source-note-caption">Reviewed sources used to inform this library's interpretation.</p><MarkdownContent source={data.philosophies[modal.profileId]?.sources ?? ""} /></div>
    </Modal>}
  </>;
}

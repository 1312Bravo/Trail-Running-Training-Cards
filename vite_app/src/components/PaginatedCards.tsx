import { CardsGrid } from "./Cards";
import { Pagination } from "./Pagination";
import { PAGE_SIZE, type TrainingCard, type WebLibraryData } from "../types";

// One page calculation and card grid for Browse, Today, pathways and My Plan.
export function PaginatedCards({ profiles, cards, data, page, onPage, onOpen, onSelect, selectLabel, selectedTags, onToggleTag, emptyMessage = "No cards match the current filters." }: {
  profiles?: string[];
  cards: TrainingCard[];
  data: WebLibraryData;
  page: number;
  onPage: (page: number) => void;
  onOpen: (card: TrainingCard) => void;
  onSelect?: (card: TrainingCard) => void;
  selectLabel?: string;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  emptyMessage?: string;
}) {
  const pageCount = Math.max(1, Math.ceil(cards.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  if (!cards.length) return <p className="empty-state">{emptyMessage}</p>;
  return <div className="paginated-cards" data-page-start>
    <CardsGrid profiles={profiles} cards={cards.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE)} data={data} onOpen={onOpen} onSelect={onSelect} selectLabel={selectLabel} selectedTags={selectedTags} onToggleTag={onToggleTag} />
    <Pagination total={cards.length} pageSize={PAGE_SIZE} page={safePage} onChange={onPage} />
  </div>;
}

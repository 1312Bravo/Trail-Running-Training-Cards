import type { TrainingCard, WebLibraryData } from "../types";

// Controlled tab props keep filters and pagination intact when users switch tabs.
export interface CardResultsProps {
  data: WebLibraryData;
  items: TrainingCard[];
  profiles: string[];
  onProfilesChange: (ids: string[]) => void;
  tags: string[];
  onRemoveTag: (tag: string) => void;
  onToggleTag: (tag: string) => void;
  page: number;
  onPage: (page: number) => void;
  onOpen: (card: TrainingCard) => void;
}

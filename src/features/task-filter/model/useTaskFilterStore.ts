import { create } from 'zustand';

export type StatusFilter = 'ALL' | 'OPEN' | 'COMPLETED' | 'PENDING';
export type SearchMode = 'local' | 'semantic';

interface TaskFilterState {
  searchQuery: string;
  statusFilter: StatusFilter;
  onlyMine: boolean;
  searchMode: SearchMode;

  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: StatusFilter) => void;
  setOnlyMine: (onlyMine: boolean) => void;
  setSearchMode: (mode: SearchMode) => void;
  resetFilters: () => void;
}

export const useTaskFilterStore = create<TaskFilterState>((set) => ({
  searchQuery: '',
  statusFilter: 'ALL',
  onlyMine: false,
  searchMode: 'local',

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setOnlyMine: (onlyMine) => set({ onlyMine }),
  setSearchMode: (searchMode) => set({ searchMode }),
  resetFilters: () =>
    set({
      searchQuery: '',
      statusFilter: 'ALL',
      onlyMine: false,
      searchMode: 'local',
    }),
}));

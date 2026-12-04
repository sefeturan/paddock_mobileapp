import { create } from 'zustand';

import { CURRENT_SEASON } from '@/constants/config';

interface SeasonState {
  /** Season shared by the Calendar, Standings and Drivers tabs. */
  season: number;
  setSeason: (season: number) => void;
  resetToCurrent: () => void;
}

/**
 * Picking 2008 on the Calendar tab also shows 2008 on Standings and Drivers.
 * This is deliberately not persisted: the app always opens on the current season.
 */
export const useSeasonStore = create<SeasonState>()((set) => ({
  season: CURRENT_SEASON,
  setSeason: (season) => set({ season }),
  resetToCurrent: () => set({ season: CURRENT_SEASON }),
}));

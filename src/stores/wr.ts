import { defineStore } from 'pinia';
import { fetchWr } from '@/api/wr';
import { fallbackWr } from '@/api/fallback';
import type { WrCellDto } from '@/api/types';

interface State {
  cells: WrCellDto[];
  groupBy: string;
  minN: number;
  loading: boolean;
  usingFallback: boolean;
}

export const useWrStore = defineStore('wr', {
  state: (): State => ({
    cells: [],
    groupBy: 'symbol',
    minN: 1,
    loading: false,
    usingFallback: false,
  }),
  getters: {
    globalWr(state): number {
      if (!state.cells.length) return 0;
      let n = 0;
      let wins = 0;
      for (const c of state.cells) {
        n += c.n;
        wins += c.wins;
      }
      return n > 0 ? (wins / n) * 100 : 0;
    },
  },
  actions: {
    async refresh(groupBy?: string, minN?: number) {
      if (groupBy) this.groupBy = groupBy;
      if (typeof minN === 'number') this.minN = minN;
      this.loading = true;
      try {
        const res = await fetchWr(this.groupBy, this.minN);
        if (res) {
          this.cells = res;
          this.usingFallback = false;
        } else {
          this.cells = fallbackWr(this.groupBy);
          this.usingFallback = true;
        }
      } finally {
        this.loading = false;
      }
    },
  },
});

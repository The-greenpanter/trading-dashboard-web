import { defineStore } from 'pinia';
import { listTrades } from '@/api/trades';
import { fallbackTradesPage } from '@/api/fallback';
import type { Page, TradeDto, TradeFilters } from '@/api/types';

interface State {
  page: Page<TradeDto> | null;
  filters: TradeFilters;
  loading: boolean;
  usingFallback: boolean;
  lastFetched: number | null;
}

export const useTradesStore = defineStore('trades', {
  state: (): State => ({
    page: null,
    filters: { page: 0, size: 50 },
    loading: false,
    usingFallback: false,
    lastFetched: null,
  }),
  getters: {
    trades: (s): TradeDto[] => s.page?.content ?? [],
    total: (s): number => s.page?.totalElements ?? 0,
    winRate: (s): number => {
      const list = s.page?.content ?? [];
      const closed = list.filter((t) => t.result === 'WIN' || t.result === 'LOSS');
      if (!closed.length) return 0;
      const wins = closed.filter((t) => t.result === 'WIN').length;
      return (wins / closed.length) * 100;
    },
  },
  actions: {
    setFilters(patch: Partial<TradeFilters>) {
      this.filters = { ...this.filters, ...patch, page: patch.page ?? 0 };
    },
    async refresh() {
      this.loading = true;
      try {
        const res = await listTrades(this.filters);
        if (res) {
          this.page = res;
          this.usingFallback = false;
        } else {
          this.page = fallbackTradesPage();
          this.usingFallback = true;
        }
        this.lastFetched = Date.now();
      } finally {
        this.loading = false;
      }
    },
  },
});

import { defineStore } from 'pinia';
import { fetchBalance, fetchEquityHistory } from '@/api/equity';
import {
  FALLBACK_BALANCE,
  fallbackEquityHistory,
} from '@/api/fallback';
import type { BalanceSummaryDto, EquityPointDto } from '@/api/types';
import { toNum } from '@/api/types';

interface State {
  balance: BalanceSummaryDto | null;
  history: EquityPointDto[];
  days: number;
  loading: boolean;
  usingFallback: boolean;
}

export const useEquityStore = defineStore('equity', {
  state: (): State => ({
    balance: null,
    history: [],
    days: 7,
    loading: false,
    usingFallback: false,
  }),
  getters: {
    drawdownPct(state): number {
      if (!state.history.length) return 0;
      const last = state.history[state.history.length - 1];
      return toNum(last.drawdown);
    },
  },
  actions: {
    async refreshBalance() {
      const res = await fetchBalance();
      if (res) {
        this.balance = res;
        this.usingFallback = false;
      } else {
        this.balance = FALLBACK_BALANCE;
        this.usingFallback = true;
      }
    },
    async refreshHistory(days?: number) {
      if (typeof days === 'number') this.days = days;
      this.loading = true;
      try {
        const res = await fetchEquityHistory(this.days);
        if (res) {
          this.history = res;
        } else {
          this.history = fallbackEquityHistory(this.days);
          this.usingFallback = true;
        }
      } finally {
        this.loading = false;
      }
    },
    async refresh() {
      await Promise.all([this.refreshBalance(), this.refreshHistory()]);
    },
  },
});

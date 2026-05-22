import { defineStore } from 'pinia';
import { listAlerts } from '@/api/alerts';
import { fallbackAlertsPage } from '@/api/fallback';
import type { AlertDto, AlertFilters, Page } from '@/api/types';

interface State {
  page: Page<AlertDto> | null;
  filters: AlertFilters;
  loading: boolean;
  usingFallback: boolean;
}

export const useAlertsStore = defineStore('alerts', {
  state: (): State => ({
    page: null,
    filters: { page: 0, size: 50 },
    loading: false,
    usingFallback: false,
  }),
  getters: {
    alerts: (s): AlertDto[] => s.page?.content ?? [],
    total: (s): number => s.page?.totalElements ?? 0,
  },
  actions: {
    setFilters(patch: Partial<AlertFilters>) {
      this.filters = { ...this.filters, ...patch, page: patch.page ?? 0 };
    },
    async refresh() {
      this.loading = true;
      try {
        const res = await listAlerts(this.filters);
        if (res) {
          this.page = res;
          this.usingFallback = false;
        } else {
          this.page = fallbackAlertsPage();
          this.usingFallback = true;
        }
      } finally {
        this.loading = false;
      }
    },
  },
});

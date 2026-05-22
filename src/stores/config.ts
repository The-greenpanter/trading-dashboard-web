import { defineStore } from 'pinia';
import { fetchConfigChanges, fetchCurrentConfig, fetchHealth } from '@/api/config';
import {
  FALLBACK_CONFIG,
  FALLBACK_CONFIG_CHANGES,
  FALLBACK_HEALTH,
} from '@/api/fallback';
import type { ConfigChangeDto, ConfigDto, SystemHealthDto } from '@/api/types';

interface State {
  current: ConfigDto | null;
  changes: ConfigChangeDto[];
  health: SystemHealthDto | null;
  loading: boolean;
  usingFallback: boolean;
}

export const useConfigStore = defineStore('config', {
  state: (): State => ({
    current: null,
    changes: [],
    health: null,
    loading: false,
    usingFallback: false,
  }),
  actions: {
    async refresh() {
      this.loading = true;
      try {
        const [cfg, changes, health] = await Promise.all([
          fetchCurrentConfig(),
          fetchConfigChanges(50),
          fetchHealth(),
        ]);
        this.current = cfg ?? FALLBACK_CONFIG;
        this.changes = changes ?? FALLBACK_CONFIG_CHANGES;
        this.health = health ?? FALLBACK_HEALTH;
        this.usingFallback = !cfg || !changes || !health;
      } finally {
        this.loading = false;
      }
    },
    async refreshHealth() {
      const h = await fetchHealth();
      this.health = h ?? FALLBACK_HEALTH;
    },
  },
});

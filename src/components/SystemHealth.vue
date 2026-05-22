<script setup lang="ts">
import { computed } from 'vue';
import { useConfigStore } from '@/stores/config';

const config = useConfigStore();
const health = computed(() => config.health);

const statusClass = computed(() => {
  switch (health.value?.status) {
    case 'UP':
      return 'pill-ok';
    case 'DEGRADED':
      return 'pill-warn';
    case 'DOWN':
      return 'pill-crit';
    default:
      return 'pill-info';
  }
});

// Bots: hardcoded representation of the 5 systemd services running on the VPS.
// In a follow-up the backend will expose per-bot heartbeats via /api/system/bots.
const BOTS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'USDCAD'].map((s) => ({
  symbol: s,
  service: `trading-bot-${s.toLowerCase()}.service`,
  state: 'unknown',
}));
</script>

<template>
  <div>
    <div class="card">
      <div class="spread">
        <h3>Estado general</h3>
        <span class="pill" :class="statusClass">{{ health?.status ?? 'UNKNOWN' }}</span>
      </div>
      <ul class="meta">
        <li><strong>Versión:</strong> {{ health?.version ?? '—' }}</li>
        <li><strong>Uptime:</strong> {{ health?.uptime ?? '—' }}</li>
        <li><strong>DB:</strong>
          <span :class="health?.db?.ok ? 'pill pill-ok' : 'pill pill-crit'">
            {{ health?.db?.ok ? 'OK' : 'DOWN' }}
          </span>
        </li>
        <li><strong>Timestamp:</strong> {{ health?.timestamp ?? '—' }}</li>
      </ul>
    </div>

    <div class="card">
      <h3>Bots (5 pares)</h3>
      <p class="muted small">
        Heartbeats por bot todavía no expuestos por el backend; vista informativa.
      </p>
      <table class="data">
        <thead>
          <tr>
            <th>Símbolo</th>
            <th>Servicio (systemd)</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in BOTS" :key="b.symbol">
            <td>{{ b.symbol }}</td>
            <td><code>{{ b.service }}</code></td>
            <td><span class="pill pill-info">{{ b.state }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h3>Componentes</h3>
      <ul class="meta">
        <li><strong>Executor (DWX bridge):</strong> <span class="pill pill-info">manual</span></li>
        <li><strong>Order queue:</strong> <span class="pill pill-info">file-based</span></li>
        <li><strong>Broker:</strong> Darwinex MT5 (DEMO)</li>
        <li><strong>Alertas:</strong> WhatsApp via Callmebot</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.small {
  font-size: 12px;
}
ul.meta {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 8px 16px;
}
</style>

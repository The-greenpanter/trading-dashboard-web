<script setup lang="ts">
import { onMounted } from 'vue';
import { useAlertsStore } from '@/stores/alerts';

const alerts = useAlertsStore();

onMounted(() => {
  if (!alerts.page) alerts.refresh();
});

function fmtTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString();
}

function statusPill(s: string | null): string {
  switch (s) {
    case 'EXECUTED':
      return 'pill pill-ok';
    case 'BLOCKED':
      return 'pill pill-crit';
    case 'TIMEOUT':
      return 'pill pill-warn';
    default:
      return 'pill pill-info';
  }
}
</script>

<template>
  <div class="card">
    <div class="spread" style="margin-bottom: 10px">
      <h3>Alertas ({{ alerts.total }})</h3>
      <span v-if="alerts.usingFallback" class="pill pill-warn">datos de respaldo</span>
    </div>

    <div v-if="!alerts.alerts.length && !alerts.loading" class="empty">Sin alertas.</div>

    <div v-else class="scroll-x">
      <table class="data">
        <thead>
          <tr>
            <th>ID</th>
            <th>Hora UTC</th>
            <th>Símbolo</th>
            <th>Dir</th>
            <th class="num">Score</th>
            <th>Sesión</th>
            <th>Cola</th>
            <th>Block</th>
            <th>Virt. outcome</th>
            <th class="num">Virt. pips</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in alerts.alerts" :key="a.id">
            <td class="num">{{ a.id }}</td>
            <td>{{ fmtTime(a.generatedAt) }}</td>
            <td>{{ a.symbol }}</td>
            <td>{{ a.direction }}</td>
            <td class="num">{{ a.score }}</td>
            <td>{{ a.session ?? '—' }}</td>
            <td><span :class="statusPill(a.queueStatus)">{{ a.queueStatus ?? '—' }}</span></td>
            <td>{{ a.blockReason ?? '—' }}</td>
            <td>{{ a.virtualOutcome ?? '—' }}</td>
            <td class="num">{{ a.virtualPips ?? '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

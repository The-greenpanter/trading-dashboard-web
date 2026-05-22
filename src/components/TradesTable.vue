<script setup lang="ts">
import { computed } from 'vue';
import { useTradesStore } from '@/stores/trades';
import { toNum, fmtUsd } from '@/api/types';

const trades = useTradesStore();

const rows = computed(() => trades.trades);

function pnlClass(v: unknown): string {
  const n = toNum(v as never);
  if (n > 0) return 'num num-pos';
  if (n < 0) return 'num num-neg';
  return 'num';
}

function fmtTime(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(
    d.getUTCDate(),
  ).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(
    d.getUTCMinutes(),
  ).padStart(2, '0')}`;
}

function resultPill(r: string): string {
  switch (r) {
    case 'WIN':
      return 'pill pill-win';
    case 'LOSS':
      return 'pill pill-loss';
    case 'BE':
      return 'pill pill-be';
    case 'OPEN':
      return 'pill pill-open';
    default:
      return 'pill pill-info';
  }
}

function changePage(delta: number) {
  const current = trades.filters.page ?? 0;
  const next = Math.max(0, current + delta);
  trades.setFilters({ page: next });
  trades.refresh();
}
</script>

<template>
  <div class="card">
    <div class="spread" style="margin-bottom: 8px">
      <h3>Trades ({{ trades.total }})</h3>
      <span v-if="trades.usingFallback" class="pill pill-warn">datos de respaldo</span>
    </div>

    <div v-if="!rows.length && !trades.loading" class="empty">Sin trades.</div>

    <div v-else class="scroll-x">
      <table class="data">
        <thead>
          <tr>
            <th>ID</th>
            <th>Símbolo</th>
            <th>Dir</th>
            <th>Score</th>
            <th>Entrada</th>
            <th class="num">Precio in</th>
            <th class="num">SL</th>
            <th class="num">TP</th>
            <th>Salida</th>
            <th class="num">Precio out</th>
            <th class="num">Pips</th>
            <th class="num">P&amp;L</th>
            <th>Resultado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in rows" :key="t.id">
            <td class="num">{{ t.id }}</td>
            <td>{{ t.symbol }}</td>
            <td>{{ t.direction }}</td>
            <td class="num">{{ t.score }}</td>
            <td>{{ fmtTime(t.entryTime) }}</td>
            <td class="num">{{ t.entryPrice ?? '—' }}</td>
            <td class="num">{{ t.sl ?? '—' }}</td>
            <td class="num">{{ t.tp ?? '—' }}</td>
            <td>{{ fmtTime(t.exitTime) }}</td>
            <td class="num">{{ t.exitPrice ?? '—' }}</td>
            <td :class="pnlClass(t.pips)">{{ t.pips ?? '—' }}</td>
            <td :class="pnlClass(t.profitUsd)">{{ t.profitUsd != null ? fmtUsd(t.profitUsd) : '—' }}</td>
            <td><span :class="resultPill(t.result)">{{ t.result }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="row" style="margin-top: 10px; justify-content: flex-end">
      <button class="btn ghost" @click="changePage(-1)" :disabled="(trades.filters.page ?? 0) === 0">
        ← anterior
      </button>
      <span class="muted">Página {{ (trades.filters.page ?? 0) + 1 }}</span>
      <button class="btn ghost" @click="changePage(1)" :disabled="trades.page?.last">
        siguiente →
      </button>
    </div>
  </div>
</template>
